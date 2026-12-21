import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import heroImage from "../assets/images/тест.jpg";
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";
import ProductImage from "../components/ProductImage";
import { useProducts } from "../context/ProductsContext";
import { getCategoryCount } from "../utils/categories";
import { formatPrice, pluralize } from "../utils/format";
import { compareNewest, comparePopularity } from "../utils/products";
import "./HomePage.css";

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

function ReturnIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9a8 8 0 1 1 1.5 7" />
      <path d="M4 4v5h5" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.5-4A8 8 0 1 1 21 12z" />
      <path d="M8 11h.01M12 11h.01M16 11h.01" />
    </svg>
  );
}

const BENEFITS = [
  {
    title: "Доставка",
    text: "Бесплатно от 5 000 ₽",
    icon: <TruckIcon />,
  },
  {
    title: "Возврат",
    text: "14 дней на обмен и возврат",
    icon: <ReturnIcon />,
  },
  {
    title: "Качество",
    text: "Проверенные материалы и пошив",
    icon: <ShieldIcon />,
  },
  {
    title: "Поддержка",
    text: "Ежедневно с 10:00 до 22:00",
    icon: <ChatIcon />,
  },
];

function countLabel(count, loading) {
  if (loading) return "...";
  return `${count} ${pluralize(count, ["товар", "товара", "товаров"])}`;
}

