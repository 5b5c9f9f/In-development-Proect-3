import React from "react";
import headerLogo from "../assets/icons/logo.svg";
import headerShoppingCart from "../assets/icons/shopping_cart.svg";
import "./Header.css";
import { Link, NavLink } from "react-router-dom";

function Header() {
    return (
        <header className="header">
            <div className="header__wrapper">
                <NavLink className="header__logo" to="/">
                    <img src={headerLogo} alt="Just Clothes Logo" />
                </NavLink>
                <nav className="header__menu">
                    <ul className="header__menu-list">
                        <li className="header__menu-item">
                            <NavLink to="/Shop?category=new">Новинки</NavLink>
                        </li>
                        <li className="header__menu-item">
                            <NavLink to="/Shop?category=clothes">
                                Одежда
                            </NavLink>
                        </li>
                        <li className="header__menu-item">
                            <NavLink to="/Shop?category=obuv">Обувь</NavLink>
                        </li>
                        <li className="header__menu-item">
                            <NavLink to="/Shop?category=accessories">
                                Аксессуары
                            </NavLink>
                        </li>
                        <li className="header__menu-item">
                            <NavLink to="/Shop?category=hits">
                                Хиты продаж
                            </NavLink>
                        </li>
                        <li className="header__menu-item header__menu-item-red">
                            <NavLink to="/Shop?category=sale">Sale</NavLink>
                        </li>
                    </ul>
                </nav>
                <div className="header__actions">
                    <img
                        src="https://toptop.ru/packs/media/images/icons/search-0d2033841bde2c05270e500c0f1828a1.svg"
                        alt="Поиск"
                    />

                    <NavLink className="header__login" to="/ENTER">
                        ВОЙТИ
                    </NavLink>

                    <button className="header__cart">
                        <img src={headerShoppingCart} alt="" />
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;
