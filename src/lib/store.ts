import crypto from 'crypto';
import type { Firestore } from '@google-cloud/firestore';
import type { OrderDTO, OrderStatusType, ProductDTO } from '@/types';
import { INITIAL_PRODUCTS } from '@/lib/initial-products';
import { getPrismaClient } from '@/lib/prisma';
import { getFirestoreClient, markFirestoreUnavailable } from '@/lib/firestore';
import { generateOrderCode, slugify } from '@/lib/format';

export type StorageMode = 'database' | 'firestore' | 'memory';

interface MemoryStore {
  products: ProductDTO[];
  orders: OrderDTO[];
  chatLogs: {
    id: string;
    sessionId: string;
    role: string;
    message: string;
    usedFallback: boolean;
    createdAt: string;
  }[];
}

const globalForStore = globalThis as unknown as {
  __daunTeduhMemoryStore?: MemoryStore;
  __daunTeduhFirestoreSeedPromise?: Promise<void>;
};

function createSampleOrders(): OrderDTO[] {
  return [
    {
      id: 'ord-sample-1',
      orderCode: 'DT-261222-1042',
      customerName: 'Nadia Pramesti',
      whatsapp: '081288901234',
      address: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
      notes: 'Tolong pilihkan daun yang sudah belah cantik ya kak.',
      totalAmount: 410000,
      status: 'DIPROSES',
      items: [
        {
          id: 'oi-sample-1',
          productId: 'prod-monstera-deliciosa',
          productName: 'Monstera Deliciosa',
          price: 285000,
          quantity: 1,
        },
        {
          id: 'oi-sample-2',
          productId: 'prod-lidah-mertua-laurentii',
          productName: 'Lidah Mertua Laurentii',
          price: 125000,
          quantity: 1,
        },
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    },
    {
      id: 'ord-sample-2',
      orderCode: 'DT-261222-1049',
      customerName: 'Raka Mahendra',
      whatsapp: '085611223344',
      address: 'Jl. Progo No. 12, Citarum, Bandung',
      notes: 'Rumah ada 2 kucing, senang banget ketemu Calathea ini!',
      totalAmount: 355000,
      status: 'PENDING',
      items: [
        {
          id: 'oi-sample-3',
          productId: 'prod-calathea-orbifolia',
          productName: 'Calathea Orbifolia',
          price: 210000,
          quantity: 1,
        },
        {
          id: 'oi-sample-4',
          productId: 'prod-palem-parlor',
          productName: 'Palem Parlor',
          price: 145000,
          quantity: 1,
        },
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
  ];
}

function createInitialMemoryStore(): MemoryStore {
  const now = new Date().toISOString();
  const products: ProductDTO[] = INITIAL_PRODUCTS.map((p) => ({
    ...p,
    createdAt: now,
    updatedAt: now,
  }));

  return { products, orders: createSampleOrders(), chatLogs: [] };
}

function getMemoryStore(): MemoryStore {
  if (!globalForStore.__daunTeduhMemoryStore) {
    globalForStore.__daunTeduhMemoryStore = createInitialMemoryStore();
  }
  return globalForStore.__daunTeduhMemoryStore;
}

async function ensureFirestoreSeeded(db: Firestore): Promise<void> {
  if (!globalForStore.__daunTeduhFirestoreSeedPromise) {
    globalForStore.__daunTeduhFirestoreSeedPromise = (async () => {
      const existingProducts = await db.collection('products').limit(1).get();
      if (!existingProducts.empty) {
        return;
      }

      const now = new Date().toISOString();
      const batch = db.batch();
      for (const product of INITIAL_PRODUCTS) {
        const docRef = db.collection('products').doc(product.id);
        batch.set(docRef, {
          ...product,
          createdAt: now,
          updatedAt: now,
        });
      }

      const existingOrders = await db.collection('orders').limit(1).get();
      if (existingOrders.empty) {
        for (const order of createSampleOrders()) {
          const orderRef = db.collection('orders').doc(order.id);
          batch.set(orderRef, order);
        }
      }

      await batch.commit();
    })().catch((err) => {
      globalForStore.__daunTeduhFirestoreSeedPromise = undefined;
      throw err;
    });
  }

  return globalForStore.__daunTeduhFirestoreSeedPromise;
}

export async function getStorageMode(): Promise<StorageMode> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return 'database';
    } catch {
      // fall through to Firestore
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await db.collection('products').limit(1).get();
      return 'firestore';
    } catch {
      markFirestoreUnavailable();
    }
  }

  return 'memory';
}

