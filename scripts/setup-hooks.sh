#!/bin/sh
# One-time setup per clone: makes git use the tracked hooks in .githooks/.
cd "$(git rev-parse --show-toplevel)" || exit 1
git config core.hooksPath .githooks
chmod +x .githooks/* scripts/*.sh
echo "Pre-commit checks are on. Try: git commit (it runs .githooks/pre-commit)."
echo "Optional extras on a Mac: brew install swiftlint gitleaks"
