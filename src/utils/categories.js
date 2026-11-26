import { getCategoryLabel } from "../api/wordpress";

/**
 * Собирает дерево категорий из ответа Store API и товаров.
 * Счётчики считаются по товарам, включая дочерние категории.
 */
export function buildCategoryTree(categories = [], products = []) {
    const byId = new Map();
    const bySlug = new Map();

    const ensure = (raw = {}) => {
        const id = raw.id ?? raw.term_id ?? raw.slug;
        const slug = raw.slug || String(id);

        if (bySlug.has(slug)) return bySlug.get(slug);

        const item = {
            id,
            slug,
            name: getCategoryLabel(slug, raw.name),
            parentId: Number(raw.parentId ?? raw.parent ?? raw.parent_id ?? 0),
            count: 0,
            apiCount: Number(raw.count) || 0,
            children: [],
        };

        byId.set(id, item);
        bySlug.set(slug, item);
        return item;
    };

    categories.forEach(ensure);
    products.forEach((product) => {
        (product.categories || []).forEach(ensure);
    });

    const roots = [];

    byId.forEach((item) => {
        const parent = item.parentId ? byId.get(item.parentId) : null;

        if (parent && parent !== item) {
            parent.children.push(item);
        } else {
            roots.push(item);
        }
    });

    const collectDescendants = (item, result = []) => {
        result.push(item);
        item.children.forEach((child) => collectDescendants(child, result));
        return result;
    };

    byId.forEach((item) => {
        const categoryIds = new Set(
            collectDescendants(item).map((category) => category.id),
        );

        const count = products.filter((product) =>
            (product.categories || []).some((category) =>
                categoryIds.has(category.id),
            ),
        ).length;

        item.count = products.length > 0 ? count : item.apiCount;
    });

    const sortItems = (items) =>
        items.sort(
            (a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"),
        );

    sortItems(roots);
    byId.forEach((item) => sortItems(item.children));

    return { roots, byId, bySlug };
}

export function getDescendantSlugs(slug, tree) {
    const item = tree?.bySlug?.get(slug);
    if (!item) return [slug];

    const result = [];
    const walk = (node) => {
        result.push(node.slug);
        node.children.forEach(walk);
    };

    walk(item);
    return result;
}

export function getCategoryCount(slug, tree) {
    return tree?.bySlug?.get(slug)?.count ?? 0;
}

const SPECIAL_TITLES = {
    all: "Каталог",
    new: "Новинки",
    sale: "Sale",
    hits: "Хиты продаж",
};

export function getCategoryTitle(slug, tree) {
    if (SPECIAL_TITLES[slug]) return SPECIAL_TITLES[slug];
    return tree?.bySlug?.get(slug)?.name || "Каталог";
}
