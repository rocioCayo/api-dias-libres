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

El servicio público está en https://api-dias-libres.onrender.com. La ruta principal para consumir los datos es https://api-dias-libres.onrender.com/api/dias-libres.

Ejemplo para otro sitio: const response = await fetch('https://api-dias-libres.onrender.com/api/dias-libres'); después convierte la respuesta con response.json().

Los datos están escritos en el código; para cambiarlos, edita el arreglo rows de src/server.js y vuelve a desplegar.
