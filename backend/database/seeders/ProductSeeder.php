<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['id' => 1, 'name' => 'Vegetables', 'icon' => 'https://cdn-icons-png.flaticon.com/512/2329/2329865.png'],
            ['id' => 2, 'name' => 'Fruits', 'icon' => 'https://cdn-icons-png.flaticon.com/512/3194/3194591.png'],
            ['id' => 3, 'name' => 'Leafy greens', 'icon' => 'https://cdn-icons-png.flaticon.com/512/5346/5346416.png'],
            ['id' => 4, 'name' => 'Mushrooms', 'icon' => 'https://cdn-icons-png.flaticon.com/512/1790/1790397.png'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        $products = [
            [
                'id' => 1,
                'category_id' => 1,
                'name' => 'Fresh Carrot',
                'price' => 18.00,
                'old_price' => 21.00,
                'quantity_unit' => 'kg',
                'description' => 'The carrot is a root vegetable, most commonly observed as orange in color, though purple, black, red, white, and yellow cultivars exist.',
                'image' => 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400',
                'stock' => 100
            ],
            [
                'id' => 2,
                'category_id' => 1,
                'name' => 'Fresh Red Chili',
                'price' => 12.00,
                'old_price' => 14.00,
                'quantity_unit' => 'kg',
                'description' => 'Chili peppers are the fruits of Capsicum pepper plants, noted for their hot flavor.',
                'image' => 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400',
                'stock' => 100
            ],
            [
                'id' => 3,
                'category_id' => 1,
                'name' => 'Fresh Onion',
                'price' => 21.00,
                'old_price' => 23.00,
                'quantity_unit' => 'kg',
                'description' => 'Onions are vegetables that are actually bulbs from the Allium family.',
                'image' => 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400',
                'stock' => 100
            ],
            [
                'id' => 4,
                'category_id' => 1,
                'name' => 'Fresh Potato',
                'price' => 100.00,
                'old_price' => 150.00,
                'quantity_unit' => '1 pack',
                'description' => 'Potatoes are edible tubers, available worldwide and all year long.',
                'image' => 'https://images.unsplash.com/photo-1518977676601-b53f02bad6a3?w=400',
                'stock' => 100
            ],
        ];

        foreach ($products as $prod) {
            Product::create($prod);
        }
    }
}
