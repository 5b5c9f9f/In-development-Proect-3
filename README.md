# Just Clothes

**Статус:** В разработке  
**Учебная группа:** К-ИСП-242  
**Учебный год:** 2026–2027  

## 1. Описание проекта

Адаптивный headless интернет-магазин одежды, обуви и аксессуаров на React и WooCommerce.

## 2. Функциональные возможности

### Реализованные функции
- [x] Каталог товаров и категорий из WooCommerce.
- [x] Поиск, сортировка и фильтры по категориям.
- [x] Карточки товаров с галереей изображений.
- [x] Корзина с количеством, выбранным размером и сохранением в `localStorage`.
- [x] Адаптивная главная страница и мобильная навигация.
- [x] Выбор размера и отображение наличия по вариациям WooCommerce.
- [x] Регистрация и авторизация пользователей.

### Планируемые функции
- [ ] Личный кабинет.
- [ ] Сохранение дополнительных данных в БД.
- [ ] Добавление возможности доступа по ссылке.
- [ ] Добавление смены языка.
- [ ] Добавление страниц с дополнительной информации.

## 3. Технологический стек

| Компонент | Технология |
|-----------|------------|
| Frontend | React 19, React Router, Vite |
| Backend | WooCommerce REST API |
| База данных | MySQL |
| Дизайн | CSS |

## 4. Дизайн и прототипы

Основные экраны:
- Главная страница.
- Каталог.
- Авторизация/регистрация.
- Корзина.
- Покупка.
- Вакансии.
- Города.

**Главная страница:**
![Главная страница](docs/images/main-page.png)

## 5. База данных

**СУБД:** MySQL

В базе данных используются следующие сущности:
- Пользователи
- Категории
- Заказы
- Адреса доставки
- Содержимое заказов
- Товары
- Категории товаров
- Отзывы
- Корзины
- Платежные данные клиентов
- Скидки
- Медиафайлы
- Системные настройки

<details>
   <summary><b>Как всё было на самом деле</b></summary>
   **СУБД:** MySQL

В базе данных используются следующие сущности и стандартные таблицы WordPress / WooCommerce (префикс `wp_`):

* **Пользователи:**
  * `wp_users` — основные учетные данные пользователей (логин, хеш пароля, email, дата регистрации).
  * `wp_usermeta` — дополнительные метаданные пользователей (имя, фамилия, роли, платежные адреса и адреса доставки).
  * `wp_wc_customer_lookup` — оптимизированная сводная таблица клиентов для быстрой фильтрации и отчетов.
* **Категории (и таксономии):**
  * `wp_terms` — названия и слаги (URL) категорий, меток и атрибутов.
  * `wp_term_taxonomy` — тип таксономии (`product_cat`, `product_tag` и др.) и иерархия родительских/дочерних элементов.
  * `wp_term_relationships` — связи между товарами/записями и категориями.
  * `wp_termmeta` — метаданные категорий (миниатюры, настройки отображения).
  * `wp_wc_category_lookup` — индексная таблица для ускорения работы с иерархией категорий.
* **Заказы:**
  * `wp_wc_orders` — основная таблица заказов HPOS (статус, общая сумма, валюта, ID клиента, способ оплаты).
  * `wp_wc_order_addresses` — платежные адреса и адреса доставки по заказам.
  * `wp_wc_order_operational_data` — служебные данные заказа (ключи, налоги, дата оплаты, статус списания со склада).
  * `wp_wc_orders_meta` — произвольные метаданные заказов.
  * `wp_woocommerce_order_items` — товарные позиции, методы доставки, купоны и налоги внутри заказа.
  * `wp_woocommerce_order_itemmeta` — детали каждой позиции заказа (количество, цена, выбранная вариация).
  * `wp_wc_order_stats` — агрегированная статистика по заказам для аналитики.
  * `wp_wc_order_product_lookup` — связующая таблица для быстрого поиска товаров в заказах.
  * `wp_wc_order_coupon_lookup` — учет использованных купонов в заказах.
  * `wp_wc_order_tax_lookup` — учет налогов по заказам.
  * `wp_wc_reserved_stock` — временное резервирование товаров на складе при оформлении заказа.
