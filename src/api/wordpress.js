import axios from "axios";

const API_BASE = (import.meta.env.VITE_WP_API_URL || "/wp-json").replace(
    /\/$/,
    "",
);


const WP_ORIGIN = (import.meta.env.VITE_WP_ORIGIN || "").replace(/\/$/, "");

const api = axios.create({
    baseURL: API_BASE,
    timeout: 20000,
    headers: {
        Accept: "application/json",
    },
});

/* const CATEGORY_LABELS = {
    clothes: "Одежда",
    obuv: "Обувь",
    accessories: "Аксессуары",
    sale: "Sale",
    hits: "Хиты продаж",
    "hits-week": "Хиты недели",
    "hits-rating": "По рейтингу",
    pants: "Брюки и джинсы",
    dresses: "Платья и сарафаны",
    outerwear: "Верхняя одежда",
    tops: "Топы и майки",
    boots: "Ботинки",
    sneakers: "Кроссовки и кеды",
    "shoes-flat": "Обувь без каблука",
    jewelry: "Украшения",
    hats: "Головные уборы",
    bags: "Сумки и рюкзаки",
    "sale-shoes": "Обувь со скидкой",
    "sale-clothes": "Одежда со скидкой",
    misc: "Разное",
}; */

export function getCategoryLabel(slug, fallbackName = "") {
    return fallbackName || CATEGORY_LABELS[slug] || slug || "Без категории";
}

export function resolveImageUrl(url) {
    if (!url) return "";

    const normalized = String(url).replace(
        /^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
        "http://$1$2",
    );

    if (!WP_ORIGIN) {
        return normalized.replace(
            /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/i,
            "",
        );
    }

    return normalized.replace(
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/i,
        WP_ORIGIN,
    );
}

function parsePrice(value) {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(String(value).replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
}

function parseDate(value) {
    if (!value) return null;

    if (typeof value === "object" && value.date) {
        return parseDate(value.date);
    }

    const normalized = String(value).replace(" ", "T");
    const date = new Date(
        /z$/i.test(normalized) || /[+-]\d{2}:\d{2}$/.test(normalized)
            ? normalized
            : `${normalized}Z`,
    );

    return Number.isNaN(date.getTime()) ? null : date;
}

function decodeSlug(value) {
    const raw = String(value || "");
    try {
        return decodeURIComponent(raw);
    } catch {
        return raw;
    }
}

export function normalizeCategory(raw = {}) {
    const slug = decodeSlug(raw.slug || String(raw.id ?? ""));
    return {
        id: raw.id ?? raw.term_id ?? slug,
        name: getCategoryLabel(slug, raw.name),
        slug,
        parentId: Number(raw.parent ?? raw.parent_id ?? 0),
        count: Number(raw.count) || 0,
    };
}

export function normalizeProduct(raw = {}) {
    const data = raw.data || raw || {};
    const categories = (
        Array.isArray(raw.categories)
            ? raw.categories
            : Array.isArray(data.categories)
              ? data.categories
              : []
    ).map(normalizeCategory);

    const price = parsePrice(data.price);
    const regularPrice = parsePrice(data.regular_price);
    const salePrice = parsePrice(data.sale_price);
    const isOnSale =
        salePrice !== null &&
        regularPrice !== null &&
        salePrice < regularPrice &&
        (price === null || salePrice <= price);

    const effectivePrice = price ?? salePrice ?? regularPrice;
    const stockStatus = data.stock_status || "instock";
    const gallerySource = Array.isArray(raw.gallery_urls)
        ? raw.gallery_urls
        : Array.isArray(raw.images)
          ? raw.images
          : Array.isArray(data.images)
            ? data.images
            : [];
    const galleryImages = gallerySource
        .map((image) =>
            typeof image === "string" ? image : image?.src || image?.url || "",
        )
        .filter(Boolean)
        .map(resolveImageUrl);
    const image = resolveImageUrl(
        raw.image_url || data.image_url || galleryImages[0] || "",
    );
    const images = [
        ...new Set([image, ...galleryImages].filter(Boolean)),
    ];
    const variations = Array.isArray(raw.variations)
        ? raw.variations
              .map((variation) => {
                  const variationPrice = parsePrice(variation.price);
                  const variationRegularPrice =
                      parsePrice(variation.regular_price) ?? variationPrice;
                  const variationStockStatus =
                      variation.stock_status || "instock";
                  return {
                      id: variation.id,
                      size: String(variation.size || "").trim(),
                      sku: variation.sku || "",
                      price: variationPrice,
                      regularPrice: variationRegularPrice,
                      salePrice: parsePrice(variation.sale_price),
                      stockStatus: variationStockStatus,
                      inStock:
                          variationStockStatus === "instock" ||
                          variationStockStatus === "onbackorder",
                      stockQuantity:
                          variation.stock_quantity === null ||
                          variation.stock_quantity === undefined
                              ? null
                              : Number(variation.stock_quantity),
                      manageStock: Boolean(variation.manage_stock),
                  };
              })
              .filter((variation) => variation.id !== undefined && variation.size)
        : [];

    return {
        id: data.id,
        name: data.name || "Товар без названия",
        slug: data.slug || "",
        description: data.description || "",
        shortDescription: data.short_description || "",
        sku: data.sku || "",
        price: effectivePrice,
        regularPrice: regularPrice ?? effectivePrice,
        salePrice,
        isOnSale,
        featured: Boolean(data.featured),
        categories,
        categoryNames: categories.map((category) => category.name),
        image,
        images,
        dateCreated: parseDate(data.date_created),
        totalSales: Number(data.total_sales) || 0,
        averageRating: Number(data.average_rating) || 0,
        reviewCount: Number(data.review_count) || 0,
        stockStatus,
        inStock: stockStatus === "instock" || stockStatus === "onbackorder",
        stockQuantity:
            data.stock_quantity === null || data.stock_quantity === undefined
                ? null
                : Number(data.stock_quantity),
        manageStock: Boolean(data.manage_stock),
        weight: data.weight || "",
        dimensions:
            data.length || data.width || data.height
                ? {
                      length: data.length || "",
                      width: data.width || "",
                      height: data.height || "",
                  }
                : null,
        attributes: Array.isArray(data.attributes)
            ? data.attributes.map((attribute) => ({
                  id: attribute.id,
                  name: attribute.name || "",
                  options: Array.isArray(attribute.options)
                      ? attribute.options
                      : [],
              }))
              : [],
        productType: raw.product_type || data.type || "simple",
        variations,
        isNew: false,
        isHit: false,
    };
}

export async function fetchProducts() {
    const response = await api.get("/custom/v1/products");

    if (!Array.isArray(response.data)) {
        throw new Error("Сервер вернул товары в неизвестном формате.");
    }

    return response.data
        .map(normalizeProduct)
        .filter((product) => product.id !== undefined && product.id !== null);
}

export async function fetchCategories() {
    const response = await api.get("/wc/store/v1/products/categories", {
        params: {
            per_page: 100,
            hide_empty: false,
        },
    });

    if (!Array.isArray(response.data)) return [];

    return response.data.map(normalizeCategory);
}

export function getApiErrorMessage(error) {
    if (error?.code === "ECONNABORTED") {
        return "Сервер долго не отвечает. Проверьте, что WordPress и WooCommerce запущены.";
    }

    if (error?.response) {
        return `Сервер вернул ошибку ${error.response.status}. Проверьте настройки WordPress и WooCommerce.`;
    }

    return "Не удалось загрузить товары с локального сервера. Проверьте, что WordPress и WooCommerce запущены, и попробуйте ещё раз.";
}
