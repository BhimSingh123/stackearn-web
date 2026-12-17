import http from 'http';
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import {
  getDbMode,
  isMongoConfigured,
  readDb,
} from '../../../lib/server/db';
import { getOpenApiSpec } from '../../../lib/server/openapi-spec';

const PORT = Number(process.env.API_PORT || process.env.PORT || 4000);
const ALLOWED_ORIGINS = (
  process.env.CORS_ORIGIN ||
  'http://localhost:3000,https://stackearn.com,https://admin.stackearn.com'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/v1/health', async (_req: Request, res: Response) => {
  try {
    const db = await readDb();
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'stackearn-standalone-api',
        database: getDbMode(),
        mongoConfigured: isMongoConfigured(),
        counts: {
          services: db.services.length,
          projects: db.projects.length,
          blogs: db.blogs.length,
          leads: db.leads.length,
        },
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Health check failed.',
    });
  }
});

app.get('/api/v1/docs', (_req: Request, res: Response) => {
  res.json(getOpenApiSpec(process.env.APP_URL || 'http://localhost:4000'));
});

app.get('/api/v1/public-bundle', async (_req: Request, res: Response) => {
  const db = await readDb();
  res.json({
    success: true,
    data: {
      navigation: db.navigation,
      footer: db.footer,
      featuredApp: db.featuredApp,
      popup: db.popup,
      siteSettings: db.siteSettings,
      seoSettings: db.seoSettings,
    },
  });
});

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.emit('connected', {
    service: 'stackearn-realtime',
    timestamp: new Date().toISOString(),
  });
});

server.listen(PORT, () => {
  console.log(
    `[stackearn-api] Express + Socket.IO API listening on port ${PORT}`
  );
});
