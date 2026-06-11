<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $query = Category::query()
            ->select([
                'id',
                'nombre',
                'descripcion',
                'campo_principal_variante',
                'usa_color',
                'usa_seccion',
                'usa_marca',
                'usa_material',
                'activa',
                'created_at',
            ]);

        if ($search = trim((string) request()->input('search', ''))) {
            $query->where(function ($subquery) use ($search) {
                $subquery
                    ->where('nombre', 'ilike', "%{$search}%")
                    ->orWhere('descripcion', 'ilike', "%{$search}%")
                    ->orWhere('campo_principal_variante', 'ilike', "%{$search}%");
            });
        }

        if (request()->boolean('paginated')) {
            return response()->json(
                $query->latest()->paginate((int) request()->input('per_page', 10))
            );
        }

        $categories = $query->latest()->get();

        return response()->json($categories);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validatedData($request);

        $category = Category::create([
            ...$data,
            'descripcion' => $data['descripcion'] ?? null,
            'opciones_variante' => $data['opciones_variante'] ?? [],
            'secciones' => $data['secciones'] ?? [],
            'activa' => $data['activa'] ?? true,
        ]);

        return response()->json($category, 201);
    }

    public function update(Request $request, Category $category): JsonResponse
    {
        $data = $this->validatedData($request);

        $category->update([
            ...$data,
            'descripcion' => $data['descripcion'] ?? null,
            'opciones_variante' => $data['opciones_variante'] ?? [],
            'secciones' => $data['secciones'] ?? [],
            'activa' => $data['activa'] ?? true,
        ]);

        return response()->json($category);
    }

    private function validatedData(Request $request): array
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'descripcion' => ['nullable', 'string', 'max:255'],
            'campo_principal_variante' => [
                'required',
                'string',
                Rule::in(['Talla', 'Numero', 'Medida', 'Talla / Medida', 'Unico']),
            ],
            'opciones_variante' => ['nullable', 'array'],
            'usa_color' => ['required', 'boolean'],
            'usa_seccion' => ['required', 'boolean'],
            'secciones' => ['nullable', 'array'],
            'usa_marca' => ['required', 'boolean'],
            'usa_material' => ['required', 'boolean'],
            'activa' => ['boolean'],
        ]);

        $data['nombre'] = mb_strtoupper(trim($data['nombre']));

        return $data;
    }

    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json([
            'message' => 'Categoria eliminada correctamente.',
        ]);
    }
}
