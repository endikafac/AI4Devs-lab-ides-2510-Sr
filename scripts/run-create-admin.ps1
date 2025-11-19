Param(
    [string]$ContainerName = "ai4devs-lab-ides-2510-sr-backend-1"
)

Write-Output "Running create-admin inside container: $ContainerName"
docker exec -it $ContainerName node /app/scripts/create-admin.js
