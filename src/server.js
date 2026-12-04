import express from 'express';
import helmet from 'helmet';

const rows = [
  { id: 1, email: 'cayojuarezrocio@gmail.com', vacation_days: 7, sick_days: 5 },
  { id: 2, email: 'rociicj@gmail.com', vacation_days: 76, sick_days: 5 },
];

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

// Public, read-only API so other websites can consume these records.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Solo se permiten consultas GET.' });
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

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log('API dias_libres escuchando en el puerto ' + port));
