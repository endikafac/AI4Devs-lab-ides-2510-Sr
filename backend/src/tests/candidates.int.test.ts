import request from 'supertest';
import express from 'express';
import path from 'path';

// Create a mocked prisma and mount the router to an express app for testing
const mockPrisma: any = {
  candidate: {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn().mockResolvedValue({ candidate_id: 123, first_name: 'Mock', last_name: 'User' }),
  },
  candidateEducation: { create: jest.fn() },
  candidateExperience: { create: jest.fn() },
  candidateDocument: { create: jest.fn() },
  $transaction: jest.fn().mockImplementation(async (cb: any) => {
    // Call the callback with a tx-like object
    return await cb({
      candidate: mockPrisma.candidate,
      candidateEducation: mockPrisma.candidateEducation,
      candidateExperience: mockPrisma.candidateExperience,
      candidateDocument: mockPrisma.candidateDocument,
    });
  }),
};

jest.mock('../index', () => ({ __esModule: true, default: mockPrisma }));

// Mock auth middleware to bypass authentication during these integration-style tests
jest.mock('../auth', () => ({ authMiddleware: (req: any, res: any, next: any) => next() }));

// Import router after mocking prisma
const candidatesRouter = require('../routes/candidates').default;

const app = express();
app.use(express.json());
app.use('/api/v1/candidates', candidatesRouter);

const base = '/api/v1/candidates';

describe('Candidates API (integration-mocked)', () => {
  jest.setTimeout(20000);

  it('POST /manual should create a candidate (happy path)', async () => {
    const email = `test.user.${Date.now()}@example.com`;
    const payload = {
      candidate: {
        first_name: 'Test',
        last_name: 'User',
        email,
        desired_salary: 30000,
        days_to_incorporate: 7,
      },
    };

    const res = await request(app).post(`${base}/manual`).send(payload).set('Accept', 'application/json');

    expect([200, 201]).toContain(res.status);
    expect(res.body).toHaveProperty('data');
  });

  it('POST /upload-file should accept a pdf and return extracted candidate or created record', async () => {
    const fixture = path.join(__dirname, 'fixtures', 'sample.pdf');
    const res = await request(app).post(`${base}/upload-file`).attach('file', fixture).set('Accept', 'application/json');

    expect([200, 201]).toContain(res.status);
    expect(res.body).toBeDefined();
  });
});
