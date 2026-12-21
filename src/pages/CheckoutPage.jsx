import { useState } from "react";
import { Link } from "react-router-dom";
import StateMessage from "../components/StateMessage";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import "./CheckoutPage.css";

const DELIVERY_THRESHOLD = 5000;
const DELIVERY_PRICE = 390;

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  comment: "",
  payment: "card",
};

function validateForm(form) {
  const errors = {};

  if (form.name.trim().length < 2) {
    errors.name = "Укажите имя и фамилию";
  }

  if (form.phone.replace(/\D/g, "").length < 10) {
    errors.phone = "Укажите телефон не менее чем из 10 цифр";
  }

  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Укажите корректный e-mail";
  }

  if (!form.city.trim()) {
    errors.city = "Укажите город";
  }

  if (!form.address.trim()) {
    errors.address = "Укажите адрес доставки";
  }

  return errors;
}

export default function CheckoutPage() {
  const { items, totalItems, subtotal, clearCart } = useCart();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  const delivery =
    items.length === 0 || subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_PRICE;
  const total = subtotal + delivery;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));

    if (errors[name]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 700);
    });

    const number = `JC-${new Date().getFullYear()}-${String(Date.now()).slice(
      -5,
    )}`;

    setOrder({
      number,
      total,
      email: form.email.trim(),
      items: [...items],
    });

    clearCart();
    setSubmitting(false);
  };

  if (order) {
    return (
      <div className="checkout-page">
        <StateMessage
          icon="check"
          eyebrow="Заказ оформлен"
          title="Спасибо за заказ!"
          text={`Номер заказа ${order.number}. Мы отправили подтверждение на ${order.email}. Сумма заказа — ${formatPrice(
            order.total,
          )}. Менеджер свяжется с вами для подтверждения деталей.`}
          action={{ label: "Вернуться в каталог", to: "/Shop" }}
          secondaryAction={{ label: "На главную", to: "/" }}
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <StateMessage
          icon="cart"
          eyebrow="Оформление заказа"
          title="Корзина пуста"
          text="Добавьте товары в корзину, чтобы перейти к оформлению заказа."
          action={{ label: "Перейти в каталог", to: "/Shop" }}
          secondaryAction={{ label: "На главную", to: "/" }}
        />
      </div>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <div>
          <span className="section-eyebrow">JUST CLOTHES</span>
          <h1>Оформление заказа</h1>
        </div>
        <Link to="/cart" className="checkout-back">
          ← Вернуться в корзину
        </Link>
      </div>

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-form">
          {hasErrors && (
            <div className="checkout-error" role="alert">
              Проверьте выделенные поля и попробуйте ещё раз.
            </div>
          )}

          <fieldset className="checkout-section">
            <legend>Контактные данные</legend>

            <div className={`form-field ${errors.name ? "has-error" : ""}`}>
              <label htmlFor="checkout-name">Имя и фамилия *</label>
              <input
                id="checkout-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Иван Иванов"
                autoComplete="name"
              />
              {errors.name && (
                <span className="form-field__error">{errors.name}</span>
              )}
            </div>

            <div className="form-row">
              <div
                className={`form-field ${errors.phone ? "has-error" : ""}`}
              >
                <label htmlFor="checkout-phone">Телефон *</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+7 (999) 123-45-67"
                  autoComplete="tel"
                />
                {errors.phone && (
                  <span className="form-field__error">{errors.phone}</span>
                )}
              </div>

              <div
                className={`form-field ${errors.email ? "has-error" : ""}`}
              >
                <label htmlFor="checkout-email">E-mail *</label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@mail.ru"
                  autoComplete="email"
                />
                {errors.email && (
                  <span className="form-field__error">{errors.email}</span>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset className="checkout-section">
            <legend>Доставка</legend>

            <div className="form-row">
              <div
                className={`form-field ${errors.city ? "has-error" : ""}`}
              >
                <label htmlFor="checkout-city">Город *</label>
                <input
                  id="checkout-city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Москва"
                  autoComplete="address-level2"
                />
                {errors.city && (
                  <span className="form-field__error">{errors.city}</span>
                )}
              </div>

              <div
                className={`form-field ${errors.address ? "has-error" : ""}`}
              >
                <label htmlFor="checkout-address">Адрес *</label>
                <input
                  id="checkout-address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Улица, дом, квартира"
                  autoComplete="street-address"
                />
                {errors.address && (
                  <span className="form-field__error">{errors.address}</span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="checkout-comment">Комментарий к заказу</label>
              <textarea
                id="checkout-comment"
                name="comment"
                value={form.comment}
                onChange={handleChange}
                placeholder="Например, удобное время доставки"
                rows="3"
              />
            </div>
          </fieldset>

          <fieldset className="checkout-section">
            <legend>Оплата</legend>

            <div className="payment-options">
              <label
                className={`payment-option ${
                  form.payment === "card" ? "is-active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={form.payment === "card"}
                  onChange={handleChange}
                />
                <span>
                  <strong>Картой онлайн</strong>
                  <small>Безопасная оплата на сайте</small>
                </span>
              </label>

              <label
                className={`payment-option ${
                  form.payment === "cash" ? "is-active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={form.payment === "cash"}
                  onChange={handleChange}
                />
                <span>
                  <strong>При получении</strong>
                  <small>Наличными или картой курьеру</small>
                </span>
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="checkout-summary">
          <h2>Ваш заказ</h2>

          <ul className="checkout-summary__items">
            {items.map((item) => (
              <li key={item.lineId || item.id}>
                <span className="checkout-summary__item-name">
                  {item.name}
                  {item.variationLabel ? ` · ${item.variationLabel}` : ""} ×{" "}
                  {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="checkout-summary__row">
            <span>Товары ({totalItems})</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="checkout-summary__row">
            <span>Доставка</span>
            <span>{delivery === 0 ? "Бесплатно" : formatPrice(delivery)}</span>
          </div>

          <div className="checkout-summary__total">
            <span>К оплате</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            type="submit"
            className="btn btn--primary checkout-submit"
            disabled={submitting}
          >
            {submitting ? "Оформляем..." : "Подтвердить заказ"}
          </button>

          <p className="checkout-summary__note">
            Нажимая кнопку, вы соглашаетесь с условиями обработки персональных
            данных.
          </p>

          {import.meta.env.DEV && (
            <p className="checkout-summary__demo">
              Демо-режим: заказ не отправляется в WooCommerce.
            </p>
          )}
        </aside>
      </form>
    </div>
  );
}
