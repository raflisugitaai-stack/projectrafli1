import React, { createContext, useContext, useState, useEffect } from 'react';
import { SavedOrder, OrderStatus, CartItem, CustomerDetails } from '@/types';
import { showSuccess } from '@/utils/toast';

interface OrderContextType {
  orders: SavedOrder[];
  addOrder: (orderData: { items: CartItem[], total: number, customer: CustomerDetails }) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const OrderContext = createContext<OrderContextType | null>(null);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<SavedOrder[]>([]);

  useEffect(() => {
    const storedOrders = localStorage.getItem('order_history');
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    }
  }, []);

  const updateLocalStorage = (updatedOrders: SavedOrder[]) => {
    localStorage.setItem('order_history', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  const addOrder = (orderData: { items: CartItem[], total: number, customer: CustomerDetails }) => {
    const newOrder: SavedOrder = {
      ...orderData,
      id: `KS-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Baru',
    };
    const updatedOrders = [newOrder, ...orders];
    updateLocalStorage(updatedOrders);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status } : order
    );
    updateLocalStorage(updatedOrders);
    showSuccess(`Status pesanan #${orderId.split('-')[1]} diperbarui.`);
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};