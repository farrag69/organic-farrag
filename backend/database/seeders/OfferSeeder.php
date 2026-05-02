<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Offer;

class OfferSeeder extends Seeder
{
    public function run(): void
    {
        Offer::create([
            'title' => 'Summer Sale',
            'description' => 'Get 20% off on all fresh vegetables!',
            'image' => 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
            'discount_percentage' => 20,
            'is_active' => true,
            'type' => 'banner',
        ]);

        Offer::create([
            'title' => 'Fruit Feast',
            'description' => 'Fresh fruits delivered to your doorstep.',
            'image' => 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800',
            'discount_percentage' => 15,
            'is_active' => true,
            'type' => 'banner',
        ]);
        
        Offer::create([
            'title' => 'Organic Special',
            'description' => 'Premium organic products for your health.',
            'image' => 'https://images.unsplash.com/photo-1516594798947-e65505dbb29d?w=800',
            'discount_percentage' => 10,
            'is_active' => true,
            'type' => 'banner',
        ]);
    }
}
