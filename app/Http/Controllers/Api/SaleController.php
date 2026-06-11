<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryMovement;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaleController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(
            [
                'customer_name' => ['nullable', 'string', 'max:160'],
                'customer_ci' => ['nullable', 'string', 'max:20'],
                'customer_phone' => ['nullable', 'string', 'max:20'],
                'payment_method' => ['required', 'string', 'max:60'],
                'discount' => ['nullable', 'numeric', 'min:0'],
                'observation' => ['nullable', 'string'],
                'items' => ['required', 'array', 'min:1'],
                'items.*.product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
                'items.*.quantity' => ['required', 'integer', 'min:1'],
                'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            ],
            [
                'items.required' => 'Agrega al menos un producto al carrito.',
                'items.min' => 'Agrega al menos un producto al carrito.',
                'items.*.quantity.min' => 'La cantidad debe ser mayor a cero.',
            ]
        );

        $sale = DB::transaction(function () use ($data) {
            $items = collect($data['items'])
                ->groupBy('product_variant_id')
                ->map(fn ($rows) => [
                    'product_variant_id' => (int) $rows->first()['product_variant_id'],
                    'quantity' => (int) $rows->sum('quantity'),
                    'unit_price' => (float) $rows->first()['unit_price'],
                ])
                ->values();

            $variantIds = $items->pluck('product_variant_id');
            $variants = ProductVariant::query()
                ->with('product.category')
                ->whereIn('id', $variantIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($items as $item) {
                $variant = $variants->get($item['product_variant_id']);

                if (! $variant) {
                    throw ValidationException::withMessages([
                        'items' => 'Una variante del carrito ya no existe.',
                    ]);
                }

                if ($variant->stock < $item['quantity']) {
                    throw ValidationException::withMessages([
                        'items' => "Stock insuficiente para {$variant->product->name}. Disponible: {$variant->stock}.",
                    ]);
                }
            }

            $metaParts = array_filter([
                !empty($data['customer_ci'])    ? 'CI: '  . $data['customer_ci']    : null,
                !empty($data['customer_phone']) ? 'Tel: ' . $data['customer_phone'] : null,
                'Pago: ' . $data['payment_method'],
            ]);
            $observations = implode("\n", array_filter([
                implode(' | ', $metaParts),
                $data['observation'] ?? null,
            ])) ?: null;

            $movements = $items->map(function (array $item) use ($variants, $data, $observations) {
                $variant = $variants->get($item['product_variant_id']);
                $previousStock = $variant->stock;
                $newStock = $previousStock - $item['quantity'];

                $variant->update(['stock' => $newStock]);

                return InventoryMovement::create([
                    'product_variant_id' => $variant->id,
                    'type' => 'Salida por venta',
                    'movement_date' => now()->toDateString(),
                    'previous_stock' => $previousStock,
                    'quantity' => $item['quantity'],
                    'new_stock' => $newStock,
                    'location' => $variant->location ?: 'Punto de venta',
                    'invoice_number' => null,
                    'supplier' => null,
                    'reason' => 'Venta en punto de venta',
                    'responsible' => $data['customer_name'] ?: 'Cliente ocasional',
                    'observations' => $observations,
                ])->load(['variant.product.category']);
            });

            $subtotal = $items->sum(fn (array $item) => $item['quantity'] * $item['unit_price']);
            $discount = (float) ($data['discount'] ?? 0);

            return [
                'message' => 'Venta registrada correctamente.',
                'subtotal' => round($subtotal, 2),
                'discount' => round($discount, 2),
                'total' => round(max(0, $subtotal - $discount), 2),
                'payment_method' => $data['payment_method'],
                'movements' => $movements,
            ];
        });

        return response()->json($sale, 201);
    }
}
