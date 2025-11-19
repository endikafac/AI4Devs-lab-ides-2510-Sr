const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding lookups...');
  const degrees = ['B.Sc. Computer Science', 'M.Sc. Data Science', 'B.A. Economics'];
  const institutions = ['University A', 'Institute B', 'College C'];

  for (const d of degrees) {
    await prisma.lookupDegree.upsert({ where: { name: d }, update: {}, create: { name: d } });
  }
  for (const i of institutions) {
    await prisma.lookupInstitution.upsert({ where: { name: i }, update: {}, create: { name: i } });
  }

  console.log('Creating sample candidates...');
  const sample = await prisma.candidate.create({
    data: {
      first_name: 'Sample',
      last_name: 'Candidate',
      email: `sample+${Date.now()}@example.com`,
      current_company: 'Acme Corp',
      desired_salary: null,
      educations: {
        create: [
          { degree: 'B.Sc. Computer Science', institution: 'University A' }
        ]
      },
      experiences: {
        create: [
          { job_title: 'Software Engineer', company: 'Acme Corp' }
        ]
      },
      documents: {
        create: [
          { file_name: 'resume.pdf', file_type: 'PDF', file_path: '/uploads/resume.pdf' }
        ]
      }
    },
    include: { educations: true, experiences: true, documents: true }
  });

  console.log('Seeded candidate id', sample.candidate_id);
}

seed()
  .then(() => {
    console.log('Seeding completed');
    process.exit(0);
  })
  .catch((e) => {
    console.error('Seeding failed', e);
    process.exit(1);
  });
