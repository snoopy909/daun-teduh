export type LightLevel = 'Low' | 'Medium' | 'Bright';
export type DifficultyLevel = 'Mudah' | 'Sedang' | 'Menengah';
export type PlantCategory = 'Indoor' | 'Outdoor';
export type OrderStatusType = 'PENDING' | 'DIPROSES' | 'DIKIRIM' | 'SELESAI';

export type FilterCategory =
  | 'Semua'
  | 'Indoor'
  | 'Outdoor'
  | 'Minim Cahaya'
  | 'Ramah Hewan'
  | 'Pemula';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  latinName: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: PlantCategory | string;
  lightLevel: LightLevel | string;
  watering: string;
  humidity: string;
  soilMix: string;
  difficulty: DifficultyLevel | string;
  petFriendly: boolean;
  featured: boolean;
  potSize: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string | null;
  productName: string;
  price: number;
  quantity: number;
}

export interface OrderDTO {
  id: string;
  orderCode: string;
  customerName: string;
  whatsapp: string;
  address: string;
  notes: string | null;
  totalAmount: number;
  status: OrderStatusType;
  items: OrderItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: ProductDTO;
  quantity: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  usedFallback?: boolean;
}
