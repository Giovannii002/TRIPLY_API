import express from 'express';
import { config } from './config/env/env.client.js';

const app = express();

app.disable('x-powered-by');

if (config.env.nodeEnv === 'development') {
  const { default: morgan } = await import('morgan');
  morgan.token('path', (req) => req.path);
  app.use(morgan(':method :path :status :response-time ms'));
}

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a TRIPLY API' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;

  if (status === 500) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }

  const error = err.type === 'entity.parse.failed' ? 'JSON inválido' : 'Solicitud inválida';
  res.status(status).json({ error });
});

export default app;
