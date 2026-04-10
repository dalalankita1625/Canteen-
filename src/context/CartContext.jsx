import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  apiGetCart,
  apiAddToCart,
  apiUpdateCartItem,
  apiRemoveFromCart,
  apiClearCart,
} from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, initializing } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user || user.role !== 'student') {
      setCart([]);
      return;
    }
    setLoading(true);
    try {
      const items = await apiGetCart();
      setCart(items);
    } catch {
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (initializing) return;
    refreshCart();
  }, [initializing, user, refreshCart]);

  const addToCart = async (item) => {
    const foodId = item._id || item.id;
    if (!foodId) return;
    setLoading(true);
    try {
      await apiAddToCart(foodId, 1);
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId) => {
    setLoading(true);
    try {
      await apiRemoveFromCart(itemId);
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) {
      await removeFromCart(itemId);
      return;
    }
    setLoading(true);
    try {
      await apiUpdateCartItem(itemId, quantity);
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      await apiClearCart();
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  const getTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotal,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
