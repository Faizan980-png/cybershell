#!/bin/bash
set -e

echo "Installing dependencies..."
npm install -g pnpm
pnpm install --frozen-lockfile

echo "Building shared libs..."
pnpm run typecheck:libs

echo "Building frontend..."
PORT=3000 BASE_PATH=/ NODE_ENV=production pnpm --filter @workspace/cybershield run build

echo "Building API server..."
pnpm --filter @workspace/api-server run build

echo "Running DB migrations..."
pnpm --filter @workspace/db run push

echo "Build complete!"
