import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import ProductImage from "./ProductImage";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const outOfStock =
    product.stockStatus === "outofstock" || product.inStock === false;
  const canBuy = !outOfStock && product.price !== null;
  const requiresSize = product.variations?.length > 0;

  useEffect(() => {
    if (!added) return undefined;

    const timer = window.setTimeout(() => setAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [added]);

  const handleAdd = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!canBuy) return;

    if (requiresSize) {
      navigate(`/product/${product.id}`);
      return;
    }

    if (addItem(product, 1)) {
      setAdded(true);
    }
  };

  return (
    <article className="product-card">
      <Link
        to={`/product/${product.id}`}
        className="product-card__media"
        aria-label={product.name}
      >
        <ProductImage src={product.image} alt={product.name} />

        {product.isOnSale && (
          <span className="product-badge product-badge--sale">Sale</span>
        )}

        {outOfStock && (
          <span className="product-badge product-badge--out">
            Нет в наличии
          </span>
        )}
      </Link>

      <div className="product-card__body">
        {product.categoryNames?.length > 0 && (
          <span className="product-card__category">
            {product.categoryNames[0]}
          </span>
        )}

        <Link to={`/product/${product.id}`} className="product-card__name">
          {product.name}
        </Link>

        <div className="product-card__bottom">
          <div className="product-card__price">
            {product.isOnSale ? (
              <>
                <span className="price price--sale">
                  {formatPrice(product.price)}
                </span>
                <span className="price price--old">
                  {formatPrice(product.regularPrice)}
                </span>
              </>
            ) : (
              <span className="price">{formatPrice(product.price)}</span>
            )}
          </div>

          <button
            type="button"
            className={`product-card__add ${added ? "is-added" : ""}`}
            onClick={handleAdd}
            disabled={!canBuy}
            aria-label={
              outOfStock
                ? `${product.name} нет в наличии`
                : requiresSize
                  ? `Выбрать размер для ${product.name}`
                  : `Добавить ${product.name} в корзину`
            }
          >
            {outOfStock
              ? "Нет"
              : requiresSize
                ? "Выбрать размер"
                : added
                  ? "Добавлено"
                  : "В корзину"}
          </button>
        </div>
      </div>
    </article>
  );
}
