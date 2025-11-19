# Backend - ejemplos rápidos

Este README incluye comandos de prueba rápidos y una nota sobre imágenes Docker.

Endpoints de interés (local):
- GET /api/v1/candidates
- POST /api/v1/candidates/manual
- POST /api/v1/candidates/upload
- GET /health

Ejemplos curl (PowerShell):

Obtener listado:
```powershell
curl -sS http://localhost:3010/api/v1/candidates
```

Crear candidato (manual):
```powershell
curl -sS -X POST http://localhost:3010/api/v1/candidates/manual -H "Content-Type: application/json" -d '{"fullName":"Ana Perez","email":"ana@example.com","desiredSalary":4500,"daysToIncorporate":14}'
```

Subir CV (multipart):
```powershell
curl -sS -X POST http://localhost:3010/api/v1/candidates/upload -F "file=@C:\ruta\a\sample.pdf"
```

Health:
```powershell
curl -sS http://localhost:3010/health
```

Postman:
- Importar las rutas anteriores como requests. Añadir un ambiente con `baseUrl` = `http://localhost:3010`.

Docker notes:
- La imagen por defecto usada en `docker-compose.yml` es la que está en `backend/Dockerfile` (basada en Debian-slim) — solución fiable para Prisma.
- Hay un `backend/Dockerfile.alpine` alternativo que intenta instalar `openssl`/`gcompat` para reducir el tamaño de la imagen. Su éxito depende de si el paquete `libssl1.1` está disponible en el repositorio de Alpine usado.
