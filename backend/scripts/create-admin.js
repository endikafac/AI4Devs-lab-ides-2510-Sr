require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASS || 'password123';

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASS must be set');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({ where: { email }, data: { passwordHash: hash, role: 'admin' } });
    console.log(`Updated password for existing user ${email}`);
  } else {
    await prisma.user.create({ data: { email, passwordHash: hash, role: 'admin' } });
    console.log(`Created admin user ${email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
