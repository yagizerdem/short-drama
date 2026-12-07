# @short-drama/file

A drop-in replacement for `node:fs` and `node:fs/promises` that **serializes access to the same path inside one Node.js process**, retries operations that commonly fail transiently (especially on Windows), and adds **atomic writes**.

Import from this package instead of `node:fs` whenever several parts of the app (API handlers, background jobs, render pipelines) may touch the same files at the same time.

```ts
import { readFile, writeFile, writeAtomic, withFileAccess } from "@short-drama/file";

await writeAtomic("/data/project.json", JSON.stringify(project));
const text = await readFile("/data/project.json", "utf8");
```

> Adapted from the `@toonflow/file` package of [Toonflow](https://github.com/HBAI-Ltd/Toonflow-app) (MIT License, Copyright (c) 2026 HBAI-Ltd).

---

## Why this package exists

Plain `node:fs` lets any number of async operations run against the same file at once. In a busy server this causes real bugs:

- A reader sees a half-written JSON file while another request is still writing it.
- Two writers interleave and one write is lost.
- On Windows, `rename`/`rm` fail with `EPERM`/`EBUSY` because an antivirus scanner or indexer briefly holds the file.
- A crash in the middle of `writeFile` leaves a truncated file on disk.

This package solves those problems for code running in **one process**:

| Problem | Solution |
| --- | --- |
| Concurrent read/write on one path | Per-path readers–writer lock (many readers or one writer) |
| Starvation / reordering | FIFO queue: a later request never jumps ahead of an earlier one |
| Stuck locks | 30 s acquisition timeout that rejects with `EBUSY` |
| Cancellation | `AbortSignal` support while waiting for a lock |
| Transient Windows errors | `rename` retried for up to 5 s; `rm` retried up to 5 times |
| Torn writes | `writeAtomic` writes to a temp file and then renames it into place |

---

## How the locking works

- **Key.** Each path is normalized with `path.resolve()` (and `file://` URLs are converted). On Windows the key is lower-cased. Symlinks are **not** resolved, so two different paths to the same file get two different locks.
- **Readers–writer.** Every key has a FIFO semaphore with **64 permits**. A read takes 1 permit, so at most 64 reads run at once. A write takes all 64 permits, so it waits for every earlier read and blocks every later one.
- **Read or write?** Each function picks the lock kind itself. Functions that open a file decide from the flags: a string flag containing `w`, `a` or `+`, or a numeric flag with `O_WRONLY`, `O_RDWR`, `O_CREAT`, `O_TRUNC` or `O_APPEND`, means **write**; anything else means **read**.
- **Several paths.** Operations on two paths (`rename`, `copyFile`, `cp`, `link`) lock both. The keys are de-duplicated and sorted first, so two operations can never deadlock by locking the same pair in a different order.
- **Timeout.** If all locks are not acquired within **30 seconds**, the call rejects with `Error("File is in use; timed out waiting for access")` and `code: "EBUSY"`.
- **Sync calls never wait.** A `*Sync` function cannot wait for async work without freezing the event loop. Instead it checks the lock table and **throws `EBUSY` immediately** if a conflicting async operation is holding the path (any writer, or any reader when the sync call is a write).
- **File descriptors and handles skip locking.** Passing a `FileHandle` (async) or a numeric `fd` (sync) goes straight to Node.js: the lock was already taken when the handle was opened through `open`.

---

## API reference

### Lock helper

| Name | Parameters | Returns | Lock | What it does |
| --- | --- | --- | --- | --- |
| `withFileAccess` | `paths: PathLike[]`, `kind: "read" \| "write"`, `action: () => T \| Promise<T>`, `signal?: AbortSignal` | `Promise<T>` | `kind` on every path | Acquires the lock for every path, runs `action`, and always releases the lock afterwards, even if `action` throws. Use it to group several raw `node:fs` calls into one critical section. Rejects with `signal.reason` if aborted while waiting and with `EBUSY` after 30 s. |

### Async file operations (`node:fs/promises` compatible)

All of these keep the exact signature and overloads of the matching `node:fs/promises` function.

| Name | Parameters | Returns | Lock | Notes |
| --- | --- | --- | --- | --- |
| `readFile` | `path \| FileHandle`, `options?` | `Promise<Buffer \| string>` | read (write if `options.flag` writes) | `options.signal` also cancels the lock wait. A `FileHandle` bypasses the lock. |
| `writeFile` | `path \| FileHandle`, `data`, `options?` | `Promise<void>` | write | `options.signal` cancels the lock wait. Not atomic: use `writeAtomic` for that. |
| `appendFile` | `path \| FileHandle`, `data`, `options?` | `Promise<void>` | write | `options.signal` cancels the lock wait. |
| `readdir` | `path`, `options?` | `Promise<string[] \| Dirent[]>` | read on the directory | Only the directory path is locked, not the files inside it. |
| `mkdir` | `path`, `options?` | `Promise<string \| undefined>` | write | |
| `rename` | `source`, `target` | `Promise<void>` | write on both | Retried every 100 ms for up to 5 s on transient errors (via `stubborn-fs`). |
| `unlink` | `path` | `Promise<void>` | write | |
| `link` | `source`, `target` | `Promise<void>` | write on both | Creates a hard link. |
| `symlink` | `source`, `target`, `type?` | `Promise<void>` | write on `target` only | `source` is the link's content and is not locked. |
| `copyFile` | `source`, `target`, `mode?` | `Promise<void>` | write on both | |
| `cp` | `source`, `target`, `options?` | `Promise<void>` | write on both | Only the two top-level paths are locked, not the files inside them. |
| `rm` | `path`, `options?` | `Promise<void>` | write | Defaults to `maxRetries: 5, retryDelay: 100`; your options override them. |
| `rmdir` | `path` | `Promise<void>` | write | |
| `open` | `path`, `flags?`, `mode?` | `Promise<FileHandle>` | from `flags` (default `"r"` → read) | The lock is held **until `handle.close()`**. Forgetting to close keeps the path locked. |
| `opendir` | `path`, `options?` | `Promise<Dir>` | read on the directory | The lock is released by `close()`, `closeSync()`, `await using`, or when a `for await` loop over the `Dir` ends. |

### Streams

| Name | Parameters | Returns | Lock | Notes |
| --- | --- | --- | --- | --- |
| `createReadStream` | `path`, `options?: BufferEncoding \| ReadStreamOptions` | `ReadStream` | from `options.flags` (default `"r"` → read) | Returns synchronously; the file is opened only **after** the lock is acquired. The lock is released when the stream closes its fd. `options.signal` cancels the wait. |
| `createWriteStream` | `path`, `options?: BufferEncoding \| WriteStreamOptions` | `WriteStream` | from `options.flags` (default `"w"` → write) | Same as above. Destroying the stream while it is still queued never opens (and therefore never truncates) the file. |

Both throw `TypeError` if `options.fd` or `options.fs` is given. To stream from an existing descriptor, call `open` first and use `handle.createReadStream()` / `handle.createWriteStream()`.

### Atomic writes

| Name | Parameters | Returns | Lock | What it does |
| --- | --- | --- | --- | --- |
| `writeAtomic` | `path: string`, `content: string \| Uint8Array`, `options?: { exclusive?: boolean; mode?: number }` | `Promise<void>` | write | Writes `content` to a temporary file `.write-<uuid>.tmp` in the same directory, then moves it onto `path`. Readers see either the old file or the new one, never a partial file. |
| `writeAtomicSync` | same as `writeAtomic` | `void` | write (throws `EBUSY` instead of waiting) | Synchronous version. |

Options:

- `mode`: permission bits of the new file. **Defaults to `0o600`** (owner read/write only), unlike `writeFile`, which defaults to `0o666` minus the umask. Pass `0o644` if other users must read the file.
- `exclusive`: when `true`, the temp file is hard-linked to `path` instead of renamed, so the call fails with `EEXIST` if `path` already exists. Use it to create a file exactly once. When `false` (the default), an existing file is replaced, and the rename is retried for up to 5 s.

The temp file is always removed afterwards. A failure while cleaning up is only logged with `console.warn`: it never hides the original error, and it never reports an already-completed write as failed.

### Sync file operations (`node:fs` compatible)

All of these keep the signature of the matching `node:fs` function. Each one **throws `EBUSY` immediately** if a conflicting async operation is holding the path; otherwise it runs at once.

| Name | Parameters | Returns | Lock check | Notes |
| --- | --- | --- | --- | --- |
| `readFileSync` | `path \| fd`, `options?` | `Buffer \| string` | read (write if `options.flag` writes) | A numeric `fd` skips the check. |
| `writeFileSync` | `path \| fd`, `data`, `options?` | `void` | write | A numeric `fd` skips the check. |
| `readdirSync` | `path`, `options?` | `string[] \| Dirent[]` | read | |
| `mkdirSync` | `path`, `options?` | `string \| undefined` | write | |
| `renameSync` | `source`, `target` | `void` | write on both | Retried for up to 5 s on transient errors. This blocks the event loop while it retries. |
| `copyFileSync` | `source`, `target`, `mode?` | `void` | write on both | |
| `cpSync` | `source`, `target`, `options?` | `void` | write on both | |
| `rmSync` | `path`, `options?` | `void` | write | Defaults to `maxRetries: 5, retryDelay: 100`. |

### Re-exported without locking

These only read or change metadata and hold no long-lived handle, so they are the plain Node.js functions:

| Name | Source |
| --- | --- |
| `access`, `stat`, `lstat`, `realpath`, `chmod`, `mkdtemp` | `node:fs/promises` |
| `existsSync`, `statSync`, `lstatSync`, `realpathSync`, `accessSync`, `chmodSync`, `mkdtempSync` | `node:fs` |
| `constants` | `node:fs` |

Types: `Dirent`, `Stats`, `PathLike`, `Dir`, `ReadStream`, `WriteStream` (from `node:fs`) and `FileHandle` (from `node:fs/promises`).

Any other `node:fs` function (for example `readlink`, `truncate`, `utimes`, `watch`) is **not** exported. Import it from `node:fs` directly and, if it needs protection, wrap it in `withFileAccess`.

---

## Usage examples

**Read–modify–write as one critical section.** Use raw `node:fs` inside the callback (see the pitfall below):

```ts
import * as fs from "node:fs/promises";
import { withFileAccess } from "@short-drama/file";

await withFileAccess([file], "write", async () => {
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  data.count++;
  await fs.writeFile(file, JSON.stringify(data));
});
```

**Cancel a wait.**

```ts
const controller = new AbortController();
setTimeout(() => controller.abort(new Error("Request cancelled")), 1000);
const text = await readFile(file, { encoding: "utf8", signal: controller.signal });
```

**Always close handles.**

```ts
const handle = await open(file, "r");
try {
  // ...
} finally {
  await handle.close(); // releases the lock
}
```

---

## Pitfalls and limits

- **Locks are not reentrant.** Inside `withFileAccess([p], "write", ...)`, calling this package's `writeFile(p)` or `readFile(p)` waits for the lock you already hold. It hangs for 30 s and then rejects with `EBUSY`. Inside the callback, use `node:fs` directly.
- **One process only.** The lock table lives in memory. Other processes, worker threads and other tools are not coordinated. Use a database or a lock file for cross-process locking.
- **Paths are not canonicalized.** A symlink, a hard link, or a different spelling of the same file on a case-insensitive macOS volume gets a separate lock. Call `realpath` first if that matters.
- **Directories do not lock their contents.** `readdir(dir)` and `writeFile(dir + "/a")` use different keys and can run at the same time.
- **An unclosed `FileHandle`, `Dir` or stream keeps its lock** until it is closed. Other calls on that path then time out after 30 s.
- **Sync calls do not take a lock.** They only check for conflicting async work. An async call started afterwards can still run once the sync call has returned.
- **`renameSync` and `writeAtomicSync` may block the event loop** for up to 5 s while they retry a rename.
- **`writeAtomic` files default to mode `0o600`.**

---

## Development

```bash
pnpm --filter @short-drama/file typecheck   # tsc --noEmit

This is a Just-in-Time package: `exports` points at `src/index.ts` and there is no build
step. The consuming app's bundler compiles it.
```

Dependencies:

- [`async-mutex`](https://www.npmjs.com/package/async-mutex): the FIFO semaphore behind each lock.
- [`stubborn-fs`](https://www.npmjs.com/package/stubborn-fs): retrying `rename` / `renameSync`.
