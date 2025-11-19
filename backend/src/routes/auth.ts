import { Router, Request, Response } from 'express';
import { signToken, authMiddleware } from '../auth';
// reuse the single PrismaClient instance exported from src/index to avoid multiple clients
import prisma from '../index';
import bcrypt from 'bcryptjs';

const router = Router();

// Login: verify against users table
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  const user = await (prisma as any).user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return res.json({ token, expiresIn: '1h' });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Me: return authenticated user info (protected)
router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userPayload = (req as any).user as any;
    if (!userPayload || !userPayload.id) return res.status(401).json({ authenticated: false });
  const user = await (prisma as any).user.findUnique({ where: { id: Number(userPayload.id) } });
    if (!user) return res.status(401).json({ authenticated: false });
    // return safe fields
    return res.json({ authenticated: true, user: { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt } });
  } catch (err) {
    console.error('Me error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

