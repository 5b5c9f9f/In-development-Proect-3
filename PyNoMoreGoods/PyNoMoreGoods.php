<?php
/**
 * Plugin Name: PyNoMoreGoods
 * Description: АД аптер формата WooCommerce для фронтента.
 * Version: 1.0.0
 * Author: Твоё имя
 * Requires Plugins: woocommerce
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    register_rest_route('custom/v1', '/products', array(
        'methods'             => 'GET',
        'callback'            => 'get_real_woocommerce_products',
        'permission_callback' => '__return_true',
    ));
});

function get_real_woocommerce_products() {
    if (!class_exists('WooCommerce')) {
        return new WP_Error('no_woocommerce', 'Плагин WooCommerce не активирован', array('status' => 500));
    }

    $wc_products = wc_get_products(array(
        'status' => 'publish',
        'limit'  => -1,
    ));

    $result = array();

    foreach ($wc_products as $product) {
        $categories = array();
        $term_ids = $product->get_category_ids();
        
        foreach ($term_ids as $term_id) {
            $term = get_term($term_id, 'product_cat');
            if ($term && !is_wp_error($term)) {
                $categories[] = array(
                    'id'   => $term->term_id,
                    'name' => $term->name,
                    'slug' => $term->slug,
                );
            }
        }

        $image_id  = $product->get_image_id();
        $image_url = $image_id ? wp_get_attachment_image_url($image_id, 'full') : 'https://placehold.co';

        $sale_price = $product->get_sale_price();
        $sale_price = ($sale_price !== '') ? (string) $sale_price : null;

        $result[] = array(
            'data' => array(
                'id'             => $product->get_id(),
                'name'           => $product->get_name(),
                'slug'           => $product->get_slug(),
                'price'          => (string) $product->get_price(),
                'regular_price'  => (string) $product->get_regular_price(),
                'sale_price'     => $sale_price,
                'featured'       => $product->is_featured(),
                'stock_status'   => $product->get_stock_status(),
                'date_created'   => $product->get_date_created() ? $product->get_date_created()->date('Y-m-d\TH:i:s') : '',
                'total_sales'    => (int) $product->get_total_sales(),
                'average_rating' => (string) $product->get_average_rating(),
                'review_count'   => (int) $product->get_review_count(),
            ),
            'categories' => $categories,
            'image_url'  => $image_url,
        );
    }

    return rest_ensure_response($result);
}