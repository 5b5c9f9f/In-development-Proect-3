import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import { pluralize } from "../utils/format";
import "./Sidebar.css";

const EXCLUDED_ROOTS = new Set(["misc", "sale", "hits"]);

export default function Sidebar() {
    const [searchParams] = useSearchParams();
    const currentCategory = searchParams.get("category") || "all";
    const searchQuery = searchParams.get("search") || "";

    const { products, tree, loading, error, reload } = useProducts();
    const [openCategories, setOpenCategories] = useState([]);

    const totalCount = products.length;
    const newCount = products.filter((product) => product.isNew).length;
    const saleCount = products.filter((product) => product.isOnSale).length;
    const hitCount = products.filter((product) => product.isHit).length;

    const specialItems = [
        { slug: "all", name: "Все товары", count: totalCount },
        { slug: "new", name: "Новинки", count: newCount },
        { slug: "sale", name: "Sale", count: saleCount, isRed: true },
        { slug: "hits", name: "Хиты продаж", count: hitCount },
    ];

    const categoryRoots = useMemo(
        () => tree.roots.filter((item) => !EXCLUDED_ROOTS.has(item.slug)),
        [tree.roots],
    );

    useEffect(() => {
        if (currentCategory === "all" || tree.bySlug.size === 0) return;

        const active = tree.bySlug.get(currentCategory);
        if (!active) return;

        let root = active;
        const visited = new Set();

        while (
            root.parentId &&
            tree.byId.get(root.parentId) &&
            !visited.has(root.id)
        ) {
            visited.add(root.id);
            root = tree.byId.get(root.parentId);
        }

        if (root && root.slug && root.slug !== currentCategory) {
            setOpenCategories((previous) =>
                previous.includes(root.slug)
                    ? previous
                    : [...previous, root.slug],
            );
        }
    }, [currentCategory, tree]);

    const openParent = (slug) => {
        setOpenCategories((previous) =>
            previous.includes(slug) ? previous : [...previous, slug],
        );
    };

    const toggleCategory = (slug) => {
        setOpenCategories((previous) =>
            previous.includes(slug)
                ? previous.filter((item) => item !== slug)
                : [...previous, slug],
        );
    };

    const hasActiveFilter = currentCategory !== "all" || Boolean(searchQuery);

    return (
        <aside className="catalog-sidebar">
            <div className="sidebar-filter-title">
                <span className="filter-icon">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <line x1="4" y1="21" x2="4" y2="14" />
                        <line x1="4" y1="10" x2="4" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12" y2="3" />
                        <line x1="20" y1="21" x2="20" y2="16" />
                        <line x1="20" y1="12" x2="20" y2="3" />
                        <line x1="1" y1="14" x2="7" y2="14" />
                        <line x1="9" y1="8" x2="15" y2="8" />
                        <line x1="17" y1="16" x2="23" y2="16" />
                    </svg>
                </span>
                Фильтры
                <span className="total-count">
                    {loading
                        ? "..."
                        : `${totalCount} ${pluralize(totalCount, [
                              "товар",
                              "товара",
                              "товаров",
                          ])}`}
                </span>
            </div>

            {error && (
                <div className="sidebar-note">
                    Категории временно недоступны.
                    <button type="button" onClick={reload}>
                        Повторить
                    </button>
                </div>
            )}

            <ul className="sidebar-menu sidebar-menu--special">
                {specialItems.map((item) => (
                    <li key={item.slug} className="sidebar-menu-item">
                        <Link
                            to={`/Shop?category=${item.slug}`}
                            className={`sidebar-link ${
                                currentCategory === item.slug ? "active" : ""
                            } ${item.isRed ? "red-link" : ""}`}
                        >
                            <span className="link-text">
                                {item.name}
                                <span className="item-count">
                                    {loading ? "" : item.count}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="sidebar-divider">Категории</div>

            {loading && categoryRoots.length === 0 ? (
                <div className="sidebar-skeleton" aria-hidden="true">
                    <span className="sidebar-skeleton-line" />
                    <span className="sidebar-skeleton-line sidebar-skeleton-line--short" />
                    <span className="sidebar-skeleton-line" />
                    <span className="sidebar-skeleton-line sidebar-skeleton-line--short" />
                </div>
            ) : (
                <ul className="sidebar-menu">
                    {categoryRoots.map((item) => {
                        const isOpen = openCategories.includes(item.slug);
                        const hasChildren = item.children.length > 0;
                        const isActive = currentCategory === item.slug;

                        return (
                            <li key={item.slug} className="sidebar-menu-item">
                                <div className="sidebar-link-row">
                                    <Link
                                        to={`/Shop?category=${item.slug}`}
                                        className={`sidebar-link ${isActive ? "active" : ""}`}
                                        onClick={() => {
                                            if (hasChildren)
                                                openParent(item.slug);
                                        }}
                                    >
                                        <span className="link-text">
                                            {item.name}
                                            <span className="item-count">
                                                {item.count}
                                            </span>
                                        </span>
                                    </Link>

                                    {hasChildren && (
                                        <button
                                            type="button"
                                            className="sidebar-toggle"
                                            onClick={() =>
                                                toggleCategory(item.slug)
                                            }
                                            aria-expanded={isOpen}
                                            aria-label={
                                                isOpen
                                                    ? `Свернуть ${item.name}`
                                                    : `Развернуть ${item.name}`
                                            }
                                        >
                                            {isOpen ? "−" : "+"}
                                        </button>
                                    )}
                                </div>

                                {hasChildren && (
                                    <ul
                                        className={`sidebar-submenu ${isOpen ? "open" : ""}`}
                                    >
                                        {item.children.map((child) => (
                                            <li
                                                key={child.slug}
                                                className="sidebar-submenu-item"
                                            >
                                                <Link
                                                    to={`/Shop?category=${child.slug}`}
                                                    className={`sidebar-sublink ${
                                                        currentCategory ===
                                                        child.slug
                                                            ? "active"
                                                            : ""
                                                    }`}
                                                >
                                                    {child.name}
                                                    <span className="item-count">
                                                        {child.count}
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            {hasActiveFilter && (
                <Link to="/Shop" className="sidebar-reset">
                    Сбросить фильтры
                </Link>
            )}
        </aside>
    );
}
