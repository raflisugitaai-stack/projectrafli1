export const PRODUCT_CATEGORIES = ["Signature", "Manual Brew", "Non-Coffee", "Dingin", "Panas"] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];

export interface Review {
  id: string;
  user: string;
  comment: string;
  rating: number;
  productId: string;
  productName: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  reviews: Review[];
  stock: number;
  category: ProductCategory;
}

export interface User {
  username: string;
  role: 'pembeli' | 'admin';
}

export interface CartItem extends Product {
  quantity: number;
}

export type OrderStatus = 'Baru' | 'Diproses' | 'Selesai' | 'Dibatalkan';

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
}

export interface SavedOrder {
  id: string;
  createdAt: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  customer: CustomerDetails;
}

export interface Order {
  id: string;
  created_at: string;
  total: number;
  status: OrderStatus;
  // Relasi ini mungkin perlu di-populate di client-side
  pelanggan?: {
    nama: string;
    no_hp: string;
  };
  item_pesanan: {
    jumlah: number;
    katalog: {
      nama: string;
      harga: number;
    }
  }[];
}