import http from 'http';
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { sanitizeDbErrorMessage } from '../../../lib/server/mongo-connection';
import {
  repoGetHealthReport,
  repoGetPublicBundle,
} from '../../../lib/server/mongo-repo';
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
    const report = await repoGetHealthReport();
    res.json({
      success: true,
      data: {
        ...report,
        service: 'stackearn-standalone-api',
      },
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: sanitizeDbErrorMessage(err),
    });
  }
});

app.get('/api/v1/docs', (_req: Request, res: Response) => {
  res.json(getOpenApiSpec(process.env.APP_URL || 'http://localhost:4000'));
});

app.get('/api/v1/public-bundle', async (_req: Request, res: Response) => {
  try {
    const bundle = await repoGetPublicBundle();
    res.json({
      success: true,
      data: bundle,
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: sanitizeDbErrorMessage(err),
    });
  }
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
