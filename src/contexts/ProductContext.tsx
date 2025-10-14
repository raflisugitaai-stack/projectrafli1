import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Review, PRODUCT_CATEGORIES } from '@/types';

const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Kopi Susu Senja',
    price: 18000,
    description: 'Perpaduan espresso, susu segar, dan gula aren pilihan.',
    image: 'https://images.unsplash.com/photo-1557772654-f0f2209315f1?q=80&w=2592&auto=format&fit=crop',
    ratings: [5, 4, 5],
    reviews: [{ id: 'r1', user: 'Budi', comment: 'Kopinya mantap!', productId: '1', productName: 'Kopi Susu Senja' }],
    stock: 50,
    category: 'Signature',
  },
  {
    id: '2',
    name: 'Americano',
    price: 15000,
    description: 'Espresso shot yang disajikan dengan air panas.',
    image: 'https://images.unsplash.com/photo-1580933215535-a3c3558a3f80?q=80&w=2592&auto=format&fit=crop',
    ratings: [4, 4],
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
    ratings: [5, 5, 5, 4],
    reviews: [{ id: 'r2', user: 'Siti', comment: 'Manisnya pas, suka banget.', productId: '3', productName: 'Caramel Macchiato' }],
    stock: 3,
    category: 'Signature',
  },
];

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'ratings' | 'reviews'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addRating: (productId: string, rating: number) => void;
  addReview: (productId: string, review: Omit<Review, 'id' | 'productId' | 'productName'>) => void;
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
  };

  const addProduct = (product: Omit<Product, 'id' | 'ratings' | 'reviews'>) => {
    setProducts(prev => {
      const newProduct = { ...product, id: Date.now().toString(), ratings: [], reviews: [] };
      const updated = [...prev, newProduct];
      updateLocalStorage(updated);
      return updated;
    });
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prev => {
      const updated = prev.map(p => p.id === updatedProduct.id ? updatedProduct : p);
      updateLocalStorage(updated);
      return updated;
    });
  };

  const deleteProduct = (productId: string) => {
    setProducts(prev => {
      const updated = prev.filter(p => p.id !== productId);
      updateLocalStorage(updated);
      return updated;
    });
  };

  const addRating = (productId: string, rating: number) => {
    setProducts(prev => {
      const updated = prev.map(p => p.id === productId ? { ...p, ratings: [...p.ratings, rating] } : p);
      updateLocalStorage(updated);
      return updated;
    });
  };

  const addReview = (productId: string, review: Omit<Review, 'id' | 'productId' | 'productName'>) => {
    setProducts(prev => {
      const product = prev.find(p => p.id === productId);
      if (!product) return prev;
      const newReview = { ...review, id: Date.now().toString(), productId, productName: product.name };
      const updated = prev.map(p => p.id === productId ? { ...p, reviews: [...p.reviews, newReview] } : p);
      updateLocalStorage(updated);
      return updated;
    });
  };

  const deleteReview = (reviewId: string) => {
    setProducts(prev => {
      const updated = prev.map(p => ({
        ...p,
        reviews: p.reviews.filter(r => r.id !== reviewId),
      }));
      updateLocalStorage(updated);
      return updated;
    });
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, addRating, addReview, deleteReview }}>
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