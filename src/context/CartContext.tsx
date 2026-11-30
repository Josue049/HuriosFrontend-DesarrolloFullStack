// src/context/CartContext.tsx
import React, { createContext, useContext, useReducer, type ReactNode, useEffect, useRef, useCallback } from 'react';
import { type Product } from '../components/product/ShopCard';
import { getToken } from '../utils/token';
import { fetchCartApi, mergeCartApi, updateCartApi, clearCartApi } from '../api/cart';

export interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  totalPrice: number;
}

type CartAction =
  | { type: 'ADD_TO_CART'; payload: Product }
  | { type: 'REMOVE_FROM_CART'; payload: number }
  | { type: 'UPDATE_QUANTITY'; payload: { id: number; quantity: number } }
  | { type: 'SET_CART'; payload: CartItem[] }
  | { type: 'TOGGLE_CART' }
  | { type: 'CLEAR_CART' };

interface CartContextType extends CartState {
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  toggleCart: () => void;
  clearCart: () => void;
  replaceItems: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const calculateTotals = (items: CartItem[]) => ({
  totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  totalPrice: items.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0),
});

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      
      let newItems: CartItem[];
      if (existingItem) {
        const newQuantity = existingItem.quantity + 1;
        const stock = action.payload.stock;
        if (stock !== undefined && newQuantity > stock) {
          return state;
        }
        newItems = state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload, quantity: newQuantity }
            : item
        );
      } else {
        const stock = action.payload.stock;
        if (stock !== undefined && stock <= 0) {
          return state;
        }
        newItems = [...state.items, { ...action.payload, quantity: 1 }];
      }

      const { totalItems, totalPrice } = calculateTotals(newItems);

      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }

    case 'REMOVE_FROM_CART': {
      const newItems = state.items.filter(item => item.id !== action.payload);
      const { totalItems, totalPrice } = calculateTotals(newItems);

      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item => {
        if (item.id === action.payload.id) {
          let newQuantity = Math.max(0, action.payload.quantity);
          if (item.stock !== undefined) {
            newQuantity = Math.min(newQuantity, item.stock);
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(item => item.quantity > 0);

      const { totalItems, totalPrice } = calculateTotals(newItems);

      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }

    case 'SET_CART': {
      const validItems = Array.isArray(action.payload) ? action.payload : [];
      const { totalItems, totalPrice } = calculateTotals(validItems);
      return {
        ...state,
        items: validItems,
        totalItems,
        totalPrice,
      };
    }

    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: !state.isOpen,
      };

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      };

    default:
      return state;
  }
};

const CART_STORAGE_KEY = 'huriosRally_cart';

const loadCartFromStorage = (): CartState => {
  try {
    const stored = sessionStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        isOpen: false, // nunca restaurar el sidebar abierto
      };
    }
  } catch (error) {
    console.error('Error loading cart from sessionStorage:', error);
  }
  return {
    items: [],
    isOpen: false,
    totalItems: 0,
    totalPrice: 0,
  };
};

const initialState: CartState = loadCartFromStorage();

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const isRemoteUpdateRef = useRef(false);
  const lastSyncedTokenRef = useRef<string | null>(null);
  // Cambia al vaciar el carrito, para descartar sincronizaciones que ya estaban en curso
  const generationRef = useRef(0);
  const itemsRef = useRef(state.items);

  useEffect(() => {
    itemsRef.current = state.items;
  }, [state.items]);

  // Sincronizar o fusionar con MongoDB cuando hay sesión activa en esta pestaña
  useEffect(() => {
    const syncInitialCartWithMongo = async () => {
      const token = getToken();
      if (!token || lastSyncedTokenRef.current === token) {
        return;
      }
      lastSyncedTokenRef.current = token;
      const generation = generationRef.current;

      const remoteItems = state.items.length > 0
        ? await mergeCartApi(state.items)
        : await fetchCartApi();

      if (generation !== generationRef.current) {
        // El carrito se vació mientras tanto: el servidor debe reflejar el estado actual
        if (getToken() === token) {
          void updateCartApi(itemsRef.current);
        }
        return;
      }

      if (remoteItems !== null) {
        isRemoteUpdateRef.current = true;
        dispatch({ type: 'SET_CART', payload: remoteItems });
      }
    };

    syncInitialCartWithMongo();

    const handleAuthChange = () => {
      const currentToken = getToken();
      if (currentToken && lastSyncedTokenRef.current !== currentToken) {
        syncInitialCartWithMongo();
      } else if (!currentToken && lastSyncedTokenRef.current !== null) {
        lastSyncedTokenRef.current = null;
        generationRef.current += 1;
        isRemoteUpdateRef.current = true;
        dispatch({ type: 'CLEAR_CART' });
      }
    };

    window.addEventListener('hurios-auth-change', handleAuthChange);
    return () => {
      window.removeEventListener('hurios-auth-change', handleAuthChange);
    };
  }, [state.items]);

  // Guardar en sessionStorage (por pestaña) y en MongoDB cada vez que cambian los items del carrito
  useEffect(() => {
    try {
      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving cart to sessionStorage:', error);
    }

    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }

    const token = getToken();
    if (token && lastSyncedTokenRef.current === token) {
      updateCartApi(state.items);
    }
    // Solo los cambios de productos se sincronizan; abrir el panel lateral no
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.items]);

  const addToCart = (product: Product) => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
  };

  const removeFromCart = (productId: number) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: productId, quantity } });
  };

  const toggleCart = () => {
    dispatch({ type: 'TOGGLE_CART' });
  };

  const clearCart = useCallback(() => {
    generationRef.current += 1;
    itemsRef.current = [];
    dispatch({ type: 'CLEAR_CART' });
    if (getToken()) {
      clearCartApi();
    }
  }, []);

  const replaceItems = useCallback((items: CartItem[]) => {
    dispatch({ type: 'SET_CART', payload: items });
  }, []);

  const value: CartContextType = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    toggleCart,
    clearCart,
    replaceItems,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
