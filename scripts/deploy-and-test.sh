#!/usr/bin/env bash
set -euo pipefail
ENABLE_DEBUG=true
export ENABLE_DEBUG

echo "Building backend image with DEBUG enabled..."
docker compose build --no-cache backend

echo "Bringing up db and backend..."
docker compose up -d db backend

echo "Waiting for backend /health to be OK..."
for i in {1..60}; do
  if curl -sS http://localhost:3010/health >/dev/null 2>&1; then
    echo "backend healthy"
    break
  fi
  sleep 2
done

echo "Running create-admin inside backend container..."
./scripts/run-create-admin.sh

echo "Running test-login inside backend container..."
docker exec -it ai4devs-lab-ides-2510-sr-backend-1 node /app/scripts/test-login.js

echo "Done. To run frontend dev server: cd frontend; npm install; npm start"
