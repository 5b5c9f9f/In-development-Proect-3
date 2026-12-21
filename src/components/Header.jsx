import { useEffect, useMemo, useState } from "react";
import {
    Link,
    NavLink,
    useLocation,
    useNavigate,
    useSearchParams,
} from "react-router-dom";
import headerLogo from "../assets/icons/logo.svg";
import headerShoppingCart from "../assets/icons/shopping_cart.svg";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import "./Header.css";

const EXCLUDED_ROOTS = new Set(["misc", "sale", "hits"]);

function SearchIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L21 21" />
        </svg>
    );
}

export default function Header() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { totalItems } = useCart();
    const { tree, loading } = useProducts();

    const currentCategory = searchParams.get("category") || "all";
    const isMenuReady = !loading || tree.roots.length > 0;

    const menuItems = useMemo(() => {
        const dynamicCategories = tree.roots
            .filter((item) => !EXCLUDED_ROOTS.has(item.slug))
            .map((item) => ({
                category: item.slug,
                label: item.name,
            }));

        return [
            { category: "new", label: "Новинки" },
            ...dynamicCategories,
            { category: "hits", label: "Хиты продаж" },
            { category: "sale", label: "Sale", red: true },
        ];
    }, [tree.roots]);

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setSearchOpen(false);
        setMobileOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        if (!searchOpen && !mobileOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setSearchOpen(false);
                setMobileOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [searchOpen, mobileOpen]);

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const query = searchValue.trim();

        if (!query) return;

        navigate(`/Shop?search=${encodeURIComponent(query)}`);
        setSearchValue("");
        setSearchOpen(false);
        setMobileOpen(false);
    };

    const toggleSearch = () => {
        setSearchOpen((value) => !value);
        setMobileOpen(false);
    };

    const toggleMobileMenu = () => {
        setMobileOpen((value) => !value);
        setSearchOpen(false);
    };

    return (
        <header className="header">
            <div className="header__wrapper">
                <NavLink
                    className="header__logo"
                    to="/"
                    aria-label="Just Clothes — на главную"
                >
                    <img src={headerLogo} alt="Just Clothes" />
                </NavLink>

                <nav
                    id="site-menu"
                    className={`header__menu ${mobileOpen ? "header__menu--open" : ""}`}
                >
                    <ul className="header__menu-list">
                        {isMenuReady &&
                            menuItems.map((item) => (
                                <li
                                    key={item.category}
                                    className={`header__menu-item ${
                                        item.red ? "header__menu-item-red" : ""
                                    }`}
                                >
                                    <Link
                                        to={`/Shop?category=${encodeURIComponent(item.category)}`}
                                        className={
                                            currentCategory === item.category
                                                ? "is-active"
                                                : ""
                                        }
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                    </ul>

                    <div className="header__mobile-actions">
                        <Link to="/ENTER" onClick={() => setMobileOpen(false)}>
                            Войти в профиль
                        </Link>
                        <Link to="/cart" onClick={() => setMobileOpen(false)}>
                            Корзина {totalItems > 0 ? `(${totalItems})` : ""}
                        </Link>
                    </div>
                </nav>

                <div className="header__actions">
                    <button
                        type="button"
                        className="header__icon-btn"
                        onClick={toggleSearch}
                        aria-label="Поиск"
                        aria-expanded={searchOpen}
                    >
                        <SearchIcon />
                    </button>

                    <Link className="header__login" to="/ENTER">
                        Войти
                    </Link>

                    <Link
                        className="header__cart"
                        to="/cart"
                        aria-label="Корзина"
                    >
                        <img src={headerShoppingCart} alt="" />
                        {totalItems > 0 && (
                            <span className="header__cart-badge">
                                {totalItems > 99 ? "99+" : totalItems}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        className={`header__burger ${mobileOpen ? "is-open" : ""}`}
                        onClick={toggleMobileMenu}
                        aria-label={
                            mobileOpen ? "Закрыть меню" : "Открыть меню"
                        }
                        aria-expanded={mobileOpen}
                        aria-controls="site-menu"
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </div>
            </div>

            {searchOpen && (
                <div className="header__search">
                    <form
                        className="header__search-form"
                        onSubmit={handleSearchSubmit}
                    >
                        <span className="header__search-icon">
                            <SearchIcon />
                        </span>
                        <input
                            type="search"
                            value={searchValue}
                            onChange={(event) =>
                                setSearchValue(event.target.value)
                            }
                            placeholder="Найти товар: платье, кроссовки, сумка..."
                            aria-label="Поисковый запрос"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="btn btn--primary btn--small"
                        >
                            Найти
                        </button>
                        <button
                            type="button"
                            className="header__search-close"
                            onClick={() => setSearchOpen(false)}
                            aria-label="Закрыть поиск"
                        >
                            ×
                        </button>
                    </form>
                </div>
            )}
        </header>
    );
}
