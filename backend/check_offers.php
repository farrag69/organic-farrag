<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';

use App\Models\Offer;

$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$count = Offer::count();
$activeCount = Offer::where('is_active', true)->count();
$all = Offer::all()->toArray();

echo "Total Offers: $count\n";
echo "Active Offers: $activeCount\n";
echo "Offers: " . json_encode($all, JSON_PRETTY_PRINT) . "\n";
