# API pública de días libres

API REST en Node.js con los dos registros mostrados en la imagen. Los datos se sirven desde src/server.js; no requiere Supabase ni credenciales.

## Ejecutar en Visual Studio o Visual Studio Code

1. Abre esta carpeta en el editor.
2. Instala Node.js 22 o posterior.
3. En la terminal ejecuta npm install y después npm run dev.
4. Abre http://localhost:3000/health para comprobar el servidor.

## Rutas públicas

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | /health | Comprueba que el servicio está activo |
| GET | /api/dias-libres | Devuelve los dos registros |
| GET | /api/dias-libres/:id | Busca por id |
| GET | /api/dias-libres/email/:email | Busca por correo |

Las rutas aceptan consultas públicas y CORS está habilitado para que una página de otro dominio pueda consumirlas. Las solicitudes distintas de GET reciben 405.

## Despliegue en Render

El archivo render.yaml configura un Web Service gratuito y un health check en /health. En Render elige New → Blueprint, usa este repositorio y despliega. La URL del servicio será pública y tendrá el formato https://<servicio>.onrender.com.

Ejemplo para otro sitio: llama a fetch con la URL https://TU-SERVICIO.onrender.com/api/dias-libres y convierte la respuesta con response.json().

Los datos están escritos en el código; para cambiarlos, edita el arreglo rows de src/server.js y vuelve a desplegar.
