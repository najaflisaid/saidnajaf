import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Game } from '../types';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (game: Game, quantity?: number) => void;
  removeFromCart: (gameId: string) => void;
  updateCartItem: (gameId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('gamestore-cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('gamestore-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (game: Game, quantity = 1) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.game.id === game.id);
      if (existingItem) {
        return prev.map(item =>
          item.game.id === game.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: game.id, game, quantity }];
    });
  };

  const removeFromCart = (gameId: string) => {
    setCartItems(prev => prev.filter(item => item.game.id !== gameId));
  };

  const updateCartItem = (gameId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(gameId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.game.id === gameId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.game.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const value: CartContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    getTotalPrice,
    getTotalItems,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};