<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
    @page { margin: 9mm 8mm; size: A4 landscape; }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
        background: #ffffff;
        color: #10233f;
        font-family: DejaVu Sans, Arial, Helvetica, sans-serif;
        font-size: 9px;
    }

    .topbar {
        background: #0b213b;
        color: #ffffff;
        padding: 16px 18px 14px;
    }

    .brand {
        color: #ffffff;
        font-size: 17px;
        font-weight: 800;
        line-height: 1;
    }

    .report-title {
        color: #c4d1df;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 1.4px;
        margin-top: 5px;
        text-transform: uppercase;
    }

    .meta {
        border-top: 1px solid rgba(255, 255, 255, 0.14);
        color: #d8e2ed;
        font-size: 8px;
        margin-top: 12px;
        padding-top: 8px;
        width: 100%;
    }

    .meta strong { color: #ffffff; }

    .summary {
        border: 1px solid #dbe8ee;
        border-top: 0;
        width: 100%;
        border-collapse: collapse;
    }

    .summary td {
        background: #f5fbfb;
        border-right: 1px solid #dbe8ee;
        padding: 10px 12px;
        width: 20%;
    }

    .summary td:last-child { border-right: 0; }

    .summary-label {
        color: #6b8197;
        font-size: 7px;
        font-weight: 800;
        letter-spacing: 0.8px;
        text-transform: uppercase;
    }

    .summary-value {
        color: #10233f;
        font-size: 15px;
        font-weight: 900;
        margin-top: 4px;
    }

    .content { padding: 14px 14px 0; }

    .table {
        width: 100%;
        border-collapse: collapse;
        border: 1px solid #dbe3ec;
    }

    .table th {
        background: #12365d;
        color: #ffffff;
        font-size: 7px;
        font-weight: 900;
        letter-spacing: 0.5px;
        padding: 8px 7px;
        text-align: left;
        text-transform: uppercase;
    }

    .table td {
        border-bottom: 1px solid #e7edf4;
        color: #233752;
        padding: 8px 7px;
        vertical-align: middle;
    }

    .table tr:nth-child(even) td { background: #f8fbfd; }

    .product { color: #0b213b; font-weight: 900; }
    .muted { color: #6b8197; }
    .num { color: #10233f; font-weight: 900; text-align: right; }

    .status {
        color: #10233f;
        font-size: 8px;
        font-weight: 900;
        text-transform: uppercase;
    }

    .footer {
        border-top: 1px solid #e3eaf2;
        color: #91a4b8;
        font-size: 7px;
        margin: 14px 14px 0;
        padding-top: 7px;
        width: auto;
    }
</style>
</head>
<body>
<div class="topbar">
    <div class="brand">Tienda Deportiva Verito</div>
    <div class="report-title">Reporte de inventario</div>
    <table class="meta">
        <tr>
            <td>Generado: <strong>{{ $exportedAt }}</strong></td>
        </tr>
    </table>
</div>

<table class="summary">
    <tr>
        <td>
            <div class="summary-label">Variantes</div>
            <div class="summary-value">{{ $totalVariants }}</div>
        </td>
        <td>
            <div class="summary-label">Stock disponible</div>
            <div class="summary-value">{{ $totalStock }} u.</div>
        </td>
        <td>
            <div class="summary-label">En stock</div>
            <div class="summary-value">{{ $inStock }}</div>
        </td>
        <td>
            <div class="summary-label">Stock bajo</div>
            <div class="summary-value">{{ $lowStock }}</div>
        </td>
        <td>
            <div class="summary-label">Agotados</div>
            <div class="summary-value">{{ $outOfStock }}</div>
        </td>
    </tr>
</table>

<div class="content">
@if($variants->isEmpty())
    <div style="padding:28px;text-align:center;color:#7890a8;border:1px solid #dbe3ec;">
        Sin productos en inventario.
    </div>
@else
    <table class="table">
        <thead>
            <tr>
                <th style="width:15%;">Producto</th>
                <th style="width:9%;">Variante</th>
                <th style="width:9%;">Categoria</th>
                <th style="width:9%;">Marca</th>
                <th style="width:9%;">Material</th>
                <th style="width:8%;">Color</th>
                <th style="width:6%; text-align:right;">Stock</th>
                <th style="width:6%; text-align:right;">Minimo</th>
                <th style="width:9%;">Estado</th>
                <th style="width:9%;">Seccion</th>
                <th style="width:11%;">Ubicacion</th>
            </tr>
        </thead>
        <tbody>
            @foreach($variants as $item)
                <tr>
                    <td class="product">{{ $item['producto'] }}</td>
                    <td class="muted">{{ $item['variante'] }}</td>
                    <td>{{ $item['categoria'] }}</td>
                    <td>{{ $item['marca'] }}</td>
                    <td>{{ $item['material'] }}</td>
                    <td>{{ $item['color'] }}</td>
                    <td class="num">{{ $item['stock'] }}</td>
                    <td class="num">{{ $item['minimo'] }}</td>
                    <td><span class="status">{{ $item['estado'] }}</span></td>
                    <td>{{ $item['seccion'] }}</td>
                    <td>{{ $item['ubicacion'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
@endif
</div>

<table class="footer">
    <tr>
        <td>Tienda Deportiva Verito - Reporte de Inventario</td>
        <td style="text-align:right;">Generado el {{ $exportedAt }}</td>
    </tr>
</table>
</body>
</html>
