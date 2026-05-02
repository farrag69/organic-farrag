<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // Nullable for guest checkout if needed
            $table->decimal('subtotal', 10, 2);
            $table->decimal('delivery_charge', 8, 2)->default(0);
            $table->decimal('total', 10, 2);
            $table->string('delivery_time_slot')->nullable();
            $table->string('delivery_location')->nullable();
            $table->string('payment_method')->default('cash');
            $table->string('status')->default('pending'); // pending, processing, shipped, delivered, cancelled
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
