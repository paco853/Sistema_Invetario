<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 120);
            $table->string('descripcion')->nullable();
            $table->string('campo_principal_variante', 40);
            $table->json('opciones_variante')->nullable();
            $table->boolean('usa_color')->default(true);
            $table->boolean('usa_seccion')->default(true);
            $table->json('secciones')->nullable();
            $table->boolean('usa_marca')->default(true);
            $table->boolean('usa_material')->default(true);
            $table->boolean('activa')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
