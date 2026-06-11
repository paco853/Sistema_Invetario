<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'code',
        'name',
        'brand',
        'material',
        'min_stock',
        'image_path',
        'description',
        'active',
    ];

    protected $casts = [
        'min_stock' => 'integer',
        'active' => 'boolean',
    ];

    protected $appends = [
        'image_url',
        'stock',
        'status',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function getImageUrlAttribute(): ?string
    {
        if ($this->image_path) {
            return Storage::url($this->image_path);
        }

        return null;
    }

    public function getStockAttribute(): int
    {
        if (! $this->relationLoaded('variants')) {
            return 0;
        }

        return (int) $this->variants->sum('stock');
    }

    public function getStatusAttribute(): string
    {
        $stock = $this->stock;

        if ($stock <= 0) {
            return 'Sin stock';
        }

        return $stock <= $this->min_stock ? 'Stock bajo' : 'En stock';
    }
}
