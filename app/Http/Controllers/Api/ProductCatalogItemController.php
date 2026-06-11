<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductCatalogItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductCatalogItemController extends Controller
{
    private const TYPES = [
        'Marcas',
        'Materiales',
        'Colores',
        'Tallas',
        'Medidas',
        'Numeros',
        'Secciones',
        'Ubicaciones',
    ];

    public function index(): JsonResponse
    {
        $items = ProductCatalogItem::query()
            ->select(['id', 'type', 'name'])
            ->where('active', true)
            ->orderBy('name')
            ->get()
            ->groupBy('type');

        return response()->json(
            collect(self::TYPES)
                ->mapWithKeys(fn ($type) => [$type => $items->get($type, collect())->values()])
                ->all()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $request->merge([
            'name' => Str::upper(trim((string) $request->input('name', ''))),
        ]);

        $data = $request->validate(
            [
                'type' => ['required', 'string', Rule::in(self::TYPES)],
                'name' => [
                    'required',
                    'string',
                    'max:120',
                    Rule::unique('product_catalog_items')->where(
                        fn ($query) => $query->where('type', $request->input('type'))
                    ),
                ],
            ],
            [
                'name.required' => 'Ingresa un nombre.',
                'name.unique' => 'Ese dato ya esta registrado.',
                'name.max' => 'El nombre no puede tener mas de 120 caracteres.',
                'type.in' => 'El tipo de dato no es valido.',
            ]
        );

        $item = ProductCatalogItem::create([
            ...$data,
            'active' => true,
        ]);

        return response()->json($item, 201);
    }

    public function destroy(ProductCatalogItem $productCatalogItem): JsonResponse
    {
        $productCatalogItem->delete();

        return response()->json([
            'message' => 'Dato eliminado correctamente.',
        ]);
    }
}