export async function listProducts(): Promise<ProductDTO[]> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.product.findMany({
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      });
      return rows.map((row) => ({
        ...row,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch (error) {
      console.warn('[Store] Prisma unavailable in listProducts:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const snapshot = await db.collection('products').get();
      const rows = snapshot.docs.map((doc) => doc.data() as ProductDTO);
      return rows.sort((a, b) => {
        const featDiff = Number(b.featured) - Number(a.featured);
        if (featDiff !== 0) return featDiff;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    } catch (error) {
      console.warn('[Store] Firestore unavailable in listProducts, using memory fallback:', error);
      markFirestoreUnavailable();
    }
  }

  return [...getMemoryStore().products].sort(
    (a, b) => Number(b.featured) - Number(a.featured)
  );
}

export async function findProductById(id: string): Promise<ProductDTO | null> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const row = await prisma.product.findUnique({ where: { id } });
      if (!row) return null;
      return {
        ...row,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      };
    } catch (error) {
      console.warn('[Store] Prisma unavailable in findProductById:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const doc = await db.collection('products').doc(id).get();
      if (!doc.exists) return null;
      return doc.data() as ProductDTO;
    } catch (error) {
      console.warn('[Store] Firestore unavailable in findProductById:', error);
      markFirestoreUnavailable();
    }
  }

  return getMemoryStore().products.find((p) => p.id === id) ?? null;
}

export interface CreateProductInput {
  name: string;
  latinName: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
  lightLevel: string;
  watering: string;
  humidity: string;
  soilMix: string;
  difficulty: string;
  petFriendly: boolean;
  featured: boolean;
  potSize: string;
}

export async function createProductRecord(input: CreateProductInput): Promise<ProductDTO> {
  const baseSlug = slugify(input.name) || 'tanaman';
  const uniqueSuffix = crypto.randomBytes(2).toString('hex');
  const slug = `${baseSlug}-${uniqueSuffix}`;

  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const created = await prisma.product.create({
        data: {
          ...input,
          slug,
        },
      });
      return {
        ...created,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (error) {
      console.warn('[Store] Prisma unavailable in createProductRecord:', error);
    }
  }

  const now = new Date().toISOString();
  const product: ProductDTO = {
    id: `prod-${crypto.randomBytes(6).toString('hex')}`,
    slug,
    ...input,
    createdAt: now,
    updatedAt: now,
  };

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      await db.collection('products').doc(product.id).set(product);
      return product;
    } catch (error) {
      console.warn('[Store] Firestore unavailable in createProductRecord:', error);
      markFirestoreUnavailable();
    }
  }

  getMemoryStore().products.unshift(product);
  return product;
}

export async function updateProductRecord(
  id: string,
  input: Partial<CreateProductInput>
): Promise<ProductDTO | null> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const existing = await prisma.product.findUnique({ where: { id } });
      if (!existing) return null;

      const updated = await prisma.product.update({
        where: { id },
        data: input,
      });
      return {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    } catch (error) {
      console.warn('[Store] Prisma unavailable in updateProductRecord:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const docRef = db.collection('products').doc(id);
      const snap = await docRef.get();
      if (!snap.exists) return null;
      const updated: ProductDTO = {
        ...(snap.data() as ProductDTO),
        ...input,
        updatedAt: new Date().toISOString(),
      };
      await docRef.set(updated);
      return updated;
    } catch (error) {
      console.warn('[Store] Firestore unavailable in updateProductRecord:', error);
      markFirestoreUnavailable();
    }
  }

  const store = getMemoryStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  store.products[idx] = {
    ...store.products[idx],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return store.products[idx];
}

export async function deleteProductRecord(id: string): Promise<boolean> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const existing = await prisma.product.findUnique({ where: { id } });
      if (!existing) return false;
      await prisma.product.delete({ where: { id } });
      return true;
    } catch (error) {
      console.warn('[Store] Prisma unavailable in deleteProductRecord:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const docRef = db.collection('products').doc(id);
      const snap = await docRef.get();
      if (!snap.exists) return false;
      await docRef.delete();
      return true;
    } catch (error) {
      console.warn('[Store] Firestore unavailable in deleteProductRecord:', error);
      markFirestoreUnavailable();
    }
  }

  const store = getMemoryStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  store.products.splice(idx, 1);
  return true;
}

