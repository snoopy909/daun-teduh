import { z } from 'zod';

export const productCreateSchema = z.object({
  name: z.string().trim().min(2, 'Nama tanaman minimal 2 karakter').max(120),
  latinName: z.string().trim().min(2, 'Nama latin minimal 2 karakter').max(140),
  description: z.string().trim().min(10, 'Deskripsi minimal 10 karakter').max(1200),
  price: z.coerce.number().int().min(5000, 'Harga minimal Rp 5.000').max(50000000),
  stock: z.coerce.number().int().min(0, 'Stok tidak boleh negatif').max(10000),
  imageUrl: z
    .string()
    .trim()
    .url('URL gambar harus valid (contoh: https://images.unsplash.com/...)'),
  category: z.enum(['Indoor', 'Outdoor']).default('Indoor'),
  lightLevel: z.enum(['Low', 'Medium', 'Bright']).default('Medium'),
  watering: z.string().trim().min(2, 'Frekuensi siram wajib diisi').max(120),
  humidity: z.string().trim().min(2, 'Kelembapan wajib diisi').max(120),
  soilMix: z.string().trim().min(2, 'Media tanam wajib diisi').max(200),
  difficulty: z.enum(['Mudah', 'Sedang', 'Menengah']).default('Mudah'),
  petFriendly: z.boolean().default(false),
  featured: z.boolean().default(false),
  potSize: z.string().trim().min(2).max(80).default('Pot Terakota 15 cm'),
});

export const productUpdateSchema = productCreateSchema.partial();

export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(100),
});

export const orderCreateSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(100),
  whatsapp: z
    .string()
    .trim()
    .min(9, 'Nomor WhatsApp tidak valid')
    .max(25)
    .regex(/^[0-9+\-\s()]+$/, 'Nomor WhatsApp hanya boleh berisi angka'),
  address: z.string().trim().min(10, 'Alamat pengiriman minimal 10 karakter').max(500),
  notes: z.string().trim().max(300).optional().nullable(),
  items: z.array(orderItemInputSchema).min(1, 'Keranjang belanja tidak boleh kosong'),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'DIPROSES', 'DIKIRIM', 'SELESAI']),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(4, 'Password minimal 4 karakter'),
});

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Pesan tidak boleh kosong').max(1000),
  sessionId: z.string().trim().min(1).max(120).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(12)
    .optional()
    .default([]),
});
