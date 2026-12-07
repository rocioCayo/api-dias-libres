import express from 'express';
import helmet from 'helmet';
import { timingSafeEqual } from 'node:crypto';

const rows = [
  { id: 1, email: 'cayojuarezrocio@gmail.com', vacation_days: 100, sick_days: 5 },
  { id: 2, email: 'rociiicj@gmail.com', vacation_days: 100, sick_days: 5 },
];

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

// Public reads; writes are authenticated with UPDATE_API_KEY.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!['GET', 'PUT', 'PATCH'].includes(req.method)) {
    return res.status(405).json({ error: 'Método no permitido.' });
  }
  next();
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/dias-libres', (_req, res) => res.json(rows));

app.get('/api/dias-libres/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  }
  const row = rows.find((item) => item.id === id);
  if (!row) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.json(row);
});

app.get('/api/dias-libres/email/:email', (req, res) => {
  const email = req.params.email.trim().toLowerCase();
  const row = rows.find((item) => item.email.toLowerCase() === email);
  if (!row) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.json(row);
});

function authorizeUpdate(req, res) {
  const expected = process.env.UPDATE_API_KEY;
  if (!expected) {
    res.status(503).json({ error: 'La clave para actualizar no está configurada.' });
    return false;
  }
  const header = req.get('authorization') ?? '';
  const provided = Buffer.from(header.startsWith('Bearer ') ? header.slice(7) : '');
  const expectedBuffer = Buffer.from(expected);
  if (provided.length !== expectedBuffer.length || !timingSafeEqual(provided, expectedBuffer)) {
    res.status(401).json({ error: 'Clave de actualización no válida o faltante.' });
    return false;
  }
  return true;
}

function updateRecord(req, res) {
  if (!authorizeUpdate(req, res)) return;
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  }
  const row = rows.find((item) => item.id === id);
  if (!row) return res.status(404).json({ error: 'Registro no encontrado.' });

  const body = req.body ?? {};
  if (body.id !== undefined && Number(body.id) !== id) {
    return res.status(400).json({ error: 'El id del cuerpo debe coincidir con el id de la ruta.' });
  }
  const changes = {};
  if (Object.hasOwn(body, 'email')) {
    if (typeof body.email !== 'string' || !body.email.trim().includes('@')) {
      return res.status(400).json({ error: 'El email no es válido.' });
    }
    changes.email = body.email.trim().toLowerCase();
  }
  for (const field of ['vacation_days', 'sick_days']) {
    if (Object.hasOwn(body, field)) {
      if (!Number.isInteger(body[field]) || body[field] < 0 || body[field] > 32767) {
        return res.status(400).json({ error: field + ' debe ser un entero entre 0 y 32767.' });
      }
      changes[field] = body[field];
    }
  }
  if (!Object.keys(changes).length) {
    return res.status(400).json({ error: 'Envía email, vacation_days o sick_days para actualizar.' });
  }
  Object.assign(row, changes);
  return res.json(row);
}

app.put('/api/dias-libres/:id', updateRecord);
app.patch('/api/dias-libres/:id', updateRecord);

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log('API dias_libres escuchando en el puerto ' + port));
