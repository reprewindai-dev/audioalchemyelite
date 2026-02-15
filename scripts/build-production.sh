#!/bin/bash
# Production build script

set -e

echo "Building for production..."
npm run build

echo ""
echo "Type checking..."
npm run type-check

echo ""
echo "✅ Production build complete!"
