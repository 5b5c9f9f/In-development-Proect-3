import { useEffect, useState } from "react";
import "./ProductImage.css";

export default function ProductImage({
    src,
    alt = "",
    className = "",
    loading = "lazy",
}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (!src || failed) {
        return (
            <div
                className={`product-image-placeholder ${className}`.trim()}
                role="img"
                aria-label={alt || "Изображение товара"}
            >
                <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M24 12a3.5 3.5 0 1 1 3.5 3.5c-1.9 0-3.5 1.6-3.5 3.5v2.5" />
                    <path d="M8 36l16-12 16 12H8z" />
                </svg>
                <span>{alt || "JUST CLOTHES"}</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            loading={loading}
            onError={() => setFailed(true)}
        />
    );
}
