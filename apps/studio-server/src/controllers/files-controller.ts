import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import type { Request, Response } from "express";
import { withFileAccess } from "@short-drama/file";
import { ApiResponse, HttpStatusCode } from "@short-drama/utility";

const workspaceRoot = resolve(process.env.WORKSPACE_DIR ?? "data");
const revisionPattern = /^[a-f0-9]{64}$/;

// ACT: symlinks inside the workspace are not resolved; compare realpaths if untrusted links can exist there.
function resolveWorkspaceFile(path: unknown) {
  if (typeof path !== "string" || isAbsolute(path) || extname(path) !== ".json") {
    return;
  }
  const file = resolve(workspaceRoot, path);
  const fromRoot = relative(workspaceRoot, file);
  if (!fromRoot || fromRoot === ".." || fromRoot.startsWith(`..${sep}`)) return;
  return file;
}

function revisionOf(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function readExisting(file: string) {
  try {
    return await readFile(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

export async function getFile(req: Request, res: Response) {
  const file = resolveWorkspaceFile(req.query.path);
  if (!file) {
    const response = ApiResponse.badRequest("Invalid file path");
    res
      .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
      .json(response);
    return;
  }

  const bytes = await withFileAccess([file], "read", () => readExisting(file));
  if (!bytes) {
    const response = ApiResponse.notFound("File not found");
    res
      .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
      .json(response);
    return;
  }

  const response = ApiResponse.ok({
    content: JSON.parse(bytes.toString("utf8")) as unknown,
    revision: revisionOf(bytes),
  });
  res
    .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
    .json(response);
}

// expectedRevision is the hash the client loaded, or null to create a new file; a mismatch means
// another tab or job wrote the file since, so the write is refused instead of silently overwriting it.
export async function saveFile(req: Request, res: Response) {
  const file = resolveWorkspaceFile(req.query.path);
  if (!file) {
    const response = ApiResponse.badRequest("Invalid file path");
    res
      .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
      .json(response);
    return;
  }

  const { content, expectedRevision } = req.body ?? {};
  if (
    content === undefined ||
    (expectedRevision !== null &&
      !(typeof expectedRevision === "string" && revisionPattern.test(expectedRevision)))
  ) {
    const response = ApiResponse.badRequest("Body needs content and expectedRevision");
    res
      .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
      .json(response);
    return;
  }

  const bytes = Buffer.from(`${JSON.stringify(content, null, 2)}\n`);
  // Raw node:fs inside the lock: @short-drama/file locks are not reentrant.
  const written = await withFileAccess([file], "write", async () => {
    const current = await readExisting(file);
    if ((current ? revisionOf(current) : null) !== expectedRevision) return false;

    await mkdir(dirname(file), { recursive: true });
    const temp = `${file}.${randomUUID()}.tmp`;
    try {
      await writeFile(temp, bytes);
      await rename(temp, file);
    } catch (error) {
      await rm(temp, { force: true });
      throw error;
    }
    return true;
  });

  if (!written) {
    const response = ApiResponse.conflict("File changed since it was loaded");
    res
      .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
      .json(response);
    return;
  }
  const response = ApiResponse.ok({ revision: revisionOf(bytes) });
  res
    .status(response.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR)
    .json(response);
}
