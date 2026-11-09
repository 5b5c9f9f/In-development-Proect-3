import React from "react";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer__container">
                <div className="footer__col">
                    <h4 className="footer__title">Магазины</h4>
                    <ul className="footer__list">
                        <li>
                            <a href="#">
                                Москва <span>1</span>
                            </a>
                        </li>
                        <li>
                            <a href="#">
                                Санкт-Петербург <span>2</span>
                            </a>
                        </li>
                        <li>
                            <a href="#">
                                Партнеры <span>5</span>
                            </a>
                        </li>
                    </ul>
                </div>

                <div className="footer__col">
                    <h4 className="footer__title">Вакансии</h4>
                    <ul className="footer__list">
                        <li>
                            <a href="#">Москва</a>
                        </li>
                        <li>
                            <a href="#">Санкт-Петербург</a>
                        </li>
                    </ul>
                </div>

                <div className="footer__col">
                    <h4 className="footer__title">Компания</h4>
                    <ul className="footer__list">
                        <li>
                            <a href="#">Оферта</a>
                        </li>
                        <li>
                            <a href="#">Пользовательское соглашение</a>
                        </li>
                    </ul>
                </div>

                <div className="footer__col">
                    <h4 className="footer__title">Сервис Клиентам</h4>
                    <ul className="footer__list">
                        <li>
                            <a href="#">Доставка</a>
                        </li>
                        <li>
                            <a href="#">Обмен и возврат</a>
                        </li>
                        <li>
                            <a href="#">Размеры</a>
                        </li>
                        <li>
                            <a href="#">Оплата</a>
                        </li>
                        <li>
                            <a href="#">Вопросы и ответы</a>
                        </li>
                    </ul>
                </div>

                <div className="footer__col footer__col--contacts">
                    <h4 className="footer__title">Контакты</h4>
                    <div className="footer__contacts-text">
                        <p>
                            Телефон:{" "}
                            <a
                                href="tel:+74954454594"
                                className="footer__link-bold"
                            >
                                8 923 621-26-18
                            </a>
                        </p>

                        <a
                            href="https://t.me"
                            target="_blank"
                            rel="noreferrer"
                            className="footer__btn-tg"
                        >
                            Написать в Telegram
                        </a>

                        <p className="footer__info-text">
                            Ежедневно с 10:00 до 22:00 (Мск)
                            <br />
                            Ответим на любой вопрос
                        </p>

                        <p>
                            E-mail:{" "}
                            <a
                                href="mailto:hello@toptop.ru"
                                className="footer__link-bold"
                            >
                                justclothes__questions@mail.ru
                            </a>
                        </p>
                        <p>
                            Сотрудничество:{" "}
                            <a
                                href="mailto:pr@toptop.ru"
                                className="footer__link-bold"
                            >
                                justclothes__coop@mail.ru
                            </a>
                        </p>
                    </div>
                </div>
            </div>

            <div className="footer__copyright">
                © 2009-2026 JUSTCLOTHES.RU Все права защищены
            </div>
        </footer>
    );
}

export default Footer;
