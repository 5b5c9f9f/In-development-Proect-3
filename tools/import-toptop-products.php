<?php
/**
 * Imports a curated set of TOPTOP products into local WooCommerce.
 * Run from PowerShell:
 *   C:\xampp\php\php.exe tools\import-toptop-products.php
 */
define('WP_USE_THEMES', false);
require 'C:/xampp/htdocs/wp-load.php';

if (!class_exists('WooCommerce')) {
    fwrite(STDERR, "WooCommerce is not active.\n");
    exit(1);
}

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$products = [
    [
        'slug' => 'plate-maksi-s-otkrytymi-plechami-toptop-126603',
        'category_ids' => [16, 20],
    ],
    [
        'slug' => 'top-v-siluete-halter-toptop-korichnevyiy-123877',
        'category_ids' => [16, 21],
    ],
    [
        'slug' => 'palto-pritalennoe-s-shirokimi-plechami-toptop-tt04119738820-seryiy-melanj-124586',
        'category_ids' => [16, 23],
    ],
    [
        'slug' => 'djinsy-s-vyshivkoiy-toptop-tt03619878620-siniiy-124474',
        'category_ids' => [16, 22],
    ],
    [
        'slug' => 'krossovki-iz-naturalnoiy-koji-i-zamshi-lera-nena-korichnevyiy-123748',
        'category_ids' => [18, 25],
    ],
    [
        'slug' => 'kojanye-botinki-s-cvetnym-kantom-lera-nena-1-124312',
        'category_ids' => [18, 29],
    ],
    [
        'slug' => 'sumka-iz-ekokoji-lera-nena-unreal-11-118025',
        'category_ids' => [19, 30],
    ],
    [
        'slug' => 'kepka-s-mehom-toptop-tt61219824701-korichnevyiy-s-printom-124435',
        'category_ids' => [19, 32],
    ],
];

