import { Router, Request, Response } from 'express';
import prisma from '../index';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PayloadSchema } from '../validation/candidateSchema';

const router = Router();

import { authMiddleware } from '../auth';

// Protect all candidate routes
router.use(authMiddleware);

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ALLOWED_SORT = new Set(['created_at', 'desired_salary', 'current_company', 'candidate_id']);

// Multer setup
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (err: Error | null, destination: string) => void) => {
    const dir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (err: Error | null, filename: string) => void) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = path.basename(file.originalname, ext).replace(/[^a-z0-9\-_.]/gi, '_');
    cb(null, `${name}_${Date.now()}${ext}`);
  },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ['.pdf', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(ext)) return cb(new Error('Only PDF and DOCX are allowed'));
  cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// GET /api/v1/candidates?page=1&limit=10&sort=created_at&order=desc
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;
    const sort = String(req.query.sort || 'created_at');
    const order = String(req.query.order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

    // Whitelist sort fields to prevent arbitrary field injection
    const sortField = ALLOWED_SORT.has(sort) ? sort : 'created_at';

  const p = prisma as any;
  const candidates = await p.candidate.findMany({
      select: {
        candidate_id: true,
        first_name: true,
        last_name: true,
        second_last_name: true,
        email: true,
        current_company: true,
        desired_salary: true,
        meets_requirements: true,
        created_at: true,
      },
      take: limit,
      skip,
      orderBy: {
        [sortField]: order,
      } as any,
    });

  const total = await p.candidate.count();

    res.json({ data: candidates, meta: { page, limit, total } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/v1/candidates/manual
// Body: { candidate: {...}, educations: [...], experiences: [...], documents: [...] }
router.post('/manual', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const parsed = PayloadSchema.safeParse(payload);
    if (!parsed.success) {
      const issues = parsed.error.errors.map((e) => ({ path: e.path.join('.'), message: e.message }));
      return res.status(400).json({ error: 'Validation failed', details: issues });
    }

    const data = parsed.data;

    // Transactional create
    const result = await (prisma as any).$transaction(async (tx: any) => {
      // Use any-typed tx to avoid TypeScript model binding issues in this exercise
      const ptx: any = tx;
      const cand = await ptx.candidate.create({ data: data.candidate as any });

      if (Array.isArray(data.educations)) {
        for (const ed of data.educations) {
          await ptx.candidateEducation.create({ data: { ...ed, candidateId: cand.candidate_id } as any });
        }
      }

      if (Array.isArray(data.experiences)) {
        for (const ex of data.experiences) {
          await ptx.candidateExperience.create({ data: { ...ex, candidateId: cand.candidate_id } as any });
        }
      }

      if (Array.isArray(data.documents)) {
        for (const doc of data.documents) {
          await ptx.candidateDocument.create({ data: { ...doc, candidateId: cand.candidate_id } as any });
        }
      }

      return cand;
    });

    res.status(201).json({ data: result });
  } catch (err: any) {
    console.error(err);
    if (err?.code === 'P2002') {
      // Unique constraint failed
      return res.status(400).json({ code: 'P2002', error: 'Unique constraint failed', details: err.meta });
    }
    if (err?.code) {
      // Generic mapping: include prisma code when present
      return res.status(400).json({ code: err.code, error: err.message, details: err.meta });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/v1/candidates/upload (mock)
// Accepts JSON body with `fileName` and optional `content` to simulate extraction
router.post('/upload', async (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});

// POST /api/v1/candidates/upload - accepts multipart/form-data with field 'file'
router.post('/upload-file', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file is required (pdf/docx)' });

    // Enhanced extraction strategy:
    // - try to read an optional text field `content` (client may pass extracted OCR text)
    // - parse filename for email or names
    const fileName = req.file.filename;
    const origName = req.file.originalname;
    const ext = path.extname(fileName).toUpperCase().replace('.', '') || 'PDF';

    const contentText = (req.body && typeof req.body.content === 'string' && req.body.content.trim()) ? req.body.content : null;

    // Helpers to extract email and names
    const extractEmail = (text: string | null) => {
      if (!text) return null;
      const m = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      return m ? m[0] : null;
    };

    const extractNamesFromFilename = (name: string) => {
      // remove extension and trailing timestamp if present
      const base = path.basename(name, path.extname(name)).replace(/[_\-\d]+$/,'').replace(/[._]/g,' ').trim();
      const parts = base.split(/\s+/).filter(Boolean);
      if (parts.length === 0) return { first: 'Extracted', last: base || 'Candidate' };
      const first = parts[0];
      const last = parts.slice(1).join(' ') || 'User';
      return { first, last };
    };

    const emailFromContent = extractEmail(contentText);
    const emailFromFilename = extractEmail(origName) || extractEmail(fileName);
    const email = emailFromContent || emailFromFilename || `extracted.${Date.now()}@example.com`;

    const nameParts = extractNamesFromFilename(origName || fileName);

    const extractedCandidate = {
      candidate: {
        first_name: nameParts.first,
        last_name: nameParts.last,
        email,
        current_company: null,
      },
      educations: [],
      experiences: [],
      documents: [
        {
          file_name: req.file.originalname,
          file_type: ext === 'DOCX' ? 'DOCX' : 'PDF',
          file_path: `/uploads/${fileName}`,
        },
      ],
    };

    // Validate with Zod
    const parsed = PayloadSchema.safeParse(extractedCandidate);
    if (!parsed.success) {
      // If extraction doesn't yield valid structure, still return extracted data and warnings
      return res.status(200).json({ extracted: extractedCandidate, warnings: parsed.error.errors });
    }

    // Persist transactionally
    const created = await (prisma as any).$transaction(async (tx: any) => {
      const cand = await tx.candidate.create({ data: parsed.data.candidate });
      for (const ed of parsed.data.educations || []) {
        await tx.candidateEducation.create({ data: { ...ed, candidateId: cand.candidate_id } });
      }
      for (const ex of parsed.data.experiences || []) {
        await tx.candidateExperience.create({ data: { ...ex, candidateId: cand.candidate_id } });
      }
      for (const doc of parsed.data.documents || []) {
        await tx.candidateDocument.create({ data: { ...doc, candidateId: cand.candidate_id } });
      }
      return cand;
    });

    res.status(201).json({ data: created, extracted: parsed.data });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error', details: err?.message });
  }
});

// PUT /api/v1/candidates/:id - update candidate
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const payload = req.body?.candidate || req.body;
    if (!payload) return res.status(400).json({ error: 'candidate payload required' });

    // Basic validation (reuse CandidateSchema partial checks)
    // We'll allow partial updates so validate only provided fields
    const safe: any = {};
    if (payload.first_name !== undefined) safe.first_name = payload.first_name;
    if (payload.last_name !== undefined) safe.last_name = payload.last_name;
    if (payload.email !== undefined) {
      if (!EMAIL_REGEX.test(payload.email)) return res.status(400).json({ error: 'Invalid email' });
      safe.email = payload.email;
    }
    if (payload.current_company !== undefined) safe.current_company = payload.current_company;
    if (payload.desired_salary !== undefined) safe.desired_salary = payload.desired_salary;

    const updated = await (prisma as any).candidate.update({ where: { candidate_id: id }, data: safe });
    res.json({ data: updated });
  } catch (err: any) {
    console.error(err);
    if (err?.code === 'P2025') return res.status(404).json({ error: 'Candidate not found' });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/v1/candidates/:id - get candidate with relations
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const p = prisma as any;
    const cand = await p.candidate.findUnique({
      where: { candidate_id: id },
      include: {
        educations: true,
        experiences: true,
        documents: true,
      },
    });
    if (!cand) return res.status(404).json({ error: 'Candidate not found' });
    res.json({ data: cand });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
