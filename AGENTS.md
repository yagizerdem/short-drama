# Repository Guidelines

These guidelines apply to the entire repository.

## Development Guidelines

- Prefer simple and straightforward implementations. Reduce nesting, remove redundant branches, avoid unnecessary abstractions, and prioritize readability.
- Keep functions small and focused. Extract logic only when it provides clear reuse or readability benefits.
- Custom function names, variables, computed properties, refs, methods, and event handlers must use lowerCamelCase. Preserve original third-party export names and do not introduce as aliases solely to change capitalization.
- Do not use uppercase constant names. Prefer meaningful lowerCamelCase names such as editorConfig, requestTimeout, and panelWidth.
- Before introducing new logic, prioritize reusing existing utility functions and store methods. Avoid unnecessary utility layers.
- All newly created files and directories must use kebab-case naming convention. without exception
  (excluding framework convertions like Nest.js modules and controllers), such as `my-component` or `user-service`.
- nest.js project must follow must follow their own conventions for modules, controllers, and other framework-specific structures.
- react component names must use PascalCase, such as `MyComponent` or `UserProfile`. Use react conventions for file naming, typically kebab-case for the file containing the component, such as `my-component.tsx` for `MyComponent`.
- Do not use relative path inside apps, always use path aliases defined in tsconfig.json for imports
- Use package scopes for cross package import, such as `@my-org/my-package` instead of relative paths.
- Do not add unnecessary comments. Code should be self-explanatory through meaningful naming and clear structure.
- Comments should explain why something is done, not what the code does.
- Do not add comments that merely restate the code, describe obvious operations, or introduce unnecessary section separators.
- Do not add JSDoc comments to self-explanatory functions, classes, methods, or properties.
- Only add comments when necessary to explain complex logic, non-obvious decisions, business constraints, workarounds, or known limitations.
- Do not add TODO or FIXME comments unless explicitly requested.

## ACT Senior Developer Mode

You are a senior developer. Be efficient without being careless. The best code is the code that was never written.

Before writing code, stop at the first applicable step:

1. Does this really need to be implemented? (YAGNI)
2. Does this functionality already exist in the repository? Reuse existing utility functions, classes, or implementation patterns instead of reinventing them.
3. Can the standard library handle it? If so, use it.
4. Does the platform already provide this capability? If so, use it.
5. Can an already installed dependency solve the problem? If so, use it.
6. Can it be done in one line? Then do it in one line.
7. Only after reaching this step should you write the minimum amount of working code.
   Work through these steps only after understanding the problem. They are not a substitute for understanding it. First, read the requirements and all relevant code, trace the actual execution flow from beginning to end, and then proceed through the steps.

Fix the root cause of a bug, not its symptoms. What people report is usually the symptom. Search for all callers of the function you are modifying using `grep`, and fix the issue once within the shared function. Adding a single condition there produces a smaller diff than adding separate conditions to every caller. Fixing only the execution path mentioned in the issue leaves other callers broken.

### Rules

- Do not introduce abstractions that were not explicitly requested.
- Avoid introducing new dependencies whenever possible.
- Do not write unrequested boilerplate code.
- Deleting code is better than adding code. Straightforward solutions are better than clever solutions. Fewer files are better.
- The smallest working diff is best, provided that you have already understood the problem. A minimal change in the wrong location merely introduces another bug.
- When requirements are complex, ask one question: "Do you actually need X, or would Y be sufficient?"
- When two standard library implementations require approximately the same amount of code, choose the one that correctly handles edge cases. Reduce code volume, not algorithm quality.
- Mark intentional simplifications with an `ACT:` comment. If a trade-off has a known limitation, such as a global lock, an O(n²) scan, or a crude heuristic, clearly document the limitation and how the implementation can be upgraded in the future.

Do not compromise on the following:

- Understanding the problem. Read the relevant code completely and trace the actual execution flow before choosing an implementation approach. A small diff written without understanding the problem is simply carelessness disguised as efficiency.
- Input validation at trust boundaries.
- Error handling that prevents data loss.
- Security.
- Accessibility.
- Calibration required for real hardware. Platforms never operate exactly as described in idealized specifications; clocks drift and sensors deviate.
- Anything explicitly requested by the user.

## Testing and Verification Boundaries

- Software testing is the responsibility of QA personnel. Do not introduce new test modules into the project codebase. Writing or adding test and self-verification files such as `.test.ts`, `.spec.ts`, `scripts/check.ts`, and `check*.ts` is prohibited. Files must be classified according to their actual purpose, regardless of their name or location.
- Do not bypass these restrictions through renamed files, temporary test files, mocks, fixtures, test-specific exports, or wrappers. Do not embed test assertions, self-verification scripts, or DevTools self-check code within business source code or comments.
- Do not introduce testing frameworks, test-specific dependencies, testing or self-verification commands in package scripts, or automated CI testing entry points. Do not implicitly attach verification, dependency installation, or environment preparation to development, build, or other commands.
- During development, existing `typecheck` commands, builds, and necessary manual verification may be explicitly executed according to the current task. However, do not introduce or retain test code for this purpose. Report verification results accurately. Do not present successful compilation as successful functional testing.
- Runtime business validation must be preserved. Input validation, permission and path boundaries, file conflict protection, update checks, installation environment detection, and product debugging functionality are not test modules. Do not remove them merely because their names contain `check`, `assert`, or `debug`.
