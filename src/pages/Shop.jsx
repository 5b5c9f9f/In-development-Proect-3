import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";

export default function Shop() {
    const [searchParams] = useSearchParams();
    const currentCategory = searchParams.get("category") || "all";

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const WP_URL = "http://localhost";

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const res = await axios.get(
                    `${WP_URL}/wp-json/custom/v1/products`,
                );

                if (res && Array.isArray(res.data)) {
                    setProducts(res.data);
                    setError(null);
                } else {
                    setError("Не удалось распознать формат товаров.");
                }
            } catch (err) {
                console.error("Ошибка API:", err);
                setError("Не удалось загрузить товары с локального сервера.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const productsArray = Array.isArray(products) ? products : [];

    const filteredProducts = productsArray.filter((product) => {
        if (!product) return false;
        const productData = product.data || {};

        if (!currentCategory || currentCategory === "all") return true;

        if (currentCategory === "sale" || currentCategory.startsWith("sale-")) {
            return !!productData.sale_price;
        }

        if (currentCategory === "new" || currentCategory.startsWith("new-")) {
            if (currentCategory === "new") return productData.featured;
            const realSlug = currentCategory.replace("new-", "");
            if (product.categories && Array.isArray(product.categories)) {
                return product.categories.some((cat) => cat.slug === realSlug);
            }
        }

        if (product.categories && Array.isArray(product.categories)) {
            return product.categories.some(
                (cat) => cat.slug === currentCategory,
            );
        }

        return false;
    });

    if (loading)
        return <div style={{ padding: "20px" }}>Загрузка товаров...</div>;
    if (error)
        return <div style={{ padding: "20px", color: "red" }}>{error}</div>;

    return (
        <div className="shop-container">
            <Sidebar />

            <div className="catalog-content">
                <h2
                    style={{
                        fontSize: "24px",
                        fontWeight: "500",
                        marginBottom: "20px",
                        textTransform: "uppercase",
                    }}
                >
                    Каталог
                </h2>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fill, minmax(240px, 1fr))",
                        gap: "30px",
                    }}
                >
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map((product) => {
                            if (!product) return null;
                            const data = product.data || {};

                            let rawUrl = product.image_url;
                            let imageUrl = "https://placehold.co";
                            if (rawUrl) {
                                imageUrl = rawUrl.replace(
                                    "https://localhost",
                                    "http://localhost",
                                );
                            }

                            const isSale = !!data.sale_price;

                            return (
                                <div
                                    key={data.id || Math.random()}
                                    className="product-card"
                                    style={{
                                        cursor: "pointer",
                                        position: "relative",
                                    }}
                                >
                                    <div
                                        style={{
                                            width: "100%",
                                            height: "340px",
                                            overflow: "hidden",
                                            backgroundColor: "#f5f5f5",
                                        }}
                                    >
                                        <img
                                            src={imageUrl}
                                            alt={data.name}
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </div>

                                    {isSale && (
                                        <span
                                            style={{
                                                position: "absolute",
                                                top: "10px",
                                                left: "10px",
                                                backgroundColor: "#e04444",
                                                color: "#fff",
                                                padding: "4px 8px",
                                                fontSize: "11px",
                                                fontWeight: "bold",
                                                borderRadius: "3px",
                                            }}
                                        >
                                            SALE
                                        </span>
                                    )}

                                    <h3
                                        style={{
                                            fontSize: "14px",
                                            margin: "12px 0 6px 0",
                                            fontWeight: "400",
                                            color: "#333",
                                        }}
                                    >
                                        {data.name}
                                    </h3>

                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                        }}
                                    >
                                        {isSale ? (
                                            <>
                                                <span
                                                    style={{
                                                        fontWeight: "600",
                                                        fontSize: "15px",
                                                        color: "#e04444",
                                                    }}
                                                >
                                                    {data.price} руб.
                                                </span>
                                                <span
                                                    style={{
                                                        textDecoration:
                                                            "line-through",
                                                        fontSize: "13px",
                                                        color: "#aaa",
                                                    }}
                                                >
                                                    {data.regular_price} руб.
                                                </span>
                                            </>
                                        ) : (
                                            <span
                                                style={{
                                                    fontWeight: "600",
                                                    fontSize: "15px",
                                                    color: "#000",
                                                }}
                                            >
                                                {data.price
                                                    ? `${data.price} руб.`
                                                    : "Цена не указана"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p>В этой категории товаров пока не найдено.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
