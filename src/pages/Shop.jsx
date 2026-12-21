import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";
import Sidebar from "../components/Sidebar";
import StateMessage from "../components/StateMessage";
import { useProducts } from "../context/ProductsContext";
import { getCategoryTitle, getDescendantSlugs } from "../utils/categories";
import { pluralize } from "../utils/format";
import { matchesSearch, sortProducts } from "../utils/products";
import "./Shop.css";

const SORT_OPTIONS = [
    { value: "popular", label: "По популярности" },
    { value: "new", label: "Сначала новые" },
    { value: "price-asc", label: "Сначала дешевле" },
    { value: "price-desc", label: "Сначала дороже" },
    { value: "name", label: "По названию" },
];

function matchesCategory(product, category, tree) {
    if (!category || category === "all") return true;
    if (category === "sale") return product.isOnSale;
    if (category === "new") return product.isNew;
    if (category === "hits") return product.isHit;

    if (category.startsWith("sale-")) {
        const slug = category.slice(5);
        const slugs = getDescendantSlugs(slug, tree);
        return (
            product.isOnSale &&
            product.categories.some((item) => slugs.includes(item.slug))
        );
    }

    if (category.startsWith("new-")) {
        const slug = category.slice(4);
        const slugs = getDescendantSlugs(slug, tree);
        return (
            product.isNew &&
            product.categories.some((item) => slugs.includes(item.slug))
        );
    }

    const slugs = getDescendantSlugs(category, tree);
    return product.categories.some((item) => slugs.includes(item.slug));
}

export default function Shop() {
    const [searchParams, setSearchParams] = useSearchParams();
    const currentCategory = searchParams.get("category") || "all";
    const searchQuery = (searchParams.get("search") || "").trim();
    const sort = searchParams.get("sort") || "popular";

    const { products, tree, loading, error, reload } = useProducts();

    const title = searchQuery
        ? "Результаты поиска"
        : getCategoryTitle(currentCategory, tree);

    const filteredProducts = useMemo(() => {
        const list = products.filter(
            (product) =>
                matchesCategory(product, currentCategory, tree) &&
                matchesSearch(product, searchQuery),
        );

        return sortProducts(list, sort);
    }, [products, currentCategory, searchQuery, sort, tree]);

    const handleSortChange = (event) => {
        const next = new URLSearchParams(searchParams);
        next.set("sort", event.target.value);
        setSearchParams(next);
    };

    const clearSearch = () => {
        const next = new URLSearchParams(searchParams);
        next.delete("search");
        setSearchParams(next);
    };

    return (
        <div className="shop-container">
            <Sidebar />

            <div className="catalog-content">
                <nav
                    className="catalog-breadcrumbs"
                    aria-label="Хлебные крошки"
                >
                    <Link to="/">Главная</Link>
                    <span>/</span>
                    <Link to="/Shop">Каталог</Link>
                    {currentCategory !== "all" && (
                        <>
                            <span>/</span>
                            <span>
                                {getCategoryTitle(currentCategory, tree)}
                            </span>
                        </>
                    )}
                </nav>

                <div className="catalog-toolbar">
                    <div className="catalog-toolbar__info">
                        <span className="section-eyebrow">JUST CLOTHES</span>
                        <h1 className="catalog-title">{title}</h1>
                        {searchQuery && (
                            <div className="catalog-search-note">
                                По запросу «{searchQuery}»
                                <button type="button" onClick={clearSearch}>
                                    сбросить
                                </button>
                            </div>
                        )}
                        <div className="catalog-count">
                            {loading
                                ? "Загружаем товары..."
                                : `${filteredProducts.length} ${pluralize(
                                      filteredProducts.length,
                                      ["товар", "товара", "товаров"],
                                  )}`}
                        </div>
                    </div>

                    <label className="catalog-sort">
                        <span>Сортировка</span>
                        <select
                            value={sort}
                            onChange={handleSortChange}
                            disabled={loading || Boolean(error)}
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {loading ? (
                    <div
                        className="products-grid"
                        aria-label="Загрузка товаров"
                    >
                        {Array.from({ length: 8 }).map((_, index) => (
                            <ProductCardSkeleton key={index} />
                        ))}
                    </div>
                ) : error ? (
                    <StateMessage
                        icon="alert"
                        eyebrow="Ошибка загрузки"
                        title="Не удалось загрузить товары"
                        text={error}
                        action={{ label: "Повторить", onClick: reload }}
                        secondaryAction={{ label: "На главную", to: "/" }}
                    />
                ) : filteredProducts.length === 0 ? (
                    <StateMessage
                        icon="search"
                        eyebrow="Ничего не найдено"
                        title={
                            searchQuery
                                ? "По вашему запросу ничего нет"
                                : "В этой категории пока пусто"
                        }
                        text={
                            searchQuery
                                ? `Мы не нашли товары по запросу «${searchQuery}». Попробуйте изменить запрос или посмотреть весь каталог.`
                                : "Мы уже пополняем категорию. Пока можно посмотреть все товары каталога."
                        }
                        action={
                            searchQuery
                                ? {
                                      label: "Сбросить поиск",
                                      onClick: clearSearch,
                                  }
                                : { label: "Все товары", to: "/Shop" }
                        }
                        secondaryAction={
                            searchQuery
                                ? { label: "Все товары", to: "/Shop" }
                                : { label: "На главную", to: "/" }
                        }
                    />
                ) : (
                    <div className="products-grid">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
