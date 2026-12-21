import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CartToast.css";

export default function CartToast() {
  const { notification, totalItems } = useCart();

  if (!notification) return null;

  return (
    <div
      key={notification.id}
      className="cart-toast"
      role="status"
      aria-live="polite"
    >
      <span className="cart-toast__icon" aria-hidden="true">
        ✓
      </span>
      <div className="cart-toast__text">
        <strong>{notification.name}</strong>
        <span>добавлен в корзину</span>
      </div>
      <Link to="/cart" className="cart-toast__link">
        Корзина ({totalItems})
      </Link>
    </div>
  );
}
