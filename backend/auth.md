# Autenticación (demo)

Para fines de desarrollo hay un usuario demo y credenciales por defecto que puedes usar para obtener un JWT:

- email: admin@example.com
- password: password123

Puedes cambiarlas estableciendo las variables de entorno:

- ADMIN_EMAIL
- ADMIN_PASS
- JWT_SECRET (cambia el secreto para producción)

Cómo obtener token (curl):

```bash
curl -X POST http://localhost:3010/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"password123"}'
```

La respuesta incluye `{ "token": "..." }`. Usa el token en peticiones protegidas como:

```
Authorization: Bearer <token>
```

Crear o actualizar el usuario admin (dev):

En el directorio `backend` ejecuta:

```bash
# Usará ADMIN_EMAIL y ADMIN_PASS desde el entorno si están definidos
npm run create-admin
```

O con variables explícitas (PowerShell):

```powershell
$env:ADMIN_EMAIL='admin@example.com'; $env:ADMIN_PASS='password123'; npm run create-admin
```

Esto insertará (o actualizará) el usuario en la tabla `users` con la contraseña hasheada.
