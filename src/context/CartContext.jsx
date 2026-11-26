import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "justclothes_cart_v1";
const MAX_QUANTITY = 99;

function loadCart() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && item.id !== undefined && item.id !== null)
      .map((item) => ({
        ...item,
        quantity: Math.min(
          MAX_QUANTITY,
          Math.max(1, Number(item.quantity) || 1),
        ),
      }));
  } catch {
    return [];
  }
}

function saveCart(items) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage может быть недоступен (приватный режим, ограничения браузера).
  }
}

function toCartItem(product, quantity) {
  return {
    id: product.id,
    name: product.name,
    price: Number(product.price) || 0,
    regularPrice: Number(product.regularPrice) || null,
    image: product.image || "",
    sku: product.sku || "",
    category: product.categoryNames?.[0] || product.categories?.[0]?.name || "",
    stockStatus: product.stockStatus || "instock",
    quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)),
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  useEffect(() => {
    if (!notification) return undefined;

    const timer = window.setTimeout(() => setNotification(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const addItem = useCallback((product, quantity = 1) => {
    if (!product || product.id === undefined || product.id === null) {
      return false;
    }

    if (product.inStock === false || product.stockStatus === "outofstock") {
      return false;
    }

    const amount = Math.max(1, Number(quantity) || 1);

    setItems((previous) => {
      const existing = previous.find((item) => item.id === product.id);

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(MAX_QUANTITY, item.quantity + amount),
              }
            : item,
        );
      }

      return [...previous, toCartItem(product, amount)];
    });

    setNotification({
      id: Date.now(),
      name: product.name,
    });

    return true;
  }, []);

  const removeItem = useCallback((id) => {
    setItems((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    const nextQuantity = Math.min(
      MAX_QUANTITY,
      Math.max(0, Number(quantity) || 0),
    );

    if (nextQuantity === 0) {
      setItems((previous) => previous.filter((item) => item.id !== id));
      return;
    }

    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quantity: nextQuantity } : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      notification,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      notification,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart должен использоваться внутри CartProvider");
  }

  return context;
}
