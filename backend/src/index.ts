import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import candidatesRouter from './routes/candidates';
import authRouter from './routes/auth';
import lookupsRouter from './routes/lookups';
import debugRouter from './routes/debug';
import logBuffer from './lib/logBuffer';
import cors from 'cors';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = Number(process.env.PORT) || 3010;

app.use(express.json());
app.use(cors());

// Patch global console methods to also push into the in-memory log buffer (dev helper)
const origLog = console.log.bind(console);
const origError = console.error.bind(console);
const origWarn = console.warn.bind(console);

console.log = (...args: any[]) => {
  try {
    logBuffer.push({ ts: new Date().toISOString(), level: 'log', message: String(args.map(a=>typeof a==='string'?a:JSON.stringify(a)).join(' ')) });
  } catch (e) {
    /* ignore */
  }
  origLog(...args);
};

console.error = (...args: any[]) => {
  try {
    logBuffer.push({ ts: new Date().toISOString(), level: 'error', message: String(args.map(a=>typeof a==='string'?a:JSON.stringify(a)).join(' ')) });
  } catch (e) {
    /* ignore */
  }
  origError(...args);
};

console.warn = (...args: any[]) => {
  try {
    logBuffer.push({ ts: new Date().toISOString(), level: 'warn', message: String(args.map(a=>typeof a==='string'?a:JSON.stringify(a)).join(' ')) });
  } catch (e) {
    /* ignore */
  }
  origWarn(...args);
};

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

// Health endpoint for orchestration / liveness checks
app.get('/health', async (req, res) => {
  try {
    // Quick DB ping
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'ok' });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(500).json({ status: 'error', db: 'unreachable' });
  }
});

// Mount candidates router
app.use('/api/v1/candidates', candidatesRouter);
// Mount auth router (login)
app.use('/api/v1/auth', authRouter);
// Mount lookups router
app.use('/api/v1/lookups', lookupsRouter);

// Dev debug endpoints (echo + logs) - only enabled when not in production
// Enable debug endpoints when explicitly requested (dev) or when not in production
const enableDebug = process.env.ENABLE_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
if (enableDebug) {
  console.log('Debug endpoints enabled');
  app.use('/api/v1/debug', debugRouter);
} else {
  console.log('Debug endpoints disabled');
}

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('application/json');
  res.status(500).json({ error: 'Something broke!' });
});

// Only start the server when this file is executed directly (not when imported by tests)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
