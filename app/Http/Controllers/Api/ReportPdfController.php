<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryMovement;
use App\Models\ProductVariant;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class ReportPdfController extends Controller
{
    public function inventario(Request $request)
    {
        $variants = ProductVariant::query()
            ->with(['product.category'])
            ->orderByDesc('stock')
            ->orderBy('id')
            ->get()
            ->map(function (ProductVariant $variant) {
                $product = $variant->product;
                $minStock = (int) ($variant->min_stock ?? $product?->min_stock ?? 0);
                $stock = (int) $variant->stock;
                $status = $stock <= 0
                    ? 'Agotado'
                    : ($stock <= $minStock ? 'Stock bajo' : 'En stock');

                return [
                    'producto' => $product?->name ?? '-',
                    'variante' => $variant->variant_type
                        ? "{$variant->variant_type}: {$variant->variant_value}"
                        : '-',
                    'categoria' => $product?->category?->nombre ?? '-',
                    'marca' => $variant->brand ?: ($product?->brand ?? '-'),
                    'material' => $variant->material ?: ($product?->material ?? '-'),
                    'color' => $variant->color ?? '-',
                    'stock' => $stock,
                    'minimo' => $minStock,
                    'estado' => $status,
                    'seccion' => $variant->section ?? '-',
                    'ubicacion' => $variant->location ?? '-',
                ];
            });

        $totalVariants = $variants->count();
        $totalStock = $variants->sum('stock');
        $inStock = $variants->where('estado', 'En stock')->count();
        $lowStock = $variants->where('estado', 'Stock bajo')->count();
        $outOfStock = $variants->where('estado', 'Agotado')->count();
        $exportedAt = now()->setTimezone('America/La_Paz')->format('d/m/Y H:i');

        $pdf = Pdf::loadView('reports.inventario', compact(
            'variants',
            'totalVariants',
            'totalStock',
            'inStock',
            'lowStock',
            'outOfStock',
            'exportedAt'
        ))->setPaper('a4', 'landscape');

        return $pdf->download('inventario_' . now()->format('Y-m-d_H-i') . '.pdf');
    }

    public function productos(Request $request)
    {
        $dateFrom = $request->input('date_from');
        $dateTo   = $request->input('date_to');

        $query = InventoryMovement::query()
            ->where('type', 'Salida por venta')
            ->with(['variant.product.category'])
            ->orderByDesc('movement_date')
            ->orderByDesc('id');

        if ($dateFrom) $query->where('movement_date', '>=', $dateFrom);
        if ($dateTo)   $query->where('movement_date', '<=', $dateTo);

        $movements = $query->get();

        // Aggregate by product
        $byProduct = [];
        foreach ($movements as $m) {
            $variant  = $m->variant;
            $product  = $variant?->product;
            $name     = $product?->name ?? 'Producto';
            $category = $product?->category?->nombre ?? '—';
            $brand    = $variant?->brand ?: ($product?->brand ?? '—');
            $material = $variant?->material ?: ($product?->material ?? '—');
            $price    = (float) ($variant?->sale_price     ?? 0);
            $purchase = (float) ($variant?->purchase_price ?? 0);
            $qty      = (int) $m->quantity;

            if (!isset($byProduct[$name])) {
                $byProduct[$name] = [
                    'nombre'   => $name,
                    'categoria'=> $category,
                    'marca'    => $brand,
                    'material' => $material,
                    'unidades' => 0,
                    'ingreso'  => 0,
                    'ganancia' => 0,
                    'variantes'=> [],
                ];
            }

            $byProduct[$name]['unidades'] += $qty;
            $byProduct[$name]['ingreso']  += $price * $qty;
            $byProduct[$name]['ganancia'] += ($price - $purchase) * $qty;

            // Aggregate variants
            $vKey = ($variant?->variant_type ?? '') . ':' . ($variant?->variant_value ?? '') . ':' . ($variant?->color ?? '');
            if (!isset($byProduct[$name]['variantes'][$vKey])) {
                $byProduct[$name]['variantes'][$vKey] = [
                    'desc'     => $variant?->variant_type
                        ? "{$variant->variant_type}: {$variant->variant_value}"
                        : '—',
                    'color'    => $variant?->color ?? '—',
                    'unidades' => 0,
                    'precio'   => $price,
                ];
            }
            $byProduct[$name]['variantes'][$vKey]['unidades'] += $qty;
        }

        // Sort by units desc, flatten variants
        usort($byProduct, fn($a, $b) => $b['unidades'] - $a['unidades']);
        foreach ($byProduct as &$p) {
            usort($p['variantes'], fn($a, $b) => $b['unidades'] - $a['unidades']);
            $p['variantes'] = array_values($p['variantes']);
        }
        unset($p);

        $products     = collect($byProduct);
        $totalUnits   = $products->sum('unidades');
        $totalRevenue = $products->sum('ingreso');
        $totalProfit  = $products->sum('ganancia');
        $count        = $products->count();

        $period = match (true) {
            $dateFrom && $dateTo && $dateFrom === $dateTo => "Fecha: {$dateFrom}",
            $dateFrom && $dateTo => "Del {$dateFrom} al {$dateTo}",
            $dateFrom => "Desde {$dateFrom}",
            $dateTo   => "Hasta {$dateTo}",
            default   => 'Historico completo',
        };

        $exportedAt = now()->setTimezone('America/La_Paz')->format('d/m/Y H:i');

        $pdf = Pdf::loadView('reports.productos', compact(
            'products', 'totalUnits', 'totalRevenue', 'totalProfit', 'count', 'period', 'exportedAt'
        ))->setPaper('a4', 'landscape');

        return $pdf->download('productos_' . ($dateFrom ?? 'todo') . '_' . ($dateTo ?? 'todo') . '.pdf');
    }

    public function ventas(Request $request)
    {
        $dateFrom = $request->input('date_from');
        $dateTo   = $request->input('date_to');

        $query = InventoryMovement::query()
            ->where('type', 'Salida por venta')
            ->with(['variant.product.category'])
            ->orderByDesc('movement_date')
            ->orderByDesc('id');

        if ($dateFrom) {
            $query->where('movement_date', '>=', $dateFrom);
        }
        if ($dateTo) {
            $query->where('movement_date', '<=', $dateTo);
        }

        $movements = $query->get()->map(function (InventoryMovement $m) {
            $obs     = $m->observations ?? '';
            $lines   = explode("\n", $obs);
            $metaLine = '';
            $obsLines = [];

            foreach ($lines as $line) {
                if (
                    str_contains($line, 'CI:') ||
                    str_contains($line, 'Tel:') ||
                    str_contains($line, 'Pago:')
                ) {
                    $metaLine = $line;
                } else {
                    $obsLines[] = $line;
                }
            }

            preg_match('/CI:\s*([^|]+)/', $metaLine, $ciM);
            preg_match('/Tel:\s*([^|]+)/', $metaLine, $telM);
            preg_match('/Pago:\s*([^|]+)/', $metaLine, $pagoM);

            $variant = $m->variant;
            $product = $variant?->product;
            $price         = (float) ($variant?->sale_price ?? 0);
            $purchasePrice = (float) ($variant?->purchase_price ?? 0);
            $qty           = (int) $m->quantity;

            return [
                'fecha'       => $m->movement_date?->format('d/m/Y') ?? '-',
                'producto'    => $product?->name ?? '-',
                'categoria'   => $variant?->product?->category?->nombre ?? '-',
                'marca'       => $variant?->brand ?: ($product?->brand ?? '-'),
                'material'    => $variant?->material ?: ($product?->material ?? '-'),
                'color'       => $variant?->color ?? '-',
                'variante'    => $variant?->variant_type
                    ? "{$variant->variant_type}: {$variant->variant_value}"
                    : '-',
                'cliente'     => $m->responsible ?? '-',
                'ci'          => isset($ciM[1])   ? trim($ciM[1])   : '-',
                'telefono'    => isset($telM[1])  ? trim($telM[1])  : '-',
                'pago'        => isset($pagoM[1]) ? trim($pagoM[1]) : '-',
                'cantidad'    => $qty,
                'compra'      => $purchasePrice,
                'precio'      => $price,
                'total'       => $price * $qty,
                'ganancia'    => ($price - $purchasePrice) * $qty,
                'observacion' => trim(implode("\n", $obsLines)) ?: null,
            ];
        });

        $totalRevenue = $movements->sum('total');
        $totalProfit  = $movements->sum('ganancia');
        $totalUnits   = $movements->sum('cantidad');
        $count        = $movements->count();

        // Group by month (key: YYYY-MM) sorted chronologically descending
        $meses = [
            '01' => 'Enero', '02' => 'Febrero', '03' => 'Marzo',
            '04' => 'Abril', '05' => 'Mayo',    '06' => 'Junio',
            '07' => 'Julio', '08' => 'Agosto',  '09' => 'Septiembre',
            '10' => 'Octubre','11' => 'Noviembre','12' => 'Diciembre',
        ];

        $byMonth = $movements->groupBy(function ($row) {
            // fecha is d/m/Y — extract Y-m for grouping
            $parts = explode('/', $row['fecha']);
            return isset($parts[2], $parts[1]) ? "{$parts[2]}-{$parts[1]}" : 'Sin fecha';
        })->sortKeysDesc()->map(function ($rows, $key) use ($meses) {
            $parts = explode('-', $key);
            $label = isset($parts[0], $parts[1])
                ? ($meses[$parts[1]] ?? $parts[1]) . ' ' . $parts[0]
                : $key;
            return [
                'label'   => $label,
                'rows'    => $rows,
                'revenue' => $rows->sum('total'),
                'profit'  => $rows->sum('ganancia'),
                'units'   => $rows->sum('cantidad'),
                'count'   => $rows->count(),
            ];
        });

        $period = match (true) {
            $dateFrom && $dateTo && $dateFrom === $dateTo => "Fecha: {$dateFrom}",
            $dateFrom && $dateTo => "Del {$dateFrom} al {$dateTo}",
            $dateFrom => "Desde {$dateFrom}",
            $dateTo   => "Hasta {$dateTo}",
            default   => 'Historico completo',
        };

        $exportedAt = now()->setTimezone('America/La_Paz')->format('d/m/Y H:i');

        $pdf = Pdf::loadView('reports.ventas', compact(
            'movements',
            'byMonth',
            'totalRevenue',
            'totalProfit',
            'totalUnits',
            'count',
            'period',
            'exportedAt'
        ))->setPaper('a4', 'landscape');

        $filename = 'ventas_' . ($dateFrom ?? 'todo') . '_' . ($dateTo ?? 'todo') . '.pdf';

        return $pdf->download($filename);
    }
}