function toptop_fetch_product($slug) {
    $url = 'https://toptop.ru/products/' . rawurlencode($slug);
    $response = wp_remote_get($url, [
        'timeout' => 45,
        'redirection' => 5,
        'user-agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    ]);
    if (is_wp_error($response)) {
        return new WP_Error('toptop_fetch', $response->get_error_message());
    }
    if (wp_remote_retrieve_response_code($response) !== 200) {
        return new WP_Error('toptop_http', 'HTTP ' . wp_remote_retrieve_response_code($response));
    }
    $html = wp_remote_retrieve_body($response);
    if (!preg_match('/<script[^>]*type=.application\/json.[^>]*id=.requestContext.[^>]*>(.*?)<\/script>/s', $html, $matches)) {
        return new WP_Error('toptop_context', 'Product data was not found in the page.');
    }
    $data = json_decode($matches[1], true);
    $product_card = $data['pageModel']['context']['productCard'] ?? [];
    $variant = $product_card['mainVariant'] ?? null;
    if (!$variant || empty($variant['name'])) {
        return new WP_Error('toptop_product', 'Product details are missing.');
    }
    return [$variant, $url, $product_card['groupingCharacteristics'] ?? []];
}

function toptop_find_attachment($source_url) {
    $ids = get_posts([
        'post_type' => 'attachment',
        'post_status' => 'inherit',
        'fields' => 'ids',
        'posts_per_page' => 1,
        'meta_key' => '_toptop_source_url',
        'meta_value' => $source_url,
        'no_found_rows' => true,
    ]);
    return $ids ? (int) $ids[0] : 0;
}

function toptop_sideload_image($source_url, $product_id, $alt) {
    $existing_id = toptop_find_attachment($source_url);
    if ($existing_id) {
        return $existing_id;
    }

    $optimized_url = preg_replace('~/orig$~', '/x1280', $source_url);
    foreach (array_unique([$optimized_url, $source_url]) as $download_url) {
        $temporary_file = download_url($download_url, 60);
        if (is_wp_error($temporary_file)) {
            continue;
        }
        $file_array = [
            'name' => 'toptop-' . substr(md5($source_url), 0, 12) . '.jpg',
            'tmp_name' => $temporary_file,
        ];
        $attachment_id = media_handle_sideload($file_array, $product_id, $alt);
        if (!is_wp_error($attachment_id)) {
            update_post_meta($attachment_id, '_toptop_source_url', $source_url);
            if ($alt) {
                update_post_meta($attachment_id, '_wp_attachment_image_alt', sanitize_text_field($alt));
            }
            return (int) $attachment_id;
        }
        if (file_exists($temporary_file)) {
            @unlink($temporary_file);
        }
    }
    return new WP_Error('toptop_image', 'Could not download or attach image: ' . $source_url);
}

function toptop_characteristic($variant, $title) {
    foreach ($variant['characteristics'] ?? [] as $characteristic) {
        if (($characteristic['title'] ?? '') === $title) {
            return trim((string) ($characteristic['value'] ?? ''));
        }
    }
    return '';
}

function toptop_size_options($grouping) {
    foreach ($grouping as $group) {
        if (($group['title'] ?? '') !== 'Размер') {
            continue;
        }
        $values = [];
        foreach ($group['values'] ?? [] as $value) {
            if (!empty($value['value'])) {
                $values[] = [
                    'value' => sanitize_text_field($value['value']),
                    'available' => ($value['status'] ?? '') === 'AVAILABLE',
                ];
            }
        }
        $unique = [];
        foreach ($values as $size) {
            $unique[$size['value']] = $size;
        }
        return array_values($unique);
    }
    return [];
}

function toptop_html_description($variant) {
    $description = trim((string) ($variant['description'] ?? ''));
    $composition = toptop_characteristic($variant, 'Состав');
    $care = toptop_characteristic($variant, 'Уход');
    $html = '';
    if ($description !== '') {
        $html .= '<p>' . nl2br(esc_html($description)) . '</p>';
    }
    if ($composition !== '') {
        $html .= '<h3>Состав и материалы</h3><p>' . nl2br(esc_html($composition)) . '</p>';
    }
    if ($care !== '') {
        $html .= '<h3>Уход</h3><p>' . nl2br(esc_html($care)) . '</p>';
    }
    return $html;
}

$report = [];
foreach ($products as $entry) {
    $slug = $entry['slug'];
    $fetched = toptop_fetch_product($slug);
    if (is_wp_error($fetched)) {
        $report[] = ['slug' => $slug, 'status' => 'error', 'message' => $fetched->get_error_message()];
        continue;
    }

    [$variant, $source_url, $grouping] = $fetched;
    $sku = sanitize_text_field($variant['sku'] ?? '');
    $price = wc_format_decimal($variant['finalPrice'] ?? '');
    $sizes = toptop_size_options($grouping);
    $is_variable = count($sizes) > 0;
    if (!$sku || $price === '' || (float) $price <= 0) {
        $report[] = ['slug' => $slug, 'status' => 'error', 'message' => 'Missing SKU or price.'];
        continue;
    }

    $product_id = wc_get_product_id_by_sku($sku);
    $product = $product_id ? wc_get_product($product_id) : new WC_Product_Simple();
    if (!$product) {
        $report[] = ['slug' => $slug, 'status' => 'error', 'message' => 'Could not load WooCommerce product.'];
        continue;
    }

    $product->set_name(sanitize_text_field($variant['name']));
    $product->set_sku($sku);
    $product->set_status('draft');
    $product->set_catalog_visibility('visible');
    $product->set_regular_price($is_variable ? '' : $price);
    $product->set_sale_price('');
    $product->set_price($is_variable ? '' : $price);
    $product->set_description(toptop_html_description($variant));
    $product->set_short_description(esc_html(trim((string) ($variant['description'] ?? ''))));
    $product->set_virtual(false);
    $product->set_downloadable(false);
    $product->set_manage_stock(false);
    $product->set_stock_status('instock');
    $valid_categories = array_values(array_filter(array_map('absint', $entry['category_ids']), function ($term_id) {
        return term_exists($term_id, 'product_cat');
    }));
    $product->set_category_ids($valid_categories);
    $product_id = $product->save();

    if ($is_variable) {
        wp_set_object_terms($product_id, 'variable', 'product_type');
        $product = wc_get_product($product_id);
    }

    $color = toptop_characteristic($variant, 'Цвет');
    $composition = toptop_characteristic($variant, 'Состав');
    $attributes = [];
    foreach ([
        'Цвет' => $color ? [$color] : [],
        'Размер' => array_column($sizes, 'value'),
        'Состав' => $composition ? [$composition] : [],
    ] as $name => $options) {
        if (!$options) {
            continue;
        }
        $attribute = new WC_Product_Attribute();
        $attribute->set_name($name);
        $attribute->set_options($options);
        $attribute->set_visible(true);
        $attribute->set_variation($is_variable && $name === 'Размер');
        $attribute->set_position(count($attributes));
        $attributes[] = $attribute;
    }
    $product->set_attributes($attributes);
    $product->update_meta_data('_toptop_source_url', esc_url_raw($source_url));
    $product->update_meta_data('_toptop_imported_at', current_time('mysql'));
    $product->save();

    $existing_variations = [];
    if ($is_variable) {
        foreach ($product->get_children() as $child_id) {
            $child = wc_get_product($child_id);
            if (!$child || !$child->is_type('variation')) {
                continue;
            }
            $child_attributes = $child->get_attributes();
            $child_size = $child_attributes[sanitize_title('Размер')] ?? '';
            if ($child_size !== '') {
                $existing_variations[$child_size] = $child;
            }
        }

        foreach ($sizes as $size) {
            $size_value = $size['value'];
            $variation = $existing_variations[$size_value] ?? new WC_Product_Variation();
            $variation->set_parent_id($product_id);
            $variation->set_attributes([sanitize_title('Размер') => $size_value]);
            $variation->set_regular_price($price);
            $variation->set_sale_price('');
            $variation->set_status('publish');
            $variation->set_virtual(false);

            if (!$variation->get_id()) {
                $variation_sku = $sku . '-' . strtoupper(sanitize_title($size_value));
                if (!wc_get_product_id_by_sku($variation_sku)) {
                    $variation->set_sku($variation_sku);
                }
            }

            // Keep any inventory quantity managed by the store owner.
            if (!$variation->get_manage_stock()) {
                $variation->set_stock_status($size['available'] ? 'instock' : 'outofstock');
            }
            $variation->save();
        }
    }

    $gallery_ids = [];
    $image_errors = [];
    $image_items = array_slice($variant['mediaItems'] ?? [], 0, 6);
    foreach ($image_items as $index => $item) {
        $image_url = $item['payload']['filePath'] ?? '';
        if (!$image_url) {
            continue;
        }
        $alt = sanitize_text_field($item['alt'] ?? $variant['name']);
        $attachment_id = toptop_sideload_image($image_url, $product_id, $alt);
        if (is_wp_error($attachment_id)) {
            $image_errors[] = $attachment_id->get_error_message();
            continue;
        }
        if (!in_array($attachment_id, $gallery_ids, true)) {
            $gallery_ids[] = $attachment_id;
        }
    }

    if (count($gallery_ids) < 2) {
        $product->set_status('draft');
        $product->save();
        $report[] = [
            'name' => $variant['name'],
            'sku' => $sku,
            'status' => 'draft',
            'images' => count($gallery_ids),
            'message' => 'At least two product images are required; kept as draft.',
            'image_errors' => array_slice($image_errors, 0, 2),
        ];
        continue;
    }

    $product->set_image_id(array_shift($gallery_ids));
    $product->set_gallery_image_ids($gallery_ids);
    $product->set_status('publish');
    $product->save();
    if ($is_variable) {
        WC_Product_Variable::sync($product_id);
    }

    $report[] = [
        'id' => $product_id,
        'name' => $variant['name'],
        'sku' => $sku,
        'price' => $price,
        'status' => 'publish',
        'images' => count($gallery_ids) + 1,
        'categories' => $valid_categories,
        'sizes' => array_map(function ($size) {
            return $size['value'] . ($size['available'] ? ' — в наличии' : ' — нет в наличии');
        }, $sizes),
    ];
}

$snippet_update = 'not-needed';
if (function_exists('\Code_Snippets\get_snippet') && function_exists('\Code_Snippets\update_snippet_fields')) {
    $snippet = \Code_Snippets\get_snippet(5);
    $snippet_code = isset($snippet->code) ? str_replace("\r\n", "\n", $snippet->code) : '';
    $category_line = "                    'categories' => \$categories";
    $new_product_fields = "                    'product_type' => \$product->get_type(),\n"
        . "                    'variations' => array_values(array_filter(array_map(function (\$variation_id) {\n"
        . "                        \$variation = wc_get_product(\$variation_id);\n"
        . "                        if (!\$variation) return null;\n"
        . "                        \$attributes = \$variation->get_attributes();\n"
        . "                        return [\n"
        . "                            'id' => \$variation->get_id(),\n"
        . "                            'size' => reset(\$attributes) ?: '',\n"
        . "                            'sku' => \$variation->get_sku(),\n"
        . "                            'price' => \$variation->get_price(),\n"
        . "                            'regular_price' => \$variation->get_regular_price(),\n"
        . "                            'sale_price' => \$variation->get_sale_price(),\n"
        . "                            'stock_status' => \$variation->get_stock_status(),\n"
        . "                            'stock_quantity' => \$variation->get_stock_quantity(),\n"
        . "                            'manage_stock' => \$variation->get_manage_stock(),\n"
        . "                        ];\n"
        . "                    }, \$product->get_children()))),\n"
        . $category_line;
    if (strpos($snippet_code, "'variations' =>") !== false) {
        $snippet_update = 'already-enabled';
    } elseif (strpos($snippet_code, $category_line) !== false && strpos($snippet_code, "'gallery_urls' =>") !== false) {
        $snippet_code = str_replace($category_line, $new_product_fields, $snippet_code);
        \Code_Snippets\update_snippet_fields(5, ['code' => $snippet_code]);
        $snippet_update = 'variations-enabled';
    } else {
        $snippet_update = 'could-not-match-existing-snippet';
    }
}

echo json_encode($report, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) . "\n";
echo "Products endpoint gallery support: {$snippet_update}\n";
