<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
    @page { margin: 10mm 10mm; size: A4 portrait; }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
        background: #fff;
        color: #10233f;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10px;
    }

    .content { padding: 14px 16px 0; }

    /* ── Header ── */
    .topbar { background: #0b213b; color: #fff; padding: 14px 18px 12px; }
    .brand  { color: #ffffff; font-size: 17px; font-weight: 800; line-height: 1; }
    .report-title {
        font-size: 9px; font-weight: 700; letter-spacing: 1.4px;
        margin-top: 4px; text-transform: uppercase; color: #b9c8d8;
    }
    .meta-bar {
        border-top: 1px solid rgba(255,255,255,0.14);
        color: #d5e0ec; font-size: 8px;
        margin-top: 10px; padding-top: 7px; width: 100%;
    }
    .meta-bar strong { color: #fff; }

    /* ── Summary ── */
    .summary { border: 1px solid #dbe8ee; border-top: 0; width: 100%; border-collapse: collapse; }
    .summary td { padding: 10px 14px; width: 33.33%; border-right: 1px solid #dbe8ee; background: #f5fbfb; }
    .summary td:last-child { border-right: 0; }
    .s-label { color: #6b8197; font-size: 7px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; }
    .s-value { color: #10233f; font-size: 16px; font-weight: 900; margin-top: 4px; }
    .s-value.accent { color: #10233f; }

    /* ── Main table ── */
    .main-table {
        width: 100%; border-collapse: collapse;
        border: 1px solid #dbe3ec;
    }
    .main-table thead tr { background: #12365d; }
    .main-table th {
        color: #fff; font-size: 7px; font-weight: 900;
        letter-spacing: 0.5px; padding: 8px 12px;
        text-align: left; text-transform: uppercase;
    }
    .main-table th.right { text-align: right; }
    .main-table td {
        border-bottom: 1px solid #e7edf4;
        color: #233752; padding: 11px 12px; vertical-align: middle;
    }
    .main-table tr:nth-child(even) td { background: #f8fbfd; }

    .rank {
        color: #10233f;
        font-size: 9px;
        font-weight: 900;
    }

    .prod-name { font-size: 11px; font-weight: 900; color: #0b213b; }
    .prod-sub  { font-size: 7.5px; color: #7a90a8; margin-top: 2px; }

    .badge {
        background: #e9f7f7; border-radius: 8px; color: #158a8a;
        display: inline-block; font-size: 7px; font-weight: 900;
        padding: 2px 7px; text-transform: uppercase;
    }

    .qty   { font-size: 13px; font-weight: 900; color: #10233f; text-align: center; }
    .money { font-weight: 800; color: #10233f; text-align: right; white-space: nowrap; }
    .total-money { font-weight: 900; color: #10233f; text-align: right; white-space: nowrap; font-size: 11px; }

    /* ── Totals ── */
    .totals { width: 100%; border-collapse: collapse; border: 1px solid #12365d; border-top: 0; }
    .totals td {
        background: #0b213b; color: #fff;
        font-size: 8px; font-weight: 900; padding: 9px 12px; text-transform: uppercase;
    }
    .totals .t-money { color: #ffffff; font-size: 11px; text-align: right; }

    /* ── Footer ── */
    .footer {
        border-top: 1px solid #e3eaf2; color: #91a4b8;
        font-size: 7px; margin: 14px 16px 0; padding-top: 7px; width: auto;
    }
</style>
</head>
<body>

{{-- Header --}}
<div class="topbar">
    <div class="brand">Tienda Deportiva Verito</div>
    <div class="report-title">Reporte de productos vendidos</div>
</div>

{{-- Summary --}}
<table class="summary">
    <tr>
        <td>
            <div class="s-label">Productos distintos</div>
            <div class="s-value">{{ $count }}</div>
        </td>
        <td>
            <div class="s-label">Unidades vendidas</div>
            <div class="s-value">{{ $totalUnits }}</div>
        </td>
        <td>
            <div class="s-label">Ingresos totales</div>
            <div class="s-value accent">Bs {{ number_format($totalRevenue, 2) }}</div>
        </td>
    </tr>
</table>

{{-- Table --}}
<div class="content">
@if($products->isEmpty())
    <div style="padding:24px;text-align:center;color:#7890a8;border:1px solid #dbe3ec;border-top:0;">
        Sin ventas en este período.
    </div>
@else
<table class="main-table">
    <thead>
        <tr>
            <th style="width:4%;">#</th>
            <th style="width:36%;">Producto</th>
            <th style="width:16%;">Categoria</th>
            <th style="width:14%;">Marca / Material</th>
            <th class="right" style="width:12%;">Unidades</th>
            <th class="right" style="width:18%;">Ingreso total</th>
        </tr>
    </thead>
    <tbody>
        @foreach($products as $i => $p)
        <tr>
            <td>
                <span class="rank">{{ $i + 1 }}</span>
            </td>
            <td>
                <div class="prod-name">{{ $p['nombre'] }}</div>
                @if(count($p['variantes']) > 0)
                    <div class="prod-sub">
                        {{ count($p['variantes']) }} variante{{ count($p['variantes']) !== 1 ? 's' : '' }}:
                        {{ collect($p['variantes'])->map(fn($v) => $v['desc'] . ($v['color'] !== '—' ? ' ' . $v['color'] : '') . ' (' . $v['unidades'] . 'u.)')->implode(', ') }}
                    </div>
                @endif
            </td>
            <td>
                <span class="badge">{{ $p['categoria'] }}</span>
            </td>
            <td>
                <div style="font-size:8.5px;font-weight:700;color:#233752;">{{ $p['marca'] }}</div>
                <div style="font-size:7.5px;color:#7a90a8;margin-top:2px;">{{ $p['material'] }}</div>
            </td>
            <td class="qty">{{ $p['unidades'] }}</td>
            <td class="total-money">Bs {{ number_format($p['ingreso'], 2) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>

<table class="totals">
    <tr>
        <td style="width:70%;">Total general - {{ $count }} productos</td>
        <td class="t-money" style="width:12%;">{{ $totalUnits }} u.</td>
        <td class="t-money" style="width:18%;">Bs {{ number_format($totalRevenue, 2) }}</td>
    </tr>
</table>
@endif
</div>

{{-- Footer --}}
<table class="footer"><tr>
    <td>Tienda Deportiva Verito - Reporte de Productos</td>
    <td style="text-align:right;">Generado el {{ $exportedAt }}</td>
</tr></table>

</body>
</html>
