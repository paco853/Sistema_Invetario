<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $table) {
            $table->string('location', 160)->nullable()->after('image_path');
            $table->unsignedInteger('min_stock')->nullable()->after('location');
            $table->text('internal_observation')->nullable()->after('min_stock');
        });
    }

    public function down(): void
    {
        Schema::table('product_variants', function (Blueprint $table) {
            $table->dropColumn(['location', 'min_stock', 'internal_observation']);
        });
    }
};
