import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Review } from '@/types';

const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Kopi Susu Senja',
    price: 18000,
    description: 'Perpaduan espresso, susu segar, dan gula aren pilihan.',
    image: 'https://images.unsplash.com/photo-1572498852335-1a2a5b9a46c3?q=80&w=1974&auto=format&fit=crop',
    reviews: [{ id: 'r1', user: 'Budi', comment: 'Kopinya mantap!', rating: 5, productId: '1', productName: 'Kopi Susu Senja' }],
    stock: 50,
    category: 'Signature',
  },
  {
    id: '2',
    name: 'Americano',
    price: 15000,
    description: 'Espresso shot yang disajikan dengan air panas.',
    image: 'https://images.unsplash.com/photo-1580933215535-a3c3558a3f80?q=80&w=2592&auto=format&fit=crop',
    reviews: [],
    stock: 100,
    category: 'Manual Brew',
  },
  {
    id: '3',
    name: 'Caramel Macchiato',
    price: 22000,
    description: 'Susu steamed dengan sirup vanila, espresso, dan saus karamel.',
    image: 'https://images.unsplash.com/photo-1572442388828-79a7438b8b8b?q=80&w=2592&auto=format&fit=crop',
    reviews: [{ id: 'r2', user: 'Siti', comment: 'Manisnya pas, suka banget.', rating: 5, productId: '3', productName: 'Caramel Macchiato' }],
    stock: 3,
    category: 'Signature',
  },
];

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'reviews'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addReview: (productId: string, review: Omit<Review, 'id' | 'productId' | 'productName'>) => void;
  updateReview: (productId: string, updatedReview: Review) => void;
  deleteReview: (reviewId: string) => void;
}

const ProductContext = createContext<ProductContextType | null>(null);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
      setProducts(JSON.parse(storedProducts));
    } else {
      setProducts(initialProducts);
      localStorage.setItem('products', JSON.stringify(initialProducts));
    }
  }, []);

  const updateLocalStorage = (updatedProducts: Product[]) => {
    localStorage.setItem('products', JSON.stringify(updatedProducts));
    setProducts(updatedProducts);
  };

  const addProduct = (product: Omit<Product, 'id' | 'reviews'>) => {
    const newProduct = { ...product, id: Date.now().toString(), reviews: [] };
    const updated = [...products, newProduct];
    updateLocalStorage(updated);
  };

  const updateProduct = (updatedProduct: Product) => {
    const updated = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
    updateLocalStorage(updated);
  };

  const deleteProduct = (productId: string) => {
    const updated = products.filter(p => p.id !== productId);
    updateLocalStorage(updated);
  };

  const addReview = (productId: string, review: Omit<Review, 'id' | 'productId' | 'productName'>) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const newReview = { ...review, id: Date.now().toString(), productId, productName: product.name };
    const updated = products.map(p => p.id === productId ? { ...p, reviews: [...p.reviews, newReview] } : p);
    updateLocalStorage(updated);
  };

  const updateReview = (productId: string, updatedReview: Review) => {
    const updated = products.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          reviews: p.reviews.map(r => r.id === updatedReview.id ? updatedReview : r),
        };
      }
      return p;
    });
    updateLocalStorage(updated);
  };

  const deleteReview = (reviewId: string) => {
    const updated = products.map(p => ({
      ...p,
      reviews: p.reviews.filter(r => r.id !== reviewId),
    }));
    updateLocalStorage(updated);
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, addReview, updateReview, deleteReview }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};