<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_fcm_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('fcm_token')->unique();
            $table->string('device_id')->nullable(); // Optional: to distinguish devices
            $table->timestamps();
        });

        // Remove the single column from users
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'fcm_token')) {
                $table->dropColumn('fcm_token');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_fcm_tokens');
        
        Schema::table('users', function (Blueprint $table) {
            $table->string('fcm_token')->nullable();
        });
    }
};
