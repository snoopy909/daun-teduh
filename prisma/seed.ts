import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { INITIAL_PRODUCTS } from '../src/lib/initial-products';

const prisma = new PrismaClient();

async function main() {
  console.log('🌿 Memulai seed database Daun Teduh...');

  for (const product of INITIAL_PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        latinName: product.latinName,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        category: product.category,
        lightLevel: product.lightLevel,
        watering: product.watering,
        humidity: product.humidity,
        soilMix: product.soilMix,
        difficulty: product.difficulty,
        petFriendly: product.petFriendly,
        featured: product.featured,
        potSize: product.potSize,
      },
      create: {
        name: product.name,
        slug: product.slug,
        latinName: product.latinName,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        category: product.category,
        lightLevel: product.lightLevel,
        watering: product.watering,
        humidity: product.humidity,
        soilMix: product.soilMix,
        difficulty: product.difficulty,
        petFriendly: product.petFriendly,
        featured: product.featured,
        potSize: product.potSize,
      },
    });
  }

  console.log(`✅ ${INITIAL_PRODUCTS.length} tanaman hias berhasil di-seed.`);

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@daunteduh.id').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Kurator Daun Teduh',
      passwordHash,
    },
    create: {
      email: adminEmail,
      name: 'Kurator Daun Teduh',
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log(`✅ Admin user (${adminEmail}) berhasil disiapkan.`);

  const orderCount = await prisma.order.count();
  if (orderCount === 0) {
    const monstera = await prisma.product.findUnique({
      where: { slug: 'monstera-deliciosa' },
    });
    const lidahMertua = await prisma.product.findUnique({
      where: { slug: 'lidah-mertua-laurentii' },
    });

    if (monstera && lidahMertua) {
      await prisma.order.create({
        data: {
          orderCode: 'DT-261222-1042',
          customerName: 'Nadia Pramesti',
          whatsapp: '081288901234',
          address: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
          notes: 'Tolong pilihkan daun yang sudah belah cantik ya kak.',
          totalAmount: monstera.price + lidahMertua.price,
          status: 'DIPROSES',
          items: {
            create: [
              {
                productId: monstera.id,
                productName: monstera.name,
                price: monstera.price,
                quantity: 1,
              },
              {
                productId: lidahMertua.id,
                productName: lidahMertua.name,
                price: lidahMertua.price,
                quantity: 1,
              },
            ],
          },
        },
      });
      console.log('✅ Sample pesanan awal berhasil dibuat.');
    }
  }

  console.log('🌱 Seed Daun Teduh selesai!');
}

main()
  .catch((error) => {
    console.error('❌ Gagal menjalankan seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
