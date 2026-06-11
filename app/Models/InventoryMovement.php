<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryMovement extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_variant_id',
        'type',
        'movement_date',
        'previous_stock',
        'quantity',
        'new_stock',
        'location',
        'invoice_number',
        'supplier',
        'reason',
        'responsible',
        'observations',
    ];

    protected $casts = [
        'movement_date' => 'date:Y-m-d',
        'previous_stock' => 'integer',
        'quantity' => 'integer',
        'new_stock' => 'integer',
    ];

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
