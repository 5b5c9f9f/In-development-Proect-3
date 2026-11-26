import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    fetchCategories,
    fetchProducts,
    getApiErrorMessage,
} from "../api/wordpress";
import { buildCategoryTree } from "../utils/categories";
import { compareNewest, comparePopularity } from "../utils/products";

const ProductsContext = createContext(null);
const CATEGORIES_CACHE_KEY = "jc_categories_cache_v1";

function readCachedCategories() {
    try {
        const raw = localStorage.getItem(CATEGORIES_CACHE_KEY);
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function markProducts(products) {
    const newest = [...products].sort(compareNewest).slice(0, 8);
    const popular = [...products].sort(comparePopularity).slice(0, 8);

    const newIds = new Set(newest.map((product) => product.id));
    const hitIds = new Set(popular.map((product) => product.id));

    return products.map((product) => ({
        ...product,
        isNew: product.featured || newIds.has(product.id),
        isHit: hitIds.has(product.id),
    }));
}

export function ProductsProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(readCachedCategories);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        const currentRequest = ++requestId.current;
        setLoading(true);
        setError(null);

        const [productsResult, categoriesResult] = await Promise.allSettled([
            fetchProducts(),
            fetchCategories(),
        ]);

        if (currentRequest !== requestId.current) return;

        if (categoriesResult.status === "fulfilled") {
            const nextCategories = categoriesResult.value;
            setCategories(nextCategories);
            try {
                localStorage.setItem(
                    CATEGORIES_CACHE_KEY,
                    JSON.stringify(nextCategories),
                );
            } catch {
                // Игнорируем ошибки хранилища
            }
        }

        if (productsResult.status === "rejected") {
            setProducts([]);
            setError(getApiErrorMessage(productsResult.reason));
            setLoading(false);
            return;
        }

        setProducts(markProducts(productsResult.value));
        setLoading(false);
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const tree = useMemo(
        () => buildCategoryTree(categories, products),
        [categories, products],
    );

    const value = useMemo(
        () => ({
            products,
            categories,
            tree,
            loading,
            error,
            reload: load,
        }),
        [products, categories, tree, loading, error, load],
    );

    return (
        <ProductsContext.Provider value={value}>
            {children}
        </ProductsContext.Provider>
    );
}

export function useProducts() {
    const context = useContext(ProductsContext);

    if (!context) {
        throw new Error(
            "useProducts должен использоваться внутри ProductsProvider",
        );
    }

    return context;
}