* **Товары, контент и медиафайлы:**
  * `wp_posts` — товары, вариации, купоны, страницы, записи, медиафайлы (и заказы при отключенном HPOS).
  * `wp_postmeta` — свойства товаров и записей (артикул, цена, остатки, вес, габариты).
  * `wp_wc_product_meta_lookup` — индекс для быстрого поиска и фильтрации товаров по цене, рейтингу и наличию.
  * `wp_wc_product_attributes_lookup` — индекс атрибутов товаров (цвет, размер и т.д.).
  * `wp_woocommerce_attribute_taxonomies` — список глобальных атрибутов товаров.
  * `wp_wc_download_log` — логи скачивания цифровых товаров.
  * `wp_woocommerce_downloadable_product_permissions` — права доступа покупателей к скачиваемым файлам.
  * `wp_comments` — отзывы покупателей о товарах, комментарии и системные заметки к заказам.
  * `wp_commentmeta` — метаданные отзывов и комментариев (например, оценка/рейтинг товара).
* **Корзина, сессии и оплата:**
  * `wp_woocommerce_sessions` — данные активных корзин и сессий неавторизованных пользователей.
  * `wp_woocommerce_payment_tokens` — сохраненные платежные токены клиентов.
  * `wp_woocommerce_payment_tokenmeta` — метаданные платежных токенов.
* **Настройки, доставка, налоги и системные таблицы:**
  * `wp_options` — глобальные настройки сайта и магазина, транзитные кэши.
  * `wp_woocommerce_shipping_zones` — зоны доставки.
  * `wp_woocommerce_shipping_zone_locations` — привязка регионов и индексов к зонам доставки.
  * `wp_woocommerce_shipping_zone_methods` — методы доставки внутри зон.
  * `wp_woocommerce_tax_rates` — налоговые ставки.
  * `wp_woocommerce_tax_rate_locations` — привязка налоговых ставок к регионам.
  * `wp_woocommerce_api_keys` — ключи доступа к REST API.
  * `wp_wc_webhooks` — настройки вебхуков для внешних интеграций.
  * `wp_woocommerce_log` — системные логи ошибок и платежных шлюзов.
  * `wp_wc_admin_notes` — системные уведомления в панели администратора.
  * `wp_wc_admin_note_actions` — действия для уведомлений в панели администратора.
  * `wp_wc_rate_limits` — ограничение частоты запросов.
  * `wp_actionscheduler_actions` — очередь фоновых задач (Action Scheduler).
  * `wp_actionscheduler_claims` — блокировки выполнения фоновых задач.
  * `wp_actionscheduler_groups` — группы фоновых задач.
  * `wp_actionscheduler_logs` — логи выполнения фоновых задач.
  * `wp_links` — устаревшая системная таблица ссылок WordPress.
   
</details>


**Документация:**
- [Описание базы данных](docs/database.md)
- [Схемы базы данных](docs/er-diagram.md)
- [SQL-скрипт создания БД](docs/database/schema.sql)

## 6. Архитектура и структура проекта

