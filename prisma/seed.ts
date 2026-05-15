import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const url = process.env.DATABASE_URL ?? 'file:./dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding...');

  const hashedPassword = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { username: 'owner' },
    update: {},
    create: {
      id: 'user-001',
      username: 'owner',
      password: hashedPassword,
      role: 'OWNER',
    },
  });

  await prisma.user.upsert({
    where: { username: 'manager' },
    update: {},
    create: {
      id: 'user-002',
      username: 'manager',
      password: hashedPassword,
      role: 'MANAGER',
    },
  });

  await prisma.user.upsert({
    where: { username: 'kepala-shift' },
    update: {},
    create: {
      id: 'user-003',
      username: 'kepala-shift',
      password: hashedPassword,
      role: 'KEPALA_SHIFT',
    },
  });

  await prisma.user.upsert({
    where: { username: 'kasir' },
    update: {},
    create: {
      id: 'user-004',
      username: 'kasir',
      password: hashedPassword,
      role: 'KASIR',
    },
  });

  await prisma.user.upsert({
    where: { username: 'kurir' },
    update: {},
    create: {
      id: 'user-005',
      username: 'kurir',
      password: hashedPassword,
      role: 'KURIR',
    },
  });

  console.log('Created users');

  const services = [
    { id: 'service-001', name: 'Cuci Kering', unit: 'kg', price: 5000 },
    { id: 'service-002', name: 'Cuci Setrika', unit: 'kg', price: 7000 },
    { id: 'service-003', name: 'Setrika Saja', unit: 'kg', price: 4000 },
    { id: 'service-004', name: 'Dry Clean', unit: 'item', price: 25000 },
    { id: 'service-005', name: 'Cuci Sepatu', unit: 'item', price: 15000 },
    { id: 'service-006', name: 'Cuci Karpet', unit: 'item', price: 30000 },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { name: service.name },
      update: {},
      create: service,
    });
  }

  console.log('Created services');
  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
