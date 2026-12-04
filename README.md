# API pública de días libres

API REST en Node.js con los dos registros mostrados en la imagen. Los datos iniciales están en [0msrc/server.js; no requiere Supabase.

## Ejecutar en Visual Studio Code

1. Instala Node.js 22 o posterior.
2. Ejecuta [0mnpm install[0m y luego [0mnpm run dev[0m.
3. Abre [0mhttp://localhost:3000/health[0m.

## Rutas

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | [0m/health[0m | Verifica que el servicio esté activo |
| GET | [0m/api/dias-libres[0m | Lista registros |
| GET | [0m/api/dias-libres/:id[0m | Busca por id |
| GET | [0m/api/dias-libres/email/:email[0m | Busca por correo |
| PUT | [0m/api/dias-libres/:id[0m | Actualiza campos del registro |
| PATCH | [0m/api/dias-libres/:id[0m | Actualiza uno o más campos |

Los GET son públicos. PUT y PATCH requieren el header [0mAuthorization: Bearer <UPDATE_API_KEY>[0m. Render genera la clave desde la variable secreta [0mUPDATE_API_KEY[0m del servicio. Envía como JSON [0memail[0m, [0mvacation_days[0m y/o [0msick_days[0m. Para la ruta con id [0m1[0m, por ejemplo:

[0mPUT https://api-dias-libres.onrender.com/api/dias-libres/1
Authorization: Bearer TU_UPDATE_API_KEY
Content-Type: application/json

{"vacation_days":8}[0m

Los cambios se guardan en memoria y se pierden si Render reinicia el proceso.

## URL pública

[0mhttps://api-dias-libres.onrender.com/api/dias-libres[0m
