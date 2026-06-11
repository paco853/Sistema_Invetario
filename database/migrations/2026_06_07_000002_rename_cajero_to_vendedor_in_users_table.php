<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')->where('role', 'cajero')->update(['role' => 'vendedor']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('vendedor')->change();
        });
    }

    public function down(): void
    {
        DB::table('users')->where('role', 'vendedor')->update(['role' => 'cajero']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('cajero')->change();
        });
    }
};
