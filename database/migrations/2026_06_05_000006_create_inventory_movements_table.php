<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_variant_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->date('movement_date');
            $table->unsignedInteger('previous_stock')->default(0);
            $table->unsignedInteger('quantity')->default(0);
            $table->unsignedInteger('new_stock')->default(0);
            $table->string('location', 160);
            $table->string('invoice_number', 120)->nullable();
            $table->string('supplier', 160)->nullable();
            $table->string('reason', 180);
            $table->string('responsible', 160);
            $table->text('observations')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
    }
};