```text
-/
├── docs/
│   ├── database/
│   │   └── schema.sql
│   ├── images/
│   │   └── main-page.png
│   ├── database.md
│   └── er-diagram.md
├── public/
│   └── favicon.svg
├── PyNoMoreGoods/
│   ├── PyNoMoreGoods.php
│   └── README.md
├── src/
│   ├── api/
│   │   └── wordpress.js
│   ├── assets/
│   │   ├── icons/
│   │   │   ├── header__logo.svg
│   │   │   ├── logo.svg
│   │   │   └── shopping_cart.svg
│   │   └── images/
│   │       └── тест.jpg
│   ├── components/
│   │   ├── CartToast.css
│   │   ├── CartToast.jsx
│   │   ├── Footer.css
│   │   ├── Footer.jsx
│   │   ├── Header.css
│   │   ├── Header.jsx
│   │   ├── MainSlider.css
│   │   ├── MainSlider.jsx
│   │   ├── ProductCard.css
│   │   ├── ProductCard.jsx
│   │   ├── ProductCardSkeleton.jsx
│   │   ├── ProductImage.css
│   │   ├── ProductImage.jsx
│   │   ├── ScrollToTop.jsx
│   │   ├── Sidebar.css
│   │   ├── Sidebar.jsx
│   │   ├── StateMessage.css
│   │   └── StateMessage.jsx
│   ├── context/
│   │   ├── CartContext.jsx
│   │   └── ProductsContext.jsx
│   ├── pages/
│   │   ├── CartPage.css
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.css
│   │   ├── CheckoutPage.jsx
│   │   ├── Enter.jsx
│   │   ├── HomePage.css
│   │   ├── HomePage.jsx
│   │   ├── NotFound.css
│   │   ├── NotFound.jsx
│   │   ├── ProductPage.css
│   │   ├── ProductPage.jsx
│   │   ├── Shop.css
│   │   └── Shop.jsx
│   ├── styles/
│   │   ├── App.css
│   │   └── Enter.css
│   ├── utils/
│   │   ├── categories.js
│   │   ├── format.js
│   │   └── products.js
│   ├── App.jsx
│   └── main.jsx
├── tools/
│   └── import-toptop-products.php
├── wordpress/
│   └── custom-products-endpoint.php
├── .env.example
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── ProductsContext.jsx
├── README.md
└── vite.config.js
```

## 7. Установка и запуск

### Требования
- WordPress
- Node.js
- MySQL

### Установка

1. Клонировать репозиторий:
   ```bash
   git clone [https://github.com/user/project.git](https://github.com/5b5c9f9f/-)
   ```
2. Перейти в папку проекта.
3. Установить зависимости:

   ```bash
   npm install
   ```



4. При необходимости скопировать `.env.example` в `.env`, указать адрес WordPress:

   ```env
   VITE_WP_PROXY_TARGET=http://localhost
   ```

5. Запустить WordPress с WooCommerce
6. Запустить фронтенд:

   ```bash
   npm run dev
   ```
7. Открыть в браузере http://localhost


## 8. Команда проекта

| Участник | Зона ответственности | GitHub |
|----------|---------------------|--------|
| Гордеев Никита Андеевич | Frontend, Tester | [Профиль](https://github.com/5b5c9f9f) |
| Танков Максим Андреевич  | БД, Tester | [Профиль](https://github.com/NAME-12345667) |
| Лыков Матвей Константинович | Backend, Tester | [Профиль](https://github.com/fakespc30) |

## Настройка WooCommerce API

Фронтенду нужны:

- `GET /wp-json/custom/v1/products` - товары, изображения, галереи, категории и вариации;
- `GET /wp-json/wc/store/v1/products/categories?per_page=100&hide_empty=false` - категории WooCommerce;
- `GET /wp-json/custom/v1/login` - авторизация;
- `GET /wp-json/custom/v1/registet` - регистрация. 

Код для пользовательского endpoint находится в [`PyNoMoreGoods/PyNoMoreGoods.php`](PyNoMoreGoods/PyNoMoreGoods.php). Его можно добавить в Code Snippets на WordPress-сайте. Или добавить как плагин воспользовавшись приложенной инструкцией.

Пример локального импортёра товаров из каталога TOPTOP находится в `tools/import-toptop-products.php`; он рассчитан на локальную установку WordPress в XAMPP.

## Проверки

```bash
npm run build
npx oxlint src --deny-warnings
```
