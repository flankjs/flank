# Flank JS

A monorepo of publishable JavaScript/TypeScript library packages.

## Structure

```
packages/
  example/     # Example package
  # Add more packages here
```

## Development

This monorepo uses Bun workspaces for package management.

### Root Commands

```bash
# Build all packages
bun run build

# Test all packages
bun run test

# Clean all packages
bun run clean

# Lint all code
bun run lint

# Fix linting issues
bun run lint:fix

# Format all code with Prettier
bun run format

# Check if code is formatted correctly
bun run format:check
```

### Package Development

Each package in the `packages/` directory is a standalone publishable library with its own:

- `package.json` with proper exports and build configuration
- `tsconfig.json` for TypeScript compilation
- `src/` directory for source code
- `dist/` directory for build output (generated)

### Adding a New Package

1. Create a new directory in `packages/`
2. Copy the structure from `packages/example/`
3. Update the package name and configuration
4. Add your source code to `src/`

## Code Quality

This project uses ESLint and Prettier for code quality:

- **ESLint**: TypeScript linting with flat config
- **Prettier**: Code formatting
- **Configuration**: Applied to all packages in the monorepo

## Publishing

Each package can be published independently to npm using the standard `bun publish` command from within the package directory.