export async function listOrders(): Promise<OrderDTO[]> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        orderCode: row.orderCode,
        customerName: row.customerName,
        whatsapp: row.whatsapp,
        address: row.address,
        notes: row.notes,
        totalAmount: row.totalAmount,
        status: row.status as OrderStatusType,
        items: row.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        })),
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch (error) {
      console.warn('[Store] Prisma unavailable in listOrders:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const snapshot = await db.collection('orders').get();
      const rows = snapshot.docs.map((doc) => doc.data() as OrderDTO);
      return rows.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.warn('[Store] Firestore unavailable in listOrders:', error);
      markFirestoreUnavailable();
    }
  }

  return [...getMemoryStore().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export interface CreateOrderInput {
  customerName: string;
  whatsapp: string;
  address: string;
  notes?: string | null;
  items: { productId: string; quantity: number }[];
}

export async function createOrderRecord(input: CreateOrderInput): Promise<OrderDTO> {
  const orderCode = generateOrderCode();
  const prisma = getPrismaClient();

  if (prisma) {
    try {
      const productIds = input.items.map((i) => i.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      const productMap = new Map(products.map((p) => [p.id, p]));
      const resolvedItems = input.items.map((item) => {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
        }
        if (product.stock < item.quantity) {
          throw new Error(`Stok ${product.name} tidak mencukupi (tersisa ${product.stock}).`);
        }
        return {
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: item.quantity,
        };
      });

      const totalAmount = resolvedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      const created = await prisma.$transaction(async (tx) => {
        for (const item of resolvedItems) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }

        return tx.order.create({
          data: {
            orderCode,
            customerName: input.customerName,
            whatsapp: input.whatsapp,
            address: input.address,
            notes: input.notes ?? null,
            totalAmount,
            status: 'PENDING',
            items: {
              create: resolvedItems,
            },
          },
          include: { items: true },
        });
      });

      return {
        id: created.id,
        orderCode: created.orderCode,
        customerName: created.customerName,
        whatsapp: created.whatsapp,
        address: created.address,
        notes: created.notes,
        totalAmount: created.totalAmount,
        status: created.status as OrderStatusType,
        items: created.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        })),
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('tidak ditemukan') || error.message.includes('tidak mencukupi'))
      ) {
        throw error;
      }
      console.warn('[Store] Prisma unavailable in createOrderRecord:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const order = await db.runTransaction(async (tx) => {
        const now = new Date().toISOString();
        const productRefs = input.items.map((item) =>
          db.collection('products').doc(item.productId)
        );
        const productSnaps = await Promise.all(productRefs.map((ref) => tx.get(ref)));

        const resolved: { ref: FirebaseFirestore.DocumentReference; product: ProductDTO; quantity: number }[] = [];
        for (let i = 0; i < input.items.length; i++) {
          const snap = productSnaps[i];
          if (!snap.exists) {
            throw new Error(`Produk dengan ID ${input.items[i].productId} tidak ditemukan.`);
          }
          const product = snap.data() as ProductDTO;
          const qty = input.items[i].quantity;
          if (product.stock < qty) {
            throw new Error(`Stok ${product.name} tidak mencukupi (tersisa ${product.stock}).`);
          }
          resolved.push({ ref: productRefs[i], product, quantity: qty });
        }

        const orderItems = resolved.map(({ ref, product, quantity }) => {
          tx.update(ref, {
            stock: product.stock - quantity,
            updatedAt: now,
          });
          return {
            id: `oi-${crypto.randomBytes(4).toString('hex')}`,
            productId: product.id,
            productName: product.name,
            price: product.price,
            quantity,
          };
        });

        const totalAmount = orderItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );

        const orderId = `ord-${crypto.randomBytes(6).toString('hex')}`;
        const newOrder: OrderDTO = {
          id: orderId,
          orderCode,
          customerName: input.customerName,
          whatsapp: input.whatsapp,
          address: input.address,
          notes: input.notes ?? null,
          totalAmount,
          status: 'PENDING',
          items: orderItems,
          createdAt: now,
          updatedAt: now,
        };

        tx.set(db.collection('orders').doc(orderId), newOrder);
        return newOrder;
      });

      return order;
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('tidak ditemukan') || error.message.includes('tidak mencukupi'))
      ) {
        throw error;
      }
      console.warn('[Store] Firestore unavailable in createOrderRecord:', error);
      markFirestoreUnavailable();
    }
  }

  const store = getMemoryStore();
  const resolvedItems = input.items.map((item) => {
    const product = store.products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
    }
    if (product.stock < item.quantity) {
      throw new Error(`Stok ${product.name} tidak mencukupi (tersisa ${product.stock}).`);
    }
    return { product, quantity: item.quantity };
  });

  const now = new Date().toISOString();
  const orderItems = resolvedItems.map(({ product, quantity }) => {
    product.stock -= quantity;
    product.updatedAt = now;
    return {
      id: `oi-${crypto.randomBytes(4).toString('hex')}`,
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity,
    };
  });

  const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const order: OrderDTO = {
    id: `ord-${crypto.randomBytes(6).toString('hex')}`,
    orderCode,
    customerName: input.customerName,
    whatsapp: input.whatsapp,
    address: input.address,
    notes: input.notes ?? null,
    totalAmount,
    status: 'PENDING',
    items: orderItems,
    createdAt: now,
    updatedAt: now,
  };

  store.orders.unshift(order);
  return order;
}

