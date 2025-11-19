#!/usr/bin/env bash
CONTAINER=${1:-ai4devs-lab-ides-2510-sr-backend-1}
echo "Running create-admin inside container: $CONTAINER"
docker exec -it "$CONTAINER" node /app/scripts/create-admin.js
