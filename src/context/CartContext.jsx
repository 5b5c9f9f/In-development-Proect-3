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
        productId: item.productId ?? item.id,
        lineId:
          item.lineId ??
          `${item.productId ?? item.id}:${item.variationId ?? "simple"}`,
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

function toCartItem(product, quantity, variation) {
  const manageStock = Boolean(variation?.manageStock);
  const stockQuantity = variation?.stockQuantity ?? null;
  const maxQuantity =
    manageStock && stockQuantity !== null
      ? Math.max(0, stockQuantity)
      : MAX_QUANTITY;

  return {
    id: product.id,
    productId: product.id,
    variationId: variation?.id ?? null,
    lineId: `${product.id}:${variation?.id ?? "simple"}`,
    name: product.name,
    price: Number(variation?.price ?? product.price) || 0,
    regularPrice:
      Number(variation?.regularPrice ?? product.regularPrice) || null,
    image: product.image || "",
    sku: variation?.sku || product.sku || "",
    category: product.categoryNames?.[0] || product.categories?.[0]?.name || "",
    size: variation?.size || "",
    variationLabel: variation?.size ? `Размер: ${variation.size}` : "",
    stockStatus: variation?.stockStatus || product.stockStatus || "instock",
    manageStock,
    stockQuantity,
    maxQuantity,
    quantity: Math.min(maxQuantity, Math.max(1, quantity)),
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

  const addItem = useCallback((product, quantity = 1, variation = null) => {
    if (!product || product.id === undefined || product.id === null) {
      return false;
    }

    if (product.variations?.length > 0 && !variation) {
      return false;
    }

    const selectedStockStatus = variation?.stockStatus || product.stockStatus;
    const selectedInStock = variation ? variation.inStock : product.inStock;
    if (
      selectedInStock === false ||
      selectedStockStatus === "outofstock"
    ) {
      return false;
    }

    const amount = Math.max(1, Number(quantity) || 1);
    const lineId = `${product.id}:${variation?.id ?? "simple"}`;
    const maxQuantity =
      variation?.manageStock && variation.stockQuantity !== null
        ? Math.max(0, variation.stockQuantity)
        : MAX_QUANTITY;
    if (maxQuantity < 1) return false;

    setItems((previous) => {
      const existing = previous.find(
        (item) =>
          item.lineId === lineId ||
          (!item.lineId && item.id === product.id && !variation),
      );

      if (existing) {
        return previous.map((item) =>
          item.lineId === lineId ||
          (!item.lineId && item.id === product.id && !variation)
            ? {
                ...item,
                quantity: Math.min(
                  maxQuantity,
                  item.quantity + amount,
                ),
              }
            : item,
        );
      }

      return [
        ...previous,
        toCartItem(product, Math.min(maxQuantity, amount), variation),
      ];
    });

    setNotification({
      id: Date.now(),
      name: variation?.size
        ? `${product.name} (${variation.size})`
        : product.name,
    });

    return true;
  }, []);

  const removeItem = useCallback((lineId) => {
    setItems((previous) =>
      previous.filter(
        (item) =>
          item.lineId !== lineId &&
          !(item.lineId === undefined && item.id === lineId),
      ),
    );
  }, []);

  const updateQuantity = useCallback((lineId, quantity) => {
    setItems((previous) =>
      previous.flatMap((item) => {
        const matches =
          item.lineId === lineId ||
          (item.lineId === undefined && item.id === lineId);
        if (!matches) return [item];

        const requested = Math.max(0, Number(quantity) || 0);
        if (requested === 0) return [];
        const maxQuantity =
          item.manageStock && item.stockQuantity !== null
            ? Math.max(0, item.stockQuantity)
            : MAX_QUANTITY;
        if (maxQuantity === 0) return [];
        return [{ ...item, quantity: Math.min(maxQuantity, requested) }];
      }),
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
