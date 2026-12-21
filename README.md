# Just Clothes

Адаптивный headless интернет-магазин одежды, обуви и аксессуаров на React и WooCommerce.

## Возможности

- Каталог товаров и категорий из WooCommerce.
- Поиск, сортировка и фильтры по категориям.
- Карточки товаров с галереей изображений.
- Выбор размера и отображение наличия по вариациям WooCommerce.
- Корзина с количеством, выбранным размером и сохранением в `localStorage`.
- Адаптивная главная страница и мобильная навигация.

> Оформление заказа в текущей версии демонстрационное: оно не создаёт заказ в WooCommerce и не обрабатывает оплату.

## Технологии

- React 19
- React Router
- Vite
- WooCommerce REST API
- CSS

## Запуск локально

1. Установите зависимости:

   ```bash
   npm install
   ```

2. При необходимости скопируйте `.env.example` в `.env` и укажите адрес WordPress:

   ```env
   VITE_WP_PROXY_TARGET=http://localhost
   ```

3. Запустите WordPress с WooCommerce, затем фронтенд:

   ```bash
   npm run dev
   ```

Vite проксирует запросы `/wp-json` и `/wp-content` на WordPress. По умолчанию используется `http://localhost`.

## Настройка WooCommerce API

Фронтенду нужны:

- `GET /wp-json/custom/v1/products` — товары, изображения, галереи, категории и вариации;
- `GET /wp-json/wc/store/v1/products/categories?per_page=100&hide_empty=false` — категории WooCommerce.

Код для пользовательского endpoint находится в [`wordpress/custom-products-endpoint.php`](wordpress/custom-products-endpoint.php). Его можно добавить в Code Snippets на WordPress-сайте.

Пример локального импортёра товаров из каталога TOPTOP находится в `tools/import-toptop-products.php`; он рассчитан на локальную установку WordPress в XAMPP.

## Проверки

```bash
npm run build
npx oxlint src --deny-warnings
```
