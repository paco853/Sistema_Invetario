<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_catalog_items', function (Blueprint $table) {
            $table->id();
            $table->string('type', 40);
            $table->string('name', 120);
            $table->boolean('active')->default(true);
            $table->timestamps();

            $table->unique(['type', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_catalog_items');
    }
};
