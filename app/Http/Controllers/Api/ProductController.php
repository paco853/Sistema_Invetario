<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\InventoryMovement;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        if (request()->boolean('summary')) {
            return response()->json($this->summaryIndex(request()));
        }

        return response()->json(
            Product::query()
                ->with(['category', 'variants'])
                ->latest()
                ->get()
        );
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load(['category', 'variants']));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validatedData($request);

        $product = DB::transaction(function () use ($request, $data) {
            $productData = collect($data)->except(['variants', 'image'])->all();

            $product = Product::create([
                ...$productData,
                'image_path' => $request->hasFile('image')
                    ? $request->file('image')->store('products', 'public')
                    : null,
                'active' => true,
            ]);

            $product->variants()->createMany(
                $this->variantsWithImages($request, $data['variants'])
            );

            return $product->load(['category', 'variants']);
        });

        return response()->json($product, 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $this->validatedData($request, $product);

        $product = DB::transaction(function () use ($request, $product, $data) {
            $productData = collect($data)->except(['variants', 'image'])->all();
            $imagePath = $product->image_path;

            if ($request->hasFile('image')) {
                if ($imagePath) {
                    Storage::disk('public')->delete($imagePath);
                }

                $imagePath = $request->file('image')->store('products', 'public');
            }

            $product->update([
                ...$productData,
                'image_path' => $imagePath,
            ]);

            $keptImagePaths = collect($data['variants'])
                ->reject(fn (array $variant, int $index) => $request->hasFile("variant_images.$index"))
                ->pluck('image_path')
                ->filter()
                ->values();

            $oldVariantIds = $product->variants->pluck('id');

            $product->variants
                ->filter(fn ($variant) => $variant->image_path)
                ->reject(fn ($variant) => $keptImagePaths->contains($variant->image_path))
                ->each(fn ($variant) => Storage::disk('public')->delete($variant->image_path));
            InventoryMovement::query()
                ->whereIn('product_variant_id', $oldVariantIds)
                ->delete();
            $product->variants()->delete();
            $product->variants()->createMany(
                $this->variantsWithImages($request, $data['variants'])
            );

            return $product->load(['category', 'variants']);
        });

        return response()->json($product);
    }

    public function destroy(Product $product): JsonResponse
    {
        DB::transaction(function () use ($product) {
            if ($product->image_path) {
                Storage::disk('public')->delete($product->image_path);
            }

            $product->loadMissing('variants');
            $variantIds = $product->variants->pluck('id');

            $product->variants
                ->filter(fn ($variant) => $variant->image_path)
                ->each(fn ($variant) => Storage::disk('public')->delete($variant->image_path));
            InventoryMovement::query()
                ->whereIn('product_variant_id', $variantIds)
                ->delete();
            $product->variants()->delete();
            $product->delete();
        });

        return response()->json([
            'message' => 'Producto eliminado correctamente.',
        ]);
    }

    private function summaryIndex(Request $request)
    {
        $stockSubquery = '(select coalesce(sum(stock), 0) from product_variants where product_variants.product_id = products.id)';
        $query = Product::query()
            ->select(['id', 'category_id', 'code', 'name', 'brand', 'material', 'min_stock', 'image_path', 'active', 'created_at'])
            ->with(['category:id,nombre'])
            ->selectSub(
                'select coalesce(sum(stock), 0) from product_variants where product_variants.product_id = products.id',
                'stock_total'
            );

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($subquery) use ($search) {
                $subquery
                    ->where('code', 'ilike', "%{$search}%")
                    ->orWhere('name', 'ilike', "%{$search}%")
                    ->orWhere('brand', 'ilike', "%{$search}%")
                    ->orWhere('material', 'ilike', "%{$search}%")
                    ->orWhereHas('category', fn ($categoryQuery) => $categoryQuery->where('nombre', 'ilike', "%{$search}%"));
            });
        }

        if ($categoryId = $request->input('category_id')) {
            $query->where('category_id', $categoryId);
        } elseif ($category = $request->input('category')) {
            $query->whereHas('category', fn ($categoryQuery) => $categoryQuery->where('nombre', $category));
        }

        if ($brand = $request->input('brand')) {
            $query->where('brand', $brand);
        }

        if ($status = ($request->input('stock_status') ?: $request->input('status'))) {
            if ($status === 'Sin stock') {
                $query->whereRaw("{$stockSubquery} <= 0");
            } elseif ($status === 'Stock bajo') {
                $query->whereRaw("{$stockSubquery} > 0 and {$stockSubquery} <= products.min_stock");
            } elseif ($status === 'En stock') {
                $query->whereRaw("{$stockSubquery} > products.min_stock");
            }
        }

        $paginator = $query
            ->latest()
            ->paginate((int) $request->input('per_page', 10))
            ->through(function (Product $product) {
                $stock = (int) ($product->stock_total ?? 0);

                return [
                    'id' => $product->id,
                    'category_id' => $product->category_id,
                    'code' => $product->code,
                    'name' => $product->name,
                    'category' => $product->category ? [
                        'id' => $product->category->id,
                        'nombre' => $product->category->nombre,
                    ] : null,
                    'brand' => $product->brand,
                    'material' => $product->material,
                    'image_url' => $product->image_url,
                    'stock_total' => $stock,
                    'stock' => $stock,
                    'status' => $stock <= 0
                        ? 'Sin stock'
                        : ($stock <= $product->min_stock ? 'Stock bajo' : 'En stock'),
                ];
            });

        $payload = $paginator->toArray();
        $payload['filter_options'] = [
            'categories' => Category::query()
                ->select(['id', 'nombre'])
                ->orderBy('nombre')
                ->get(),
            'brands' => Product::query()
                ->whereNotNull('brand')
                ->where('brand', '<>', '')
                ->distinct()
                ->orderBy('brand')
                ->pluck('brand')
                ->values(),
        ];

        return $payload;
    }

    private function validatedData(Request $request, ?Product $product = null): array
    {
        $request->merge([
            'variants' => json_decode($request->input('variants', '[]'), true) ?: [],
        ]);

        $data = $request->validate(
            [
                'category_id' => ['required', 'integer', 'exists:categories,id'],
                'code' => [
                    'required',
                    'string',
                    'max:80',
                    Rule::unique('products', 'code')->ignore($product?->id),
                ],
                'name' => ['required', 'string', 'max:160'],
                'brand' => ['nullable', 'string', 'max:120'],
                'material' => ['nullable', 'string', 'max:120'],
                'min_stock' => ['required', 'integer', 'min:0'],
                'description' => ['nullable', 'string'],
                'image' => ['nullable', 'image', 'max:5120'],
                'variants' => ['required', 'array', 'min:1'],
                'variants.*.brand' => ['nullable', 'string', 'max:120'],
                'variants.*.material' => ['nullable', 'string', 'max:120'],
                'variants.*.section' => ['nullable', 'string', 'max:120'],
                'variants.*.color' => ['nullable', 'string', 'max:120'],
                'variants.*.variant_type' => ['required', 'string', 'max:40'],
                'variants.*.variant_value' => ['required', 'string', 'max:120'],
                'variants.*.stock' => ['required', 'integer', 'min:0'],
                'variants.*.purchase_price' => ['required', 'numeric', 'min:0'],
                'variants.*.sale_price' => ['required', 'numeric', 'min:0'],
                'variants.*.image_path' => ['nullable', 'string', 'max:255'],
                'variant_images' => ['nullable', 'array'],
                'variant_images.*' => ['nullable', 'image', 'max:5120'],
            ],
            [
                'code.required' => 'Ingresa el codigo del producto.',
                'code.unique' => 'Ese codigo de producto ya esta registrado.',
                'name.required' => 'Ingresa el nombre del producto.',
                'category_id.required' => 'Selecciona una categoria.',
                'variants.required' => 'Agrega al menos una variante.',
                'variants.min' => 'Agrega al menos una variante.',
                'image.image' => 'La imagen del producto debe ser JPG, PNG o un formato de imagen valido.',
                'image.max' => 'La imagen del producto no debe superar los 5 MB.',
                'image.uploaded' => 'No se pudo subir la imagen del producto. Revisa el tamaño o intenta con otra imagen.',
                'variant_images.*.image' => 'La imagen de la variante debe ser JPG, PNG o un formato de imagen valido.',
                'variant_images.*.max' => 'La imagen de la variante no debe superar los 5 MB.',
                'variant_images.*.uploaded' => 'No se pudo subir la imagen de la variante. Revisa el tamaño o intenta con otra imagen.',
            ]
        );

        $category = Category::findOrFail($data['category_id']);

        $data['brand'] = $category->usa_marca ? ($data['brand'] ?? null) : null;
        $data['material'] = $category->usa_material ? ($data['material'] ?? null) : null;
        $data['description'] = $data['description'] ?? null;
        $data['variants'] = collect($data['variants'])->map(function (array $variant) use ($category) {
            return [
                'brand' => $category->usa_marca ? ($variant['brand'] ?? null) : null,
                'material' => $category->usa_material ? ($variant['material'] ?? null) : null,
                'section' => $category->usa_seccion ? ($variant['section'] ?? null) : null,
                'color' => $category->usa_color ? ($variant['color'] ?? null) : null,
                'variant_type' => $category->campo_principal_variante,
                'variant_value' => $category->campo_principal_variante === 'Unico'
                    ? 'Unico'
                    : $variant['variant_value'],
                'stock' => $variant['stock'],
                'purchase_price' => $variant['purchase_price'],
                'sale_price' => $variant['sale_price'],
                'image_path' => $variant['image_path'] ?? null,
            ];
        })->all();

        return $data;
    }

    private function variantsWithImages(Request $request, array $variants): array
    {
        return collect($variants)
            ->map(function (array $variant, int $index) use ($request) {
                $file = $request->file("variant_images.$index");

                return [
                    ...$variant,
                    'image_path' => $file
                        ? $file->store('product-variants', 'public')
                        : ($variant['image_path'] ?? null),
                ];
            })
            ->all();
    }
}
