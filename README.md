# short-drama

## Package & App Naming Convention

Every workspace package and app **must** use the `@short-drama` scope in its `package.json` `name` field.

```
@short-drama/<name>
```

- `<name>` is lowercase kebab-case (e.g. `api`, `web`, `shadcnui`, `eslint-config`).
- `<name>` should match the folder name under `apps/` or `packages/`.
- Reference internal packages with the workspace protocol:

```json
{
  "dependencies": {
    "@short-drama/shadcnui": "workspace:*"
  }
}
```

### Examples

| Path               | `name`                  |
| ------------------ | ----------------------- |
| `apps/api`         | `@short-drama/api`      |
| `apps/web`         | `@short-drama/web`      |
| `packages/shadcnui`| `@short-drama/shadcnui` |
