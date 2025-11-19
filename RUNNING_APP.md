# Levantar y probar la aplicación (instrucciones locales)

Este fichero resume los pasos mínimos para levantar el stack (BD + backend + frontend), crear el usuario admin y cómo autenticarte desde cliente (curl o el frontend). Está escrito para Windows PowerShell (v5.1) pero los comandos se adaptan fácilmente a Linux/mac.

---

## Credenciales por defecto (dev)

- Usuario: `admin@example.com`
- Contraseña: `password123`

Estas son las credenciales que se usan por defecto en el script de creación de admin. Si las cambias (variables de entorno) usa las nuevas al hacer login.

---

## 1) Levantar con Docker Compose (recomendado)

Desde la raíz del repo ejecuta (PowerShell):

```powershell
docker compose up -d
```

Esto levantará los contenedores definidos en `docker-compose.yml`, entre ellos:
- Postgres (db) en el puerto `5432`.
- Backend en `http://localhost:3010`.

Comprobar el estado del backend (health):

```powershell
curl http://localhost:3010/health
```

Respuesta esperada: `{"status":"ok","db":"ok"}`

Si el backend no responde, mira logs:

```powershell
docker logs --follow ai4devs-lab-ides-2510-sr-backend-1
```

y el estado de la DB:

```powershell
docker logs --follow ai4devs-lab-ides-2510-sr-db-1
```

---

## 2) Crear / actualizar el admin (si no existe)

El proyecto incluye el script `backend/scripts/create-admin.js` que crea o actualiza el usuario admin con contraseña hasheada.

Puedes ejecutarlo desde tu máquina (si tu `DATABASE_URL` en `backend/.env` apunta al contenedor DB) o ejecutarlo dentro del contenedor backend (recomendado para evitar problemas de conexión a `localhost`).

Opción A — Ejecutar dentro del contenedor (recomendado):

```powershell
docker exec -it ai4devs-lab-ides-2510-sr-backend-1 node /app/scripts/create-admin.js
```

Opción B — Ejecutar en tu máquina (si `backend/.env` apunta correctamente a la DB):

```powershell
# desde la carpeta backend
cd backend
npm install
npm run create-admin
```

Si quieres especificar otras credenciales, exporta variables antes de ejecutar (PowerShell):

```powershell
$env:ADMIN_EMAIL='miadmin@example.com'; $env:ADMIN_PASS='MiPassSeguro123'; npm run create-admin
```

El script imprimirá `Created admin user ...` o `Updated password for existing user ...` si todo fue bien.

---

## 3) Hacer login (obtener JWT)

Ejemplo con curl (PowerShell):

```powershell
curl -X POST http://localhost:3010/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"password123"}'
```

Respuesta esperada (JSON):

```json
{ "token": "<JWT>", "expiresIn": "1h" }
```

Guarda el token y úsalo en `Authorization: Bearer <token>` para las llamadas protegidas.

Si `curl` devuelve `401`, revisa lo siguiente:
- ¿Ejecutaste `create-admin` correctamente y el script indicó que creó/actualizó el admin?
- Comprueba logs del backend para errores durante login:

```powershell
docker logs --tail 200 ai4devs-lab-ides-2510-sr-backend-1
```

- Asegúrate de que el backend y la base de datos estén `healthy` (ver `docker ps`).

---

## 4) Probar el frontend (desarrollo)

El frontend (create-react-app) está configurado con proxy hacia `http://localhost:3010` para facilitar las pruebas locales.

En una terminal (PowerShell):

```powershell
cd frontend
npm install   # si no lo has hecho ya
npm start
```

Esto iniciará el dev server en `http://localhost:3000`. Abre el navegador y visita esa URL. Usa las credenciales admin para hacer login.

Notas sobre CORS/proxy:
- Cuando uses `npm start` el proxy permite que las llamadas a `/api/v1/...` vayan al backend sin configurar CORS adicionalmente.

---

## 5) Probar el flujo (ejemplo rápido)

1. Levanta `docker compose up -d` y espera a que `db` y `backend` estén `healthy`.
2. Crea admin con `create-admin` (dentro del contenedor o en `backend`).
3. Arranca el frontend `npm start` y abre `http://localhost:3000`.
4. Inicia sesión con admin y crea un candidato desde el formulario. Verifica en backend que se inserta (logs) o con `psql` en el contenedor.

Ejemplo: comprobar candidatos con psql dentro del contenedor:

```powershell
docker exec -it ai4devs-lab-ides-2510-sr-db-1 sh -c "PGPASSWORD='D1ymf8wyQEGthFR1E9xhCq' psql -U LTIdbUser -d LTIdb -c \"select candidate_id, first_name, email, created_at from candidate order by created_at desc limit 10;\""
```

---

## 6) Problemas comunes y cómo resolverlos

- No puedo obtener token (401): asegúrate de haber ejecutado `create-admin` y de usar el email/contraseña correctos. Revisa logs del backend.
- `create-admin` falla con error de conexión: asegúrate de que la BD esté corriendo y que `DATABASE_URL` apunte a `db:5432` si ejecutas dentro del contenedor, o a `localhost:5432` si ejecutas desde tu máquina.
- El frontend devuelve errores CORS cuando usas el build estático: usa el proxy en desarrollo o configura CORS en el backend (ya hay `cors()` habilitado en `backend/src/index.ts`).

---

Si quieres, puedo añadir un script de `docker exec` que ejecute `create-admin` dentro del contenedor automáticamente (útil para CI/local). ¿Lo añado?

## Dev: test script inside backend container

There's a small Node test script baked into the backend image that logs in as admin, calls `/api/v1/debug/whoami` and attempts to create a test candidate. It is useful to verify the whole flow from inside the container (no PowerShell escaping issues).

Run it inside the backend container:

```powershell
docker exec -it ai4devs-lab-ides-2510-sr-backend-1 node /app/scripts/test-login.js
```

It will print login response, whoami result and create candidate response (201 + candidate data).

## Quick full deploy & test

There are helper scripts that automate building, bringing up the backend and DB, creating the admin and running an end-to-end test.

PowerShell (Windows):

```powershell
# from repo root
.\scripts\deploy-and-test.ps1
```

Bash (Linux/macOS):

```bash
# from repo root
./scripts/deploy-and-test.sh
```

These scripts set `ENABLE_DEBUG=true` during the build so debug endpoints are available for testing, perform a rebuild of the backend image, bring up `db` and `backend`, wait for `/health` and then run the admin creation and the `test-login.js` script inside the container to validate login and candidate creation.
