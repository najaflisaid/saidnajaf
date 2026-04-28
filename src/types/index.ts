export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  balance: number;
  createdAt: Date;
  phone?: string;
  avatar?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  createdAt: Date;
  gameCount?: number;
}

export interface Game {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  categoryId: string;
  category?: Category;
  featured: boolean;
  available: boolean;
  accountDetails?: string;
  requirements?: string;
  createdAt: Date;
  stock?: number;
  requiresId?: boolean;
}

export interface CartItem {
  id: string;
  game: Game;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: {
    gameId: string;
    gameName: string;
    price: number;
    quantity: number;
    accountDetails?: string;
    customerId?: string;
  }[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  createdAt: Date;
  completedAt?: Date;
  adminNotes?: string;
}

export interface BalanceRequest {
  id: string;
  userId: string;
  userEmail: string;
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: Date;
  processedAt?: Date;
  adminNotes?: string;
}