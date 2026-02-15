#!/bin/bash
# Run all tests and generate coverage report

set -e

echo "Running tests..."
npm test -- --coverage

echo ""
echo "Running type check..."
npm run type-check

echo ""
echo "Running linter..."
npm run lint

echo ""
echo "✅ All checks passed!"
