<?php
/**
 * Plugin Name: PyNoMoreGoods
 * Description: АД аптер формата WooCommerce для фронтента.
 * Version: 1.0.1
 * Author: Твоё имя
 * Requires Plugins: woocommerce
 */

if (!defined('ABSPATH')) {
    exit;
}






// Регистрация маршрутов
add_action('rest_api_init', function () {
    register_rest_route('custom/v1', '/register', array(
        'methods'             => 'POST',
        'callback'            => 'custom_shop_register_user',
        'permission_callback' => '__return_true',
    ));

    register_rest_route('custom/v1', '/login', array(
        'methods'             => 'POST',
        'callback'            => 'custom_shop_login_user',
        'permission_callback' => '__return_true',
    ));

    register_rest_route('custom/v1', '/products', array(
        'methods'             => 'GET',
        'callback'            => 'get_real_woocommerce_products',
        'permission_callback' => '__return_true',
    ));
});

//Регистрация
function custom_shop_register_user(WP_REST_Request $request) {
    $params   = $request->get_json_params();
    $username = sanitize_user($params['username'] ?? '');
    $email    = sanitize_email($params['email'] ?? '');
    $password = $params['password'] ?? '';
    
    //проверки того, что надо
    if (empty($username) || empty($email) || empty($password)) return new WP_Error('MISSING_REQUIRED_FIELDS', 'Не все обязательные поля заполнены', array('status' => 400));
    if (username_exists($username)) return new WP_Error('USERNAME_ALREADY_EXISTS', 'Имя пользователя занято', array('status' => 400));
    if (email_exists($email)) return new WP_Error('EMAIL_ALREADY_EXISTS', 'Почта уже зарегистрирована', array('status' => 400));


    $user_id = wp_create_user($username, $password, $email); //официальное создание пользователя в wordPress
    if (is_wp_error($user_id)) return new WP_Error('WORDPRESS_ERROR', $user_id->get_error_message(), array('status' => 400));

    
    $user = new WP_User($user_id);

    //Выдача правильной роли
    $role_ = get_role('customer');
    if (!($role_ instanceof WP_Role)) $user->set_role($role_->name);

    //Авто-Авторизация
    wp_set_current_user($user_id);
    wp_set_auth_cookie($user_id, true);

    return rest_ensure_response(array(
        'success' => true,
        'user'    => array(
            'id'       => $user->ID,
            'username' => $user->user_login,
            'email'    => $user->user_email,
        ),
    ));
}

//Авторизация
function custom_shop_login_user(WP_REST_Request $request) {
    $params   = $request->get_json_params();
    $login    = sanitize_text_field($params['email'] ?? '');
    $password = $params['password'] ?? '';

    if (empty($login) || empty($password)) return new WP_Error('MISSING_REQUIRED_FIELDS', 'Введите логин и пароль', array('status' => 400));

    // Проверка логина и пароля
    $user = wp_signon(array(
        'user_login'    => $login,
        'user_password' => $password,
        'remember'      => true,
    ), is_ssl());

    if (is_wp_error($user)) return new WP_Error('INVALID_LOGIN_OR_PASSWORD ', 'Неверный логин или пароль (' . $user->get_error_message() . ')', array('status' => 401));
    return rest_ensure_response(array(
        'success' => true,
        'user'    => array(
            'id'       => $user->ID,
            'username' => $user->user_login,
            'email'    => $user->user_email,
        ),
    ));
}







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