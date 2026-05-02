<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            ProductSeeder::class,
            OfferSeeder::class,
        ]);

        User::factory()->create([
            'name'     => 'Test User',
            'phone'    => '1234567890',
            'password' => bcrypt('password'),
            'role'     => 'user',
        ]);

        User::factory()->create([
            'name'     => 'Admin',
            'phone'    => '0000000000',
            'password' => bcrypt('admin123'),
            'role'     => 'admin',
        ]);
    }
}
