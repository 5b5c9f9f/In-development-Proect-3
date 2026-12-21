import { Link, useNavigate } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import StateMessage from "../components/StateMessage";
import { useCart } from "../context/CartContext";
import { formatPrice, pluralize } from "../utils/format";
import "./CartPage.css";

const DELIVERY_THRESHOLD = 5000;
const DELIVERY_PRICE = 390;

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const delivery =
    items.length === 0 || subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_PRICE;
  const total = subtotal + delivery;
  const freeDeliveryLeft = Math.max(0, DELIVERY_THRESHOLD - subtotal);

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <StateMessage
          icon="cart"
          eyebrow="JUST CLOTHES"
          title="Корзина пуста"
          text="Добавьте товары из каталога — они сохранятся здесь, даже если вы закроете страницу."
          action={{ label: "Перейти в каталог", to: "/Shop" }}
          secondaryAction={{ label: "На главную", to: "/" }}
        />
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <div>
          <span className="section-eyebrow">JUST CLOTHES</span>
          <h1>Корзина</h1>
        </div>
        <span className="cart-header__count">
          {totalItems} {pluralize(totalItems, ["товар", "товара", "товаров"])}
        </span>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.lineId || item.id}>
              <Link
                to={`/product/${item.productId ?? item.id}`}
                className="cart-item__image"
              >
                <ProductImage src={item.image} alt={item.name} />
              </Link>

              <div className="cart-item__info">
                <Link
                  to={`/product/${item.productId ?? item.id}`}
                  className="cart-item__name"
                >
                  {item.name}
                </Link>
                {item.variationLabel && (
                  <span className="cart-item__variation">
                    {item.variationLabel}
                  </span>
                )}
                {item.category && (
                  <span className="cart-item__category">{item.category}</span>
                )}
                {item.sku && (
                  <span className="cart-item__sku">Артикул: {item.sku}</span>
                )}
                <button
                  type="button"
                  className="cart-item__remove"
                  onClick={() => removeItem(item.lineId || item.id)}
                >
                  Удалить
                </button>
              </div>

              <div className="cart-item__controls">
                <div className="quantity-control quantity-control--small">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.lineId || item.id, item.quantity - 1)
                    }
                    aria-label={`Уменьшить количество ${item.name}`}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.lineId || item.id, item.quantity + 1)
                    }
                    aria-label={`Увеличить количество ${item.name}`}
                    disabled={
                      item.manageStock &&
                      item.stockQuantity !== null &&
                      item.quantity >= item.stockQuantity
                    }
                  >
                    +
                  </button>
                </div>

                <div className="cart-item__price">
                  {item.regularPrice && item.regularPrice > item.price && (
                    <span className="cart-item__old">
                      {formatPrice(item.regularPrice * item.quantity)}
                    </span>
                  )}
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}

          <div className="cart-items__footer">
            <Link to="/Shop" className="btn btn--ghost">
              Продолжить покупки
            </Link>
            <button
              type="button"
              className="cart-clear"
              onClick={clearCart}
            >
              Очистить корзину
            </button>
          </div>
        </div>

        <aside className="cart-summary">
          <h2>Итого</h2>

          <div className="cart-summary__row">
            <span>Товары ({totalItems})</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="cart-summary__row">
            <span>Доставка</span>
            <span>{delivery === 0 ? "Бесплатно" : formatPrice(delivery)}</span>
          </div>

          {freeDeliveryLeft > 0 && (
            <div className="cart-summary__hint">
              До бесплатной доставки осталось{" "}
              <strong>{formatPrice(freeDeliveryLeft)}</strong>
            </div>
          )}

          <div className="cart-summary__total">
            <span>К оплате</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            type="button"
            className="btn btn--primary cart-checkout"
            onClick={() => navigate("/checkout")}
          >
            Оформить заказ
          </button>

          <p className="cart-summary__note">
            Безопасная оплата. Доставка по России 1–3 дня.
          </p>
        </aside>
      </div>
    </div>
  );
}
