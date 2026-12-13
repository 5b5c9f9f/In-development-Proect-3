import json
import time
from http.server import BaseHTTPRequestHandler, HTTPServer


class SimpleAPI(BaseHTTPRequestHandler):

    def send_json(self, data, status=200):
        self.send_response(status)
        self.send_header("Content-type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.end_headers()
        response_bytes = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.wfile.write(response_bytes)

    def do_OPTIONS(self):
        self.send_json({})

    def do_GET(self):
        # 1. Эндпоинт для товаров (соответствует fetchProducts в wordpress.js)
        if self.path.startswith("/wp-json/custom/v1/products"):
            products = [
                {
                    "data": {
                        "id": 1,
                        "name": "Футболка из Pydroid",
                        "slug": "futbolka-pydroid",
                        "price": "1500",
                        "regular_price": "2000",
                        "sale_price": "1500",
                        "featured": True,
                        "stock_status": "instock",
                        "date_created": "2026-12-01T10:00:00",
                        "total_sales": 45,
                        "average_rating": "4.8",
                        "review_count": 12,
                    },
                    "categories": [
                        {"id": 1, "name": "ОДЕЖДА", "slug": "clothes"},
                        {"id": 12, "name": "Топы и футболки", "slug": "tops"},
                    ],
                    "image_url": "https://placehold.co",
                },
                {
                    "data": {
                        "id": 2,
                        "name": "Куртка из Pydroid",
                        "slug": "kurtka-pydroid",
                        "price": "4500",
                        "regular_price": "4500",
                        "sale_price": None,
                        "featured": False,
                        "stock_status": "instock",
                        "date_created": "2026-11-20T14:30:00",
                        "total_sales": 18,
                        "average_rating": "4.5",
                        "review_count": 4,
                    },
                    "categories": [
                        {"id": 1, "name": "ОДЕЖДА", "slug": "clothes"},
                        {"id": 14, "name": "Верхняя одежда", "slug": "outerwear"},
                    ],
                    "image_url": "https://placehold.co",
                },
            ]
            time.sleep(0.3)
            self.send_json(products)

        # 2. Эндпоинт для категорий (соответствует fetchCategories в wordpress.js)
        elif self.path.startswith("/wp-json/wc/store/v1/products/categories"):
            categories_data = [
                {"id": 1, "name": "ОДЕЖДА", "slug": "clothes", "parent": 0, "count": 2},
                {"id": 11, "name": "Платья и сарафаны", "slug": "dresses", "parent": 1, "count": 0},
                {"id": 12, "name": "Топы и футболки", "slug": "tops", "parent": 1, "count": 1},
                {"id": 13, "name": "Брюки и джинсы", "slug": "pants", "parent": 1, "count": 0},
                {"id": 14, "name": "Верхняя одежда", "slug": "outerwear", "parent": 1, "count": 1},
                {"id": 2, "name": "ОБУВЬ", "slug": "obuv", "parent": 0, "count": 0},
                {"id": 21, "name": "Туфли и лоферы", "slug": "shoes-flat", "parent": 2, "count": 0},
                {"id": 22, "name": "Кроссовки и кеды", "slug": "sneakers", "parent": 2, "count": 0},
                {"id": 3, "name": "АКСЕССУАРЫ", "slug": "accessories", "parent": 0, "count": 0},
                {"id": 31, "name": "Сумки и клатчи", "slug": "bags", "parent": 3, "count": 0},
            ]
            self.send_json(categories_data)

        else:
            self.send_json({"code": "rest_no_route", "message": "Маршрут не найден"}, status=404)


if __name__ == "__main__":
    server = HTTPServer(("0.0.0.0", 8080), SimpleAPI)
    print("Сервер запущен на http://127.0.0.1:8080 ...")
    server.serve_forever()
