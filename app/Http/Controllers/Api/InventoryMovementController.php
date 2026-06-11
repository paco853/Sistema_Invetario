<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryMovement;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class InventoryMovementController extends Controller
{
    public function stockIndex(Request $request): JsonResponse
    {
        $latestMovementIds = InventoryMovement::query()
            ->selectRaw('max(id) as id, product_variant_id')
            ->groupBy('product_variant_id');

        $query = ProductVariant::query()
            ->join('products', 'products.id', '=', 'product_variants.product_id')
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->leftJoinSub($latestMovementIds, 'latest_movement_ids', function ($join) {
                $join->on('latest_movement_ids.product_variant_id', '=', 'product_variants.id');
            })
            ->leftJoin('inventory_movements as latest_movements', 'latest_movements.id', '=', 'latest_movement_ids.id')
            ->select([
                'product_variants.id',
                'product_variants.product_id',
                'product_variants.brand as variant_brand',
                'product_variants.material as variant_material',
                'product_variants.section',
                'product_variants.color',
                'product_variants.variant_type',
                'product_variants.variant_value',
                'product_variants.stock',
                'product_variants.purchase_price',
                'product_variants.sale_price',
                'product_variants.image_path as variant_image_path',
                'product_variants.location',
                'product_variants.min_stock as variant_min_stock',
                'product_variants.internal_observation',
                'product_variants.created_at',
                'products.category_id',
                'products.code',
                'products.name as product_name',
                'products.brand as product_brand',
                'products.material as product_material',
                'products.min_stock as product_min_stock',
                'products.image_path as product_image_path',
                'categories.nombre as category_name',
                'latest_movements.id as last_movement_id',
                'latest_movements.type as last_movement_type',
                'latest_movements.quantity as last_movement_quantity',
                'latest_movements.movement_date as last_movement_date',
                'latest_movements.location as last_movement_location',
                'latest_movements.previous_stock as last_movement_previous_stock',
                'latest_movements.new_stock as last_movement_new_stock',
            ]);

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($subquery) use ($search) {
                $subquery
                    ->where('product_variants.section', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.color', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.variant_type', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.variant_value', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.brand', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.material', 'ilike', "%{$search}%")
                    ->orWhere('product_variants.location', 'ilike', "%{$search}%")
                    ->orWhere('products.code', 'ilike', "%{$search}%")
                    ->orWhere('products.name', 'ilike', "%{$search}%")
                    ->orWhere('products.brand', 'ilike', "%{$search}%")
                    ->orWhere('products.material', 'ilike', "%{$search}%")
                    ->orWhere('categories.nombre', 'ilike', "%{$search}%");
            });
        }

        if ($categoryId = $request->input('category_id')) {
            $query->where('products.category_id', $categoryId);
        } elseif ($category = $request->input('category')) {
            $query->where('categories.nombre', $category);
        }

        if ($section = $request->input('section')) {
            $query->where('product_variants.section', $section);
        }

        if ($color = $request->input('color')) {
            $query->where('product_variants.color', $color);
        }

        if ($size = $request->input('size')) {
            $query->where('product_variants.variant_value', $size);
        }

        if ($brand = $request->input('brand')) {
            $query->where(fn ($brandQuery) => $brandQuery
                ->where('product_variants.brand', $brand)
                ->orWhere('products.brand', $brand));
        }

        if ($material = $request->input('material')) {
            $query->where(fn ($materialQuery) => $materialQuery
                ->where('product_variants.material', $material)
                ->orWhere('products.material', $material));
        }

        if ($location = $request->input('location')) {
            $query->where('product_variants.location', $location);
        }

        if ($movement = ($request->input('movement_type') ?: $request->input('movement'))) {
            $query->where('latest_movements.type', $movement);
        }

        if ($status = ($request->input('stock_status') ?: $request->input('status'))) {
            $minStockSql = 'coalesce(product_variants.min_stock, products.min_stock)';

            if ($status === 'Agotado') {
                $query->where('product_variants.stock', '<=', 0);
            } elseif ($status === 'Stock bajo') {
                $query->whereRaw("product_variants.stock > 0 and product_variants.stock <= {$minStockSql}");
            } elseif ($status === 'En stock') {
                $query->whereRaw("product_variants.stock > {$minStockSql}");
            }
        }

        $paginator = $query
            ->latest('product_variants.created_at')
            ->paginate((int) $request->input('per_page', 10));

        return response()->json($paginator->through(function (ProductVariant $variant) {
            $minStock = $variant->variant_min_stock ?? $variant->product_min_stock ?? 0;
            $status = $variant->stock <= 0
                ? 'Agotado'
                : ($variant->stock <= $minStock ? 'Stock bajo' : 'En stock');
            $lastMovement = $variant->last_movement_id ? [
                'id' => $variant->last_movement_id,
                'type' => $variant->last_movement_type,
                'quantity' => $variant->last_movement_quantity,
                'movement_date' => $variant->last_movement_date,
                'location' => $variant->last_movement_location,
                'previous_stock' => $variant->last_movement_previous_stock,
                'new_stock' => $variant->last_movement_new_stock,
            ] : null;

            return [
                'id' => $variant->id,
                'product_id' => $variant->product_id,
                'code' => $variant->code,
                'product' => $variant->product_name,
                'category_id' => $variant->category_id,
                'category' => $variant->category_name,
                'brand' => $variant->variant_brand ?: $variant->product_brand,
                'material' => $variant->variant_material ?: $variant->product_material,
                'section' => $variant->section,
                'color' => $variant->color,
                'variant_type' => $variant->variant_type,
                'variant_value' => $variant->variant_value,
                'stock_actual' => $variant->stock,
                'stock_minimo' => $minStock,
                'status' => $status,
                'location' => $variant->location,
                'internal_observation' => $variant->internal_observation,
                'purchase_price' => $variant->purchase_price,
                'sale_price' => $variant->sale_price,
                'image_url' => $variant->variant_image_path
                    ? Storage::url($variant->variant_image_path)
                    : ($variant->product_image_path ? Storage::url($variant->product_image_path) : null),
                'product_image_url' => $variant->product_image_path ? Storage::url($variant->product_image_path) : null,
                'last_movement' => $lastMovement,
            ];
        }));
    }

    public function index(): JsonResponse
    {
        $query = InventoryMovement::query()
            ->latest('movement_date')
            ->latest();

        if ($variantId = request()->input('product_variant_id')) {
            $query
                ->select([
                    'id',
                    'product_variant_id',
                    'type',
                    'movement_date',
                    'quantity',
                    'location',
                    'invoice_number',
                    'reason',
                    'responsible',
                    'previous_stock',
                    'new_stock',
                ])
                ->where('product_variant_id', $variantId);
        } else {
            $query->with(['variant.product.category']);
        }

        return response()->json(
            $query->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(
            [
                'product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
                'type' => ['required', 'string', Rule::in(['Entrada', 'Ajuste', 'Salida manual', 'Salida por venta'])],
                'movement_date' => ['required', 'date'],
                'quantity' => ['required', 'integer', 'min:0'],
                'location' => ['required', 'string', 'max:160'],
                'invoice_number' => ['nullable', 'string', 'max:120'],
                'supplier' => ['nullable', 'string', 'max:160'],
                'reason' => ['required', 'string', 'max:180'],
                'responsible' => ['required', 'string', 'max:160'],
                'observations' => ['nullable', 'string'],
            ],
            [
                'product_variant_id.required' => 'Selecciona una variante.',
                'quantity.required' => 'Ingresa la cantidad.',
                'quantity.min' => 'La cantidad no puede ser negativa.',
                'location.required' => 'Selecciona una ubicacion.',
                'reason.required' => 'Ingresa el motivo.',
                'responsible.required' => 'Ingresa el responsable.',
            ]
        );

        $movement = DB::transaction(function () use ($data) {
            $variant = ProductVariant::query()
                ->whereKey($data['product_variant_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $previousStock = $variant->stock;
            $quantity = (int) $data['quantity'];
            $newStock = match ($data['type']) {
                'Entrada' => $previousStock + $quantity,
                'Ajuste' => $quantity,
                'Salida manual', 'Salida por venta' => $previousStock - $quantity,
            };

            if ($newStock < 0) {
                abort(422, 'La salida no puede dejar el stock en negativo.');
            }

            $variant->update(['stock' => $newStock]);

            return InventoryMovement::create([
                ...$data,
                'previous_stock' => $previousStock,
                'quantity' => $quantity,
                'new_stock' => $newStock,
            ])->load(['variant.product.category']);
        });

        return response()->json($movement, 201);
    }

    public function updateVariantControl(Request $request, ProductVariant $productVariant): JsonResponse
    {
        $data = $request->validate(
            [
                'location' => ['nullable', 'string', 'max:160'],
                'min_stock' => ['required', 'integer', 'min:0'],
                'internal_observation' => ['nullable', 'string'],
            ],
            [
                'min_stock.required' => 'Ingresa el stock minimo.',
                'min_stock.min' => 'El stock minimo no puede ser negativo.',
            ]
        );

        $productVariant->update($data);

        return response()->json([
            'id' => $productVariant->id,
            'location' => $productVariant->location,
            'min_stock' => $productVariant->min_stock,
            'internal_observation' => $productVariant->internal_observation,
        ]);
    }
}
