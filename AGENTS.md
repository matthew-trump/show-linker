# Repository Guidelines

## Project Structure & Module Organization

This repository is currently minimal. The only tracked directory is `env/`, which appears to be a local Python virtual environment. There is no application source code or tests committed yet. When adding code, keep a clean top-level layout, for example:

- `src/` for application code
- `tests/` for automated tests
- `scripts/` for developer utilities
- `assets/` for static files

If you introduce a different structure, update this document to reflect the real layout.

## Build, Test, and Development Commands

No build system, package manifest, or test runner is present at the repo root. Add the commands you expect contributors to run (and keep them updated), for example:

- `python -m venv env` to create a local virtual environment
- `source env/bin/activate` to activate it
- `python -m pytest` to run tests once a test suite exists

## Coding Style & Naming Conventions

No style rules or linters are configured yet. When code is added, choose a formatter and document it here (for example, `black` for Python or `prettier` for JavaScript). Keep naming consistent within each language and prefer explicit, descriptive names.

## Testing Guidelines

There are no tests yet. When tests are introduced, document the framework, naming patterns (for example, `test_*.py`), and any coverage expectations.

## Commit & Pull Request Guidelines

The Git history has no commits, so there are no existing message conventions to follow. Until a standard is adopted, use concise, imperative commit messages (for example, `Add initial data loader`). For pull requests, include a short description, testing notes, and any relevant screenshots for UI changes.

## Configuration & Secrets

Avoid committing secrets or local environment files. If you add configuration files, prefer example templates such as `.env.example` and document required variables here.
