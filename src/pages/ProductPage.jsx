import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import StateMessage from "../components/StateMessage";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { discountPercent, formatPrice, stripHtml } from "../utils/format";
import { comparePopularity } from "../utils/products";
import "./ProductPage.css";

function ProductPageSkeleton() {
  return (
    <div className="product-page" aria-label="Загрузка товара">
      <div className="product-skeleton-breadcrumbs skeleton-line skeleton-line--md" />
      <div className="product-layout">
        <div className="product-main-image skeleton-block" />
        <div className="product-info">
          <div className="skeleton-line skeleton-line--sm" />
          <div className="skeleton-line skeleton-line--lg product-skeleton-title" />
          <div className="skeleton-line skeleton-line--md" />
          <div className="skeleton-line skeleton-line--md" />
          <div className="skeleton-line skeleton-line--sm" />
          <div className="product-skeleton-button skeleton-block" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, loading, error, reload } = useProducts();
  const { addItem } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [added, setAdded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariationId, setSelectedVariationId] = useState("");

  const product = useMemo(
    () => products.find((item) => String(item.id) === String(id)),
    [products, id],
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const categoryIds = new Set(
      (product.categories || []).map((category) => category.id),
    );

    const sameCategory = products.filter(
      (item) =>
        item.id !== product.id &&
        (item.categories || []).some((category) =>
          categoryIds.has(category.id),
        ),
    );

    const result = [...sameCategory];

    if (result.length < 4) {
      const usedIds = new Set([product.id, ...result.map((item) => item.id)]);
      const fallback = [...products]
        .filter((item) => !usedIds.has(item.id))
        .sort(comparePopularity);

      result.push(...fallback.slice(0, 4 - result.length));
    }

    return result.slice(0, 4);
  }, [product, products]);

  useEffect(() => {
    setQuantity(1);
    setActiveTab("description");
    setAdded(false);
    setActiveImageIndex(0);
    setSelectedVariationId("");
  }, [id]);

  useEffect(() => {
    if (!added) return undefined;

    const timer = window.setTimeout(() => setAdded(false), 2600);
    return () => window.clearTimeout(timer);
  }, [added]);

  if (loading && !product) {
    return <ProductPageSkeleton />;
  }

  if (error && !product) {
    return (
      <div className="product-page">
        <StateMessage
          icon="alert"
          eyebrow="Ошибка загрузки"
          title="Не удалось загрузить товар"
          text={error}
          action={{ label: "Повторить", onClick: reload }}
          secondaryAction={{ label: "В каталог", to: "/Shop" }}
        />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-page">
        <StateMessage
          icon="search"
          eyebrow="Товар не найден"
          title="Такого товара нет"
          text="Возможно, товар был удалён или ссылка устарела. Посмотрите другие позиции каталога."
          action={{ label: "Перейти в каталог", to: "/Shop" }}
          secondaryAction={{ label: "На главную", to: "/" }}
        />
      </div>
    );
  }

  const galleryImages =
    product.images?.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];
  const activeImage = galleryImages[activeImageIndex] || product.image;
  const variations = product.variations || [];
  const selectedVariation =
    variations.find(
      (variation) => String(variation.id) === String(selectedVariationId),
    ) || null;
  const displayPrice = selectedVariation?.price ?? product.price;
  const displayRegularPrice =
    selectedVariation?.regularPrice ?? product.regularPrice;
  const hasDiscount =
    selectedVariation
      ? selectedVariation.salePrice !== null &&
        selectedVariation.salePrice < selectedVariation.regularPrice
      : product.isOnSale;
  const outOfStock = variations.length
    ? !variations.some((variation) => variation.inStock)
    : product.stockStatus === "outofstock" || product.inStock === false;
  const canBuy =
    !outOfStock &&
    displayPrice !== null &&
    (!variations.length || Boolean(selectedVariation?.inStock));
  const discount = discountPercent(displayPrice, displayRegularPrice);
  const primaryCategory = product.categories?.[0];
  const categoryNames = product.categoryNames?.join(", ");

  const stockLabel = variations.length
    ? selectedVariation
      ? selectedVariation.stockStatus === "onbackorder"
        ? "Под заказ"
        : selectedVariation.inStock
          ? selectedVariation.manageStock &&
            selectedVariation.stockQuantity !== null
            ? `В наличии: ${selectedVariation.stockQuantity} шт.`
            : "В наличии"
          : "Нет в наличии"
      : outOfStock
        ? "Нет в наличии"
        : "Сначала выберите размер"
    : product.stockStatus === "onbackorder"
      ? "Под заказ"
      : outOfStock
        ? "Нет в наличии"
        : product.manageStock && product.stockQuantity !== null
          ? `В наличии: ${product.stockQuantity} шт.`
          : "В наличии";

  const shortText = product.shortDescription
    ? stripHtml(product.shortDescription)
    : `«${product.name}»${
        categoryNames ? ` из категории «${categoryNames}»` : ""
      }. Универсальная вещь из коллекции JUST CLOTHES, которая легко сочетается с базовым гардеробом.`;

  const defaultDescription =
    "Мы уделяем внимание каждой детали: качественные материалы, аккуратный пошив и универсальный крой. Эта вещь легко сочетается с другими предметами гардероба и подходит как для повседневных образов, так и для особых случаев.";

  const dimensions = product.dimensions
    ? [
        product.dimensions.length,
        product.dimensions.width,
        product.dimensions.height,
      ]
        .filter(Boolean)
        .join(" × ")
    : "";

  const clampQuantity = (value) => {
    const number = Number.parseInt(value, 10);
    if (Number.isNaN(number)) return 1;
    const maximum =
      selectedVariation?.manageStock &&
      selectedVariation.stockQuantity !== null
        ? Math.max(1, selectedVariation.stockQuantity)
        : 99;
    return Math.min(maximum, Math.max(1, number));
  };

  const handleAdd = () => {
    if (!canBuy) return;
    if (addItem(product, quantity, selectedVariation)) {
      setAdded(true);
    }
  };

  const handleBuyNow = () => {
    if (!canBuy) return;
    if (addItem(product, quantity, selectedVariation)) {
      navigate("/checkout");
    }
  };

  return (
    <div className="product-page">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span>/</span>
        <Link to="/Shop">Каталог</Link>
        {primaryCategory && (
          <>
            <span>/</span>
            <Link to={`/Shop?category=${primaryCategory.slug}`}>
              {primaryCategory.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="breadcrumbs__current">{product.name}</span>
      </nav>

      <div className="product-layout">
        <div className="product-gallery">
          <div className="product-main-image">
            <ProductImage
              src={activeImage}
              alt={`${product.name}${galleryImages.length > 1 ? ` — фото ${activeImageIndex + 1}` : ""}`}
              loading="eager"
            />
            {hasDiscount && discount > 0 && (
              <span className="product-sale-badge">−{discount}%</span>
            )}
          </div>
          {galleryImages.length > 1 && (
            <div className="product-gallery__thumbnails" aria-label="Фотографии товара">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`product-gallery__thumbnail ${
                    activeImageIndex === index ? "is-active" : ""
                  }`}
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`Показать фото ${index + 1}`}
                  aria-pressed={activeImageIndex === index}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          {product.categories?.length > 0 && (
            <div className="product-categories">
              {product.categories.map((category) => (
                <Link
                  key={category.slug}
                  to={`/Shop?category=${category.slug}`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

          <h1 className="product-title">{product.name}</h1>

          <div className="product-sku">
            Артикул: {selectedVariation?.sku || product.sku || "—"}
          </div>

          <div className="product-price-block">
            {hasDiscount ? (
              <>
                <span className="product-price product-price--sale">
                  {formatPrice(displayPrice)}
                </span>
                <span className="product-price product-price--old">
                  {formatPrice(displayRegularPrice)}
                </span>
                {discount > 0 && (
                  <span className="product-discount">Выгода {discount}%</span>
                )}
              </>
            ) : (
              <span className="product-price">
                {formatPrice(displayPrice)}
              </span>
            )}
          </div>

          <p className="product-short">{shortText}</p>

          {variations.length > 0 && (
            <div className="product-size-picker">
              <div className="product-size-picker__heading">
                <span>Размер</span>
                {selectedVariation && (
                  <strong>{selectedVariation.size}</strong>
                )}
              </div>
              <div className="product-size-picker__options">
                {variations.map((variation) => (
                  <button
                    key={variation.id}
                    type="button"
                    className={`product-size-picker__option ${
                      String(selectedVariationId) === String(variation.id)
                        ? "is-active"
                        : ""
                    } ${!variation.inStock ? "is-unavailable" : ""}`}
                    onClick={() => {
                      if (!variation.inStock) return;
                      setSelectedVariationId(String(variation.id));
                      setQuantity(1);
                      setAdded(false);
                    }}
                    disabled={!variation.inStock}
                    aria-pressed={
                      String(selectedVariationId) === String(variation.id)
                    }
                    aria-label={`${variation.size}${
                      variation.inStock ? "" : " — нет в наличии"
                    }`}
                  >
                    {variation.size}
                  </button>
                ))}
              </div>
              <span className="product-size-picker__hint">
                {outOfStock
                  ? "Все размеры сейчас отсутствуют"
                  : "Недоступные размеры отмечены и не выбираются"}
              </span>
            </div>
          )}

          <ul className="product-meta">
            <li>
              <span>Наличие</span>
              <strong
                className={
                  outOfStock ? "product-stock--out" : "product-stock--in"
                }
              >
                {stockLabel}
              </strong>
            </li>
            {categoryNames && (
              <li>
                <span>Категория</span>
                <strong>{categoryNames}</strong>
              </li>
            )}
            {product.sku && (
              <li>
                <span>Артикул</span>
                <strong>{product.sku}</strong>
              </li>
            )}
            {product.weight && (
              <li>
                <span>Вес</span>
                <strong>{product.weight} кг</strong>
              </li>
            )}
            {dimensions && (
              <li>
                <span>Габариты</span>
                <strong>{dimensions} см</strong>
              </li>
            )}
            {product.attributes
              .filter((attribute) => attribute.name.toLowerCase() !== "размер")
              .map((attribute) => (
              <li key={attribute.id ?? attribute.name}>
                <span>{attribute.name}</span>
                <strong>{attribute.options.join(", ")}</strong>
              </li>
              ))}
          </ul>

          <div className="product-purchase">
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Уменьшить количество"
                disabled={!canBuy}
              >
                −
              </button>
              <input
                type="number"
                min="1"
                max={
                  selectedVariation?.manageStock &&
                  selectedVariation.stockQuantity !== null
                    ? selectedVariation.stockQuantity
                    : 99
                }
                value={quantity}
                onChange={(event) =>
                  setQuantity(clampQuantity(event.target.value))
                }
                aria-label="Количество"
                disabled={!canBuy}
              />
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                aria-label="Увеличить количество"
                disabled={!canBuy}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn--primary product-add"
              onClick={handleAdd}
              disabled={!canBuy}
            >
              {outOfStock
                ? "Нет в наличии"
                : variations.length > 0 && !selectedVariation
                  ? "Выберите размер"
                  : "Добавить в корзину"}
            </button>
          </div>

          <button
            type="button"
            className="btn btn--ghost product-buy-now"
            onClick={handleBuyNow}
            disabled={!canBuy}
          >
            Купить сейчас
          </button>

          {added && (
            <div className="product-added">
              Товар добавлен в корзину.{" "}
              <Link to="/cart">Перейти в корзину →</Link>
            </div>
          )}

          <div className="product-usps">
            <div>
              <strong>Доставка 1–3 дня</strong>
              <span>Бесплатно от 5 000 ₽</span>
            </div>
            <div>
              <strong>Возврат 14 дней</strong>
              <span>Если сохранён товарный вид</span>
            </div>
            <div>
              <strong>Безопасная оплата</strong>
              <span>Картой или при получении</span>
            </div>
          </div>
        </div>
      </div>

      <div className="product-tabs">
        <div className="product-tabs__nav" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "description"}
            className={activeTab === "description" ? "is-active" : ""}
            onClick={() => setActiveTab("description")}
          >
            Описание
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "delivery"}
            className={activeTab === "delivery" ? "is-active" : ""}
            onClick={() => setActiveTab("delivery")}
          >
            Доставка и оплата
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "returns"}
            className={activeTab === "returns" ? "is-active" : ""}
            onClick={() => setActiveTab("returns")}
          >
            Возврат
          </button>
        </div>

        <div className="product-tabs__content">
          {activeTab === "description" && (
            <>
              {product.description ? (
                <div
                  className="product-description"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              ) : (
                <p>{defaultDescription}</p>
              )}
            </>
          )}

          {activeTab === "delivery" && (
            <div className="product-info-text">
              <p>
                Доставляем заказы по России в течение 1–3 рабочих дней. При
                заказе от 5 000 ₽ доставка бесплатная, в остальных случаях —
                390 ₽.
              </p>
              <p>
                Оплатить заказ можно банковской картой онлайн или при
                получении. После оформления менеджер свяжется с вами для
                подтверждения деталей.
              </p>
            </div>
          )}

          {activeTab === "returns" && (
            <div className="product-info-text">
              <p>
                Обмен и возврат возможны в течение 14 дней с момента получения
                заказа. Товар должен быть без следов носки, с сохранёнными
                бирками и в оригинальной упаковке.
              </p>
              <p>
                Для оформления возврата напишите нам на
                justclothes__questions@mail.ru или свяжитесь с поддержкой по
                телефону 8 923 621-26-18.
              </p>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">С этим часто покупают</span>
              <h2 className="section-title">Похожие товары</h2>
            </div>
            <Link to="/Shop" className="section-link">
              Весь каталог <span>→</span>
            </Link>
          </div>

          <div className="products-grid related-products__grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
