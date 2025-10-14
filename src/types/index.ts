export interface Review {
  id: string;
  user: string;
  comment: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  ratings: number[];
  reviews: Review[];
}

export interface User {
  username: string;
  role: 'pembeli' | 'admin';
}

export interface CartItem extends Product {
  quantity: number;
}