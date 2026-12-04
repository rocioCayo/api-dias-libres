# API de días libres

API REST en Node.js para la tabla `public.dias_libres` de Supabase que aparece en la imagen. La tabla debe tener las columnas `id` (int), `email` (text), `vacation_days` (smallint) y `sick_days` (smallint). La API consulta la tabla existente; no vuelve a insertar las dos filas de la captura.

## Ejecutar en Visual Studio Code o Visual Studio

1. Abre esta carpeta en el editor.
2. Instala Node.js 22 o posterior.
3. Copia `.env.example` como `.env` y configura las variables indicadas abajo.
4. En la terminal ejecuta `npm install` y después `npm run dev`.
5. La comprobación pública está en `http://localhost:3000/health`.

## Variables

- `SUPABASE_URL`: URL del proyecto, en Supabase **Project Settings → API**.
- `SUPABASE_SERVICE_ROLE_KEY`: clave secreta del servidor, desde el mismo panel. No la compartas ni la pongas en una aplicación de navegador.
- `API_KEY`: secreto largo y aleatorio que los clientes enviarán como `Authorization: Bearer <API_KEY>`.
- `PORT`: opcional; Render asigna este valor al servicio.

La captura enseña los datos, pero no las credenciales de Supabase. Mantén `.env` fuera de Git.

## Rutas

`GET /health` no requiere clave. Todas las rutas `/api` requieren el encabezado `Authorization: Bearer <API_KEY>`.

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/dias-libres` | Lista los registros |
| GET | `/api/dias-libres/:id` | Busca por id |
| GET | `/api/dias-libres/email/:email` | Busca por correo |
| POST | `/api/dias-libres` | Crea un registro |
| PATCH | `/api/dias-libres/:id` | Actualiza email o saldos |
| DELETE | `/api/dias-libres/:id` | Elimina un registro |

Los saldos aceptan enteros de 0 a 32767, como corresponde a `smallint` no negativo. Ejemplo de cuerpo para crear:

```json
{
  "email": "persona@ejemplo.com",
  "vacation_days": 7,
  "sick_days": 5
}
```

## Publicar en Render

El archivo `render.yaml` define un Web Service Node con health check en `/health`. Sube esta carpeta a un repositorio Git y en Render selecciona **New → Blueprint**, conecta el repositorio y crea el servicio `api-dias-libres`. Render generará `API_KEY`; configura allí `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en la configuración del servicio antes de usarlo. Al terminar, la base URL tendrá el formato `https://<servicio>.onrender.com`.

Ejemplo de consulta (reemplaza los valores localmente):

```bash
curl -H "Authorization: Bearer TU_API_KEY" https://TU-SERVICIO.onrender.com/api/dias-libres
```
