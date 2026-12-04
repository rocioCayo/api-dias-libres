# API pública de días libres

API REST en Node.js con los dos registros de ejemplo. Los datos iniciales están en src/server.js; no requiere Supabase.

## Ejecutar en Visual Studio Code

1. Instala Node.js 22 o posterior.
2. Ejecuta npm install y luego npm run dev.
3. Abre http://localhost:3000/health.

## Rutas

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | /health | Verifica que el servicio esté activo |
| GET | /api/dias-libres | Lista registros |
| GET | /api/dias-libres/:id | Busca por id |
| GET | /api/dias-libres/email/:email | Busca por correo |
| PUT | /api/dias-libres/:id | Actualiza campos del registro |
| PATCH | /api/dias-libres/:id | Actualiza uno o más campos |

Los GET son públicos. PUT y PATCH requieren el encabezado Authorization: Bearer TU_UPDATE_API_KEY. Render genera la clave en la variable secreta UPDATE_API_KEY del servicio. Envía como JSON email, vacation_days y/o sick_days. El id de la URL indica el registro.

Ejemplo:

    PUT https://api-dias-libres.onrender.com/api/dias-libres/1
    Authorization: Bearer TU_UPDATE_API_KEY
    Content-Type: application/json

    {"vacation_days":8}

Los cambios se guardan en memoria y se pierden si Render reinicia el proceso.

## URL pública

https://api-dias-libres.onrender.com/api/dias-libres