export default function Home() {
  const { products, tree, loading, error, reload } = useProducts();
  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState(null);

  const popularProducts = useMemo(
    () => [...products].sort(comparePopularity).slice(0, 8),
    [products],
  );

  const newArrivals = useMemo(
    () => [...products].sort(compareNewest).slice(0, 4),
    [products],
  );

  const saleProducts = useMemo(
    () => products.filter((product) => product.isOnSale),
    [products],
  );

  const popularIds = new Set(popularProducts.map((product) => product.id));
  const showNewArrivals = newArrivals.some(
    (product) => !popularIds.has(product.id),
  );

  const saleProduct = saleProducts[0];

  const categoryTiles = [
    {
      slug: "clothes",
      title: "Одежда",
      subtitle: "Базовый гардероб",
    },
    {
      slug: "obuv",
      title: "Обувь",
      subtitle: "На каждый день",
    },
    {
      slug: "accessories",
      title: "Аксессуары",
      subtitle: "Детали образа",
    },
    {
      slug: "sale",
      title: "Sale",
      subtitle: "Выгодные покупки",
      accent: true,
    },
  ];

  const handleSubscribe = (event) => {
    event.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setSubscribeStatus("error");
      return;
    }

    setSubscribeStatus("success");
    setEmail("");
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__content">
          <span className="hero__eyebrow">Новая коллекция · 2026</span>
          <h1 className="hero__title">
            JUST
            <br />
            CLOTHES
          </h1>
          <p className="hero__text">
            Базовый гардероб, который всегда к месту. Одежда, обувь и
            аксессуары для повседневных образов и особых случаев.
          </p>
          <div className="hero__actions">
            <Link to="/Shop" className="btn btn--primary">
              Перейти в каталог
            </Link>
            <Link to="/Shop?category=sale" className="btn btn--ghost">
              Смотреть Sale
            </Link>
          </div>
          <div className="hero__note">
            <span className="hero__note-line" />
            Бесплатная доставка от 5 000 ₽
          </div>
        </div>

        <div className="hero__image">
          <img src={heroImage} alt="Новая коллекция JUST CLOTHES" />
          <span className="hero__badge">Базовый гардероб</span>
        </div>
      </section>

      <section className="home-section container">
        <div className="section-head">
          <div>
            <span className="section-eyebrow">Каталог</span>
            <h2 className="section-title">Выберите категорию</h2>
          </div>
          <Link to="/Shop" className="section-link">
            Весь каталог <span>→</span>
          </Link>
        </div>

        <div className="category-tiles">
          {categoryTiles.map((tile, index) => {
            const count =
              tile.slug === "sale"
                ? saleProducts.length
                : getCategoryCount(tile.slug, tree);

            return (
              <Link
                key={tile.slug}
                to={`/Shop?category=${tile.slug}`}
                className={`category-tile ${
                  tile.accent ? "category-tile--accent" : ""
                }`}
              >
                <span className="category-tile__index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="category-tile__content">
                  <span className="category-tile__title">{tile.title}</span>
                  <span className="category-tile__subtitle">
                    {tile.subtitle}
                  </span>
                </span>
                <span className="category-tile__count">
                  {countLabel(count, loading)}
                </span>
                <span className="category-tile__arrow">→</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home-section container">
        <div className="section-head">
          <div>
            <span className="section-eyebrow">Выбор редакции</span>
            <h2 className="section-title">Популярные товары</h2>
          </div>
          <Link to="/Shop?category=hits" className="section-link">
            Смотреть все <span>→</span>
          </Link>
        </div>

        {loading ? (
          <div className="products-grid home-products-grid">
            {Array.from({ length: 4 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="home-error">
            <div>
              <strong>Не удалось загрузить товары</strong>
              <p>{error}</p>
            </div>
            <button type="button" className="btn btn--ghost" onClick={reload}>
              Повторить
            </button>
          </div>
        ) : popularProducts.length > 0 ? (
          <div className="products-grid home-products-grid">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="home-empty">
            <p>Товары скоро появятся. Загляните в каталог чуть позже.</p>
            <Link to="/Shop" className="btn btn--ghost">
              Перейти в каталог
            </Link>
          </div>
        )}
      </section>

      <section className="sale-banner">
        <div className="container sale-banner__inner">
          <div className="sale-banner__content">
            <span className="section-eyebrow section-eyebrow--light">
              Специальное предложение
            </span>
            <h2 className="sale-banner__title">
              SALE<span>%</span>
            </h2>
            <p>
              Скидки на избранные модели. Успейте забрать любимые вещи по
              выгодной цене.
            </p>
            <Link to="/Shop?category=sale" className="btn btn--light">
              Смотреть скидки
            </Link>
          </div>

          <div className="sale-banner__visual">
            {saleProduct ? (
              <>
                <ProductImage
                  src={saleProduct.image}
                  alt={saleProduct.name}
                  className="sale-banner__image"
                />
                <span className="sale-banner__caption">
                  <span>{saleProduct.name}</span>
                  <strong>{formatPrice(saleProduct.price)}</strong>
                </span>
              </>
            ) : (
              <div className="sale-banner__placeholder">SALE</div>
            )}
          </div>
        </div>
      </section>

      {showNewArrivals && (
        <section className="home-section container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Только что привезли</span>
              <h2 className="section-title">Новинки</h2>
            </div>
            <Link to="/Shop?category=new" className="section-link">
              Смотреть все <span>→</span>
            </Link>
          </div>

          <div className="products-grid home-products-grid home-products-grid--four">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="benefits">
        <div className="container benefits__grid">
          {BENEFITS.map((benefit) => (
            <div className="benefit" key={benefit.title}>
              <span className="benefit__icon">{benefit.icon}</span>
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="newsletter">
        <div className="container newsletter__inner">
          <div className="newsletter__content">
            <span className="section-eyebrow section-eyebrow--light">
              JUST CLOTHES
            </span>
            <h2>Будьте в курсе новинок</h2>
            <p>
              Подпишитесь на рассылку — расскажем о новых коллекциях, скидках
              и специальных предложениях.
            </p>
          </div>

          <form
            className="newsletter__form"
            onSubmit={handleSubscribe}
            noValidate
          >
            <div className="newsletter__field">
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSubscribeStatus(null);
                }}
                placeholder="Ваш e-mail"
                aria-label="E-mail для подписки"
              />
              <button type="submit" className="btn btn--light">
                Подписаться
              </button>
            </div>
            {subscribeStatus === "success" && (
              <span className="newsletter__message newsletter__message--success">
                Спасибо! Вы подписаны на новости.
              </span>
            )}
            {subscribeStatus === "error" && (
              <span className="newsletter__message newsletter__message--error">
                Введите корректный e-mail.
              </span>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
