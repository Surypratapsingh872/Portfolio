import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.ts';
import publicRoutes from './routes/publicRoutes.ts';
import adminRoutes from './routes/adminRoutes.ts';

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: [env.frontendOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '2mb' }));

// Public endpoints
app.use('/api', publicRoutes);

// Strictly owner-protected admin endpoints
app.use('/api/admin', adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('[API Error]', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
);

app.listen(env.port, () => {
  console.log(`Portfolio API server running on http://localhost:${env.port}`);
});

export default app;
