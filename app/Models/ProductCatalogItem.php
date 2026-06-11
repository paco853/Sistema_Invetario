<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductCatalogItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'name',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
    ];
}
