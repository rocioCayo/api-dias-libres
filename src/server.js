import 'dotenv/config';
import { timingSafeEqual } from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import { createClient } from '@supabase/supabase-js';

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'API_KEY'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error('Faltan variables de entorno: ' + missing.join(', '));
  process.exit(1);
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api', (req, res, next) => {
  const authorization = req.get('authorization') ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const tokenBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(process.env.API_KEY);
  if (tokenBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(tokenBuffer, expectedBuffer)) {
    return res.status(401).json({ error: 'Clave API no válida o faltante.' });
  }
  next();
});

function respondWithError(res, error) {
  console.error(error);
  return res.status(500).json({ error: 'No se pudo completar la operación.' });
}

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validBalance(value) {
  return Number.isInteger(value) && value >= 0 && value <= 32767;
}

app.get('/api/dias-libres', async (_req, res) => {
  const { data, error } = await supabase
    .from('dias_libres')
    .select('id, email, vacation_days, sick_days')
    .order('id');
  if (error) return respondWithError(res, error);
  return res.json(data);
});

app.get('/api/dias-libres/:id', async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  const { data, error } = await supabase
    .from('dias_libres')
    .select('id, email, vacation_days, sick_days')
    .eq('id', id)
    .maybeSingle();
  if (error) return respondWithError(res, error);
  if (!data) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.json(data);
});

app.get('/api/dias-libres/email/:email', async (req, res) => {
  const email = req.params.email.trim().toLowerCase();
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Correo no válido.' });
  const { data, error } = await supabase
    .from('dias_libres')
    .select('id, email, vacation_days, sick_days')
    .ilike('email', email)
    .maybeSingle();
  if (error) return respondWithError(res, error);
  if (!data) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.json(data);
});

app.post('/api/dias-libres', async (req, res) => {
  const { email, vacation_days, sick_days } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim().includes('@') ||
      !validBalance(vacation_days) || !validBalance(sick_days)) {
    return res.status(400).json({ error: 'Envía email válido, vacation_days y sick_days como enteros entre 0 y 32767.' });
  }
  const { data, error } = await supabase
    .from('dias_libres')
    .insert({ email: email.trim().toLowerCase(), vacation_days, sick_days })
    .select('id, email, vacation_days, sick_days')
    .single();
  if (error) return respondWithError(res, error);
  return res.status(201).json(data);
});

app.patch('/api/dias-libres/:id', async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  const body = req.body ?? {};
  const changes = {};
  if (Object.hasOwn(body, 'email')) {
    if (typeof body.email !== 'string' || !body.email.trim().includes('@')) {
      return res.status(400).json({ error: 'El email no es válido.' });
    }
    changes.email = body.email.trim().toLowerCase();
  }
  for (const field of ['vacation_days', 'sick_days']) {
    if (Object.hasOwn(body, field)) {
      if (!validBalance(body[field])) return res.status(400).json({ error: field + ' debe ser un entero entre 0 y 32767.' });
      changes[field] = body[field];
    }
  }
  if (!Object.keys(changes).length) return res.status(400).json({ error: 'Envía al menos un campo para actualizar.' });
  const { data, error } = await supabase
    .from('dias_libres')
    .update(changes)
    .eq('id', id)
    .select('id, email, vacation_days, sick_days')
    .maybeSingle();
  if (error) return respondWithError(res, error);
  if (!data) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.json(data);
});

app.delete('/api/dias-libres/:id', async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  const { data, error } = await supabase
    .from('dias_libres')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return respondWithError(res, error);
  if (!data) return res.status(404).json({ error: 'Registro no encontrado.' });
  return res.status(204).end();
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  }
  return respondWithError(res, error);
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log('API dias_libres escuchando en el puerto ' + port));