export async function updateOrderStatusRecord(
  id: string,
  status: OrderStatusType
): Promise<OrderDTO | null> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const existing = await prisma.order.findUnique({ where: { id } });
      if (!existing) return null;

      const updated = await prisma.order.update({
        where: { id },
        data: { status },
        include: { items: true },
      });

      return {
        id: updated.id,
        orderCode: updated.orderCode,
        customerName: updated.customerName,
        whatsapp: updated.whatsapp,
        address: updated.address,
        notes: updated.notes,
        totalAmount: updated.totalAmount,
        status: updated.status as OrderStatusType,
        items: updated.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        })),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    } catch (error) {
      console.warn('[Store] Prisma unavailable in updateOrderStatusRecord:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      await ensureFirestoreSeeded(db);
      const docRef = db.collection('orders').doc(id);
      const snap = await docRef.get();
      if (!snap.exists) return null;
      const updated: OrderDTO = {
        ...(snap.data() as OrderDTO),
        status,
        updatedAt: new Date().toISOString(),
      };
      await docRef.set(updated);
      return updated;
    } catch (error) {
      console.warn('[Store] Firestore unavailable in updateOrderStatusRecord:', error);
      markFirestoreUnavailable();
    }
  }

  const store = getMemoryStore();
  const order = store.orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

export async function logChatExchange(params: {
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  usedFallback: boolean;
}): Promise<void> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.chatHistory.createMany({
        data: [
          {
            sessionId: params.sessionId,
            role: 'user',
            message: params.userMessage,
            usedFallback: false,
          },
          {
            sessionId: params.sessionId,
            role: 'assistant',
            message: params.assistantReply,
            usedFallback: params.usedFallback,
          },
        ],
      });
      return;
    } catch (error) {
      console.warn('[Store] Skipping Prisma chat log:', error);
    }
  }

  const db = getFirestoreClient();
  if (db) {
    try {
      const now = new Date().toISOString();
      const userId = `chat-${crypto.randomBytes(6).toString('hex')}`;
      const botId = `chat-${crypto.randomBytes(6).toString('hex')}`;
      const batch = db.batch();
      batch.set(db.collection('chatHistory').doc(userId), {
        id: userId,
        sessionId: params.sessionId,
        role: 'user',
        message: params.userMessage,
        usedFallback: false,
        createdAt: now,
      });
      batch.set(db.collection('chatHistory').doc(botId), {
        id: botId,
        sessionId: params.sessionId,
        role: 'assistant',
        message: params.assistantReply,
        usedFallback: params.usedFallback,
        createdAt: now,
      });
      await batch.commit();
      return;
    } catch (error) {
      console.warn('[Store] Skipping Firestore chat log:', error);
      markFirestoreUnavailable();
    }
  }

  const store = getMemoryStore();
  const now = new Date().toISOString();
  store.chatLogs.push(
    {
      id: `chat-${crypto.randomBytes(4).toString('hex')}`,
      sessionId: params.sessionId,
      role: 'user',
      message: params.userMessage,
      usedFallback: false,
      createdAt: now,
    },
    {
      id: `chat-${crypto.randomBytes(4).toString('hex')}`,
      sessionId: params.sessionId,
      role: 'assistant',
      message: params.assistantReply,
      usedFallback: params.usedFallback,
      createdAt: now,
    }
  );
  if (store.chatLogs.length > 200) {
    store.chatLogs.splice(0, store.chatLogs.length - 200);
  }
}
