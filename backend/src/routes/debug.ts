import express from 'express';
import logBuffer from '../lib/logBuffer';
import { verifyToken } from '../auth';

const router = express.Router();

// Echo endpoint: returns parsed JSON body and headers for debugging client-side issues
router.post('/echo', express.json(), (req, res) => {
  const payload = req.body;
  const entry = {
    ts: new Date().toISOString(),
    level: 'info' as const,
    message: 'debug.echo',
    meta: {
      method: req.method,
      path: req.originalUrl,
      headers: req.headers,
      body: payload,
    },
  };
  logBuffer.push(entry);
  res.json({ ok: true, received: payload, headers: req.headers });
});

// Return last N log entries (dev-only)
router.get('/logs', (req, res) => {
  const n = Number(req.query.n || 200);
  const entries = logBuffer.getLast(n);
  res.json({ count: entries.length, entries });
});

// Whoami: decode Authorization token and return payload (dev-only)
router.get('/whoami', (req, res) => {
  try {
    const auth = req.headers.authorization as string | undefined;
    if (!auth || !auth.startsWith('Bearer ')) return res.status(200).json({ authenticated: false });
    const token = auth.split(' ')[1];
    const decoded = verifyToken(token);
    return res.json({ authenticated: true, user: decoded });
  } catch (err) {
    return res.status(200).json({ authenticated: false });
  }
});

export default router;
