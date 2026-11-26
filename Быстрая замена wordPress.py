import json
from http.server import BaseHTTPRequestHandler, HTTPServer
import time

class SimpleAPI(BaseHTTPRequestHandler):

    def send_json(self, data):
        self.send_response(200)
        self.send_header("Content-type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        response_bytes = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.wfile.write(response_bytes)

    def do_GET(self):
        # 1. Эндпоинт для товаров (как было раньше)
        if self.path == "/wp-json/custom/v1/products":
            products = [
                {
                    "data": {
                        "id": 1,
                        "name": "Футболка из Pydroid",
                        "price": "1500",
                        "regular_price": "2000",
                        "sale_price": "1500",
                        "featured": True,
                    },
                    "categories": [{"slug": "clothes"}],
                    "image_url": "https://placehold.co",
                },
                {
                    "data": {
                        "id": 2,
                        "name": "Куртка из Pydroid",
                        "price": "4500",
                        "featured": False,
                    },
                    "categories": [{"slug": "clothes"}],
                    "image_url": "https://placehold.co",
                },
            ]
            time.sleep(1)
            self.send_json(products)
            

        # 2. Новый эндпоинт для Сайдбара
        elif self.path == "/wp-json/custom/v1/sidebar":
            sidebar_data = {
                "totalCount": 551,
                "menuItems": [
                    {
                        "name": "НОВИНКИ",
                        "slug": "new",
                        "count": 524,
                        "subItems": [
                            {
                                "name": "Одежда",
                                "slug": "new-clothes",
                                "count": 409,
                            },
                            {
                                "name": "Обувь",
                                "slug": "new-shoes",
                                "count": 67,
                            },
                            {
                                "name": "Аксессуары",
                                "slug": "new-accessories",
                                "count": 35,
                            },
                        ],
                    },
                    {
                        "name": "ХИТЫ ПРОДАЖ",
                        "slug": "hits",
                        "count": 46,
                        "subItems": [
                            {
                                "name": "Бестселлеры недели",
                                "slug": "hits-week",
                                "count": 20,
                            },
                            {
                                "name": "Топ по отзывам",
                                "slug": "hits-rating",
                                "count": 26,
                            },
                        ],
                    },
                    {
                        "name": "ОДЕЖДА",
                        "slug": "clothes",
                        "count": 1109,
                        "subItems": [
                            {
                                "name": "Платья и сарафаны",
                                "slug": "dresses",
                                "count": 412,
                            },
                            {
                                "name": "Топы и футболки",
                                "slug": "tops",
                                "count": 215,
                            },
                            {
                                "name": "Брюки и джинсы",
                                "slug": "pants",
                                "count": 198,
                            },
                            {
                                "name": "Верхняя одежда",
                                "slug": "outerwear",
                                "count": 180,
                            },
                        ],
                    },
                    {
                        "name": "ОБУВЬ",
                        "slug": "obuv",
                        "count": 199,
                        "subItems": [
                            {
                                "name": "Туфли и лоферы",
                                "slug": "shoes-flat",
                                "count": 84,
                            },
                            {
                                "name": "Кроссовки и кеды",
                                "slug": "sneakers",
                                "count": 65,
                            },
                            {
                                "name": "Ботильоны и сапоги",
                                "slug": "boots",
                                "count": 50,
                            },
                        ],
                    },
                    {
                        "name": "АКСЕССУАРЫ",
                        "slug": "accessories",
                        "count": 71,
                        "subItems": [
                            {
                                "name": "Сумки и клатчи",
                                "slug": "bags",
                                "count": 42,
                            },
                            {
                                "name": "Борщевик и их же с ними",
                                "slug": "redSoupPlant",
                                "count": 1,
                            },
                            {
                                "name": "Бижутерия",
                                "slug": "jewelry",
                                "count": 19,
                            },
                            {
                                "name": "Головные уборы",
                                "slug": "hats",
                                "count": 10,
                            },
                        ],
                    },
                    {
                        "name": "SALE",
                        "slug": "sale",
                        "count": 790,
                        "isRed": True,
                        "subItems": [
                            {
                                "name": "Одежда со скидкой",
                                "slug": "sale-clothes",
                                "count": 530,
                            },
                            {
                                "name": "Обувь со скидкой",
                                "slug": "sale-shoes",
                                "count": 180,
                            },
                        ],
                    },
                ],
            }
            self.send_json(sidebar_data)

        else:
            self.send_response(404)
            self.end_headers()


server = HTTPServer(("0.0.0.0", 8080), SimpleAPI)
print("Сервер запущен на порту 8080...")
server.serve_forever()
