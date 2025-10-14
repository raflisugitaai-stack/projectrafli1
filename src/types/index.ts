export const PRODUCT_CATEGORIES = ["Signature", "Manual Brew", "Non-Coffee", "Dingin", "Panas"] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];

export interface Review {
  id: string;
  user: string;
  comment: string;
  productId: string;
  productName: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  ratings: number[];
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