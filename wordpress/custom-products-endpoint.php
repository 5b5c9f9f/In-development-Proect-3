<?php
/**
 * Public read-only product endpoint for the headless React storefront.
 * Add this snippet to Code Snippets on the WordPress site.
 */
add_action('rest_api_init', function () {
    register_rest_route('custom/v1', '/products', [
        'methods' => 'GET',
        'callback' => function () {
            $products = wc_get_products([
                'limit' => 100,
                'status' => 'publish',
            ]);
            $formatted_products = [];

            foreach ($products as $product) {
                $product_data = $product->get_data();
                $image_url = '';
                $image_id = $product->get_image_id();

                if ($image_id) {
                    $image_url = wp_get_attachment_image_url($image_id, 'full');
                }

                $gallery_urls = [];
                foreach ($product->get_gallery_image_ids() as $gallery_id) {
                    $gallery_url = wp_get_attachment_image_url($gallery_id, 'full');
                    if ($gallery_url) {
                        $gallery_urls[] = $gallery_url;
                    }
                }

                $variations = [];
                foreach ($product->get_children() as $variation_id) {
                    $variation = wc_get_product($variation_id);
                    if (!$variation || !$variation->is_type('variation')) {
                        continue;
                    }

                    $attributes = $variation->get_attributes();
                    $size = reset($attributes);

                    $variations[] = [
                        'id' => $variation->get_id(),
                        'size' => $size ?: '',
                        'sku' => $variation->get_sku(),
                        'price' => $variation->get_price(),
                        'regular_price' => $variation->get_regular_price(),
                        'sale_price' => $variation->get_sale_price(),
                        'stock_status' => $variation->get_stock_status(),
                        'stock_quantity' => $variation->get_stock_quantity(),
                        'manage_stock' => $variation->get_manage_stock(),
                    ];
                }

                $categories = [];
                $terms = wp_get_post_terms($product->get_id(), 'product_cat');
                foreach ($terms as $term) {
                    $categories[] = [
                        'id' => $term->term_id,
                        'name' => $term->name,
                        'slug' => $term->slug,
                        'parent' => $term->parent,
                    ];
                }

                $formatted_products[] = [
                    'data' => $product_data,
                    'image_url' => $image_url,
                    'gallery_urls' => $gallery_urls,
                    'product_type' => $product->get_type(),
                    'variations' => $variations,
                    'categories' => $categories,
                ];
            }

            return $formatted_products;
        },
        'permission_callback' => '__return_true',
    ]);
});
