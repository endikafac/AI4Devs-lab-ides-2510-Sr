import { Router, Request, Response } from 'express';
import prisma from '../index';

const router = Router();

// GET /api/v1/lookups
// Returns lists for autocompletion: degrees and institutions
router.get('/', async (_req: Request, res: Response) => {
  try {
    // Use any to avoid strict prisma typing issues in this small app
    const p: any = prisma;
    const degrees = await p.lookupDegree.findMany({ orderBy: { name: 'asc' } });
    const institutions = await p.lookupInstitution.findMany({ orderBy: { name: 'asc' } });
    res.json({ degrees: degrees.map((d: any) => d.name), institutions: institutions.map((i: any) => i.name) });
  } catch (err) {
    console.error('Lookups error', err);
    res.status(500).json({ error: 'Failed to load lookups' });
  }
});

export default router;
