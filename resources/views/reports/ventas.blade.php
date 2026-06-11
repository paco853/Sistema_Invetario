<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
    @page {
        margin: 9mm 8mm;
        size: A4 landscape;
    }

    * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
    }

    body {
        background: #ffffff;
        color: #10233f;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10px;
    }

    .page {
        width: 100%;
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

    .title {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 1.4px;
        margin-top: 5px;
        text-transform: uppercase;
        color: #b9c8d8;
    }

    .meta {
        border-top: 1px solid rgba(255, 255, 255, 0.14);
        color: #d5e0ec;
        font-size: 8px;
        margin-top: 12px;
        padding-top: 8px;
        width: 100%;
    }

    .meta strong {
        color: #ffffff;
    }

    .summary {
        border: 1px solid #dbe8ee;
        border-top: 0;
        width: 100%;
        border-collapse: collapse;
    }

    .summary td {
        padding: 10px 14px;
        width: 25%;
        border-right: 1px solid #dbe8ee;
        background: #f5fbfb;
    }

    .summary td:last-child {
        border-right: 0;
    }

    .summary-label {
        color: #6b8197;
        font-size: 7px;
        font-weight: 800;
        letter-spacing: 0.8px;
        text-transform: uppercase;
    }

    .summary-value {
        color: #10233f;
        font-size: 14px;
        font-weight: 900;
        margin-top: 4px;
    }

    .summary-value.accent {
        color: #10233f;
    }

    .section {
        background: #eef6f6;
        border-left: 4px solid #334e68;
        color: #10233f;
        font-size: 8px;
        font-weight: 900;
        letter-spacing: 1px;
        margin-top: 14px;
        padding: 8px 12px;
        text-transform: uppercase;
    }

    .content {
        padding: 0 14px 12px;
    }

    .sales-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        border: 1px solid #dbe3ec;
        border-top: 0;
    }

    .sales-table th {
        background: #12365d;
        color: #ffffff;
        font-size: 7px;
        font-weight: 900;
        letter-spacing: 0.5px;
        padding: 7px 8px;
        text-align: left;
        text-transform: uppercase;
    }

    .sales-table td {
        border-bottom: 1px solid #e7edf4;
        color: #233752;
        line-height: 1.35;
        padding: 8px;
        vertical-align: top;
    }

    .sales-table tr:nth-child(even) td {
        background: #f8fbfd;
    }

    .date {
        color: #64748b;
        font-size: 8px;
        font-weight: 700;
        white-space: nowrap;
    }

    .product-name {
        color: #0b213b;
        font-size: 10px;
        font-weight: 900;
        margin-bottom: 3px;
    }

    .product-meta {
        color: #60758d;
        font-size: 7.5px;
    }

    .note {
        color: #8a9aad;
        font-size: 7px;
        margin-top: 3px;
    }

    .client-name {
        color: #0b213b;
        font-size: 9px;
        font-weight: 800;
    }

    .client-meta {
        color: #60758d;
        font-size: 7.5px;
        margin-top: 3px;
    }

    .badge {
        background: #e9f7f7;
        border-radius: 10px;
        color: #158a8a;
        display: inline-block;
        font-size: 7px;
        font-weight: 900;
        padding: 3px 7px;
        text-transform: uppercase;
    }

    .right {
        text-align: right;
    }

    .qty {
        color: #0b213b;
        font-size: 11px;
        font-weight: 900;
    }

    .money {
        color: #10233f;
        font-weight: 800;
        white-space: nowrap;
    }

    .total {
        color: #10233f;
        font-size: 10px;
        font-weight: 900;
        white-space: nowrap;
    }

    .totals {
        width: 100%;
        border-collapse: collapse;
        border: 1px solid #12365d;
        border-top: 0;
    }

    .totals td {
        background: #0b213b;
        color: #ffffff;
        font-size: 8px;
        font-weight: 900;
        padding: 8px;
        text-transform: uppercase;
    }

    .totals .total-money {
        color: #ffffff;
        font-size: 10px;
        text-align: right;
    }

    .empty {
        border: 1px solid #dbe3ec;
        color: #7890a8;
        font-size: 12px;
        padding: 34px;
        text-align: center;
    }

    .footer {
        border-top: 1px solid #e3eaf2;
        color: #91a4b8;
        font-size: 7px;
        margin-top: 14px;
        padding-top: 8px;
        width: 100%;
    }
</style>
</head>
<body>
<div class="page">
    <div class="topbar">
        <div class="brand">Tienda Deportiva Verito</div>
        <div class="title">Reporte de ventas</div>
    </div>

    <table class="summary">
        <tr>
            <td>
                <div class="summary-label">Ingresos totales</div>
                <div class="summary-value accent">Bs {{ number_format($totalRevenue, 2) }}</div>
            </td>
            <td>
                <div class="summary-label">Ventas registradas</div>
                <div class="summary-value">{{ $count }}</div>
            </td>
            <td>
                <div class="summary-label">Unidades vendidas</div>
                <div class="summary-value">{{ $totalUnits }}</div>
            </td>
            <td>
                <div class="summary-label">Ganancia total</div>
                <div class="summary-value">Bs {{ number_format($totalProfit, 2) }}</div>
            </td>
        </tr>
    </table>

    <div class="content">

        @if($movements->isEmpty())
            <div class="empty">Sin ventas en este periodo.</div>
        @else

            {{-- ── Una sección por mes ── --}}
            @foreach($byMonth as $mes)

            <div class="section">
                {{ $mes['label'] }}
                &nbsp;&mdash;&nbsp;
                {{ $mes['count'] }} {{ $mes['count'] === 1 ? 'venta' : 'ventas' }}
                &nbsp;|&nbsp;
                {{ $mes['units'] }} u.
                &nbsp;|&nbsp;
                Total: Bs {{ number_format($mes['revenue'], 2) }}
            </div>

            <table class="sales-table">
                <thead>
                    <tr>
                        <th style="width: 8%;">Fecha</th>
                        <th style="width: 28%;">Producto</th>
                        <th style="width: 16%;">Cliente</th>
                        <th style="width: 8%;">Pago</th>
                        <th class="right" style="width: 6%;">Cant.</th>
                        <th class="right" style="width: 8%;">Compra</th>
                        <th class="right" style="width: 8%;">Venta</th>
                        <th class="right" style="width: 9%;">Ganancia</th>
                        <th class="right" style="width: 9%;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($mes['rows'] as $row)
                        <tr>
                            <td class="date">{{ $row['fecha'] }}</td>
                            <td>
                                <div class="product-name">{{ $row['producto'] }}</div>
                                <div class="product-meta">
                                    {{ $row['categoria'] }} / {{ $row['marca'] }} / {{ $row['material'] }}
                                    <br>Color: {{ $row['color'] }} | {{ $row['variante'] }}
                                </div>
                                @if($row['observacion'])
                                    <div class="note">{{ mb_strlen($row['observacion']) > 90 ? mb_substr($row['observacion'], 0, 90) . '...' : $row['observacion'] }}</div>
                                @endif
                            </td>
                            <td>
                                <div class="client-name">{{ $row['cliente'] }}</div>
                                <div class="client-meta">CI: {{ $row['ci'] }}<br>Tel: {{ $row['telefono'] }}</div>
                            </td>
                            <td><span class="badge">{{ $row['pago'] }}</span></td>
                            <td class="right qty">{{ $row['cantidad'] }}</td>
                            <td class="right money">Bs {{ number_format($row['compra'], 2) }}</td>
                            <td class="right money">Bs {{ number_format($row['precio'], 2) }}</td>
                            <td class="right total">Bs {{ number_format($row['ganancia'], 2) }}</td>
                            <td class="right total">Bs {{ number_format($row['total'], 2) }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            {{-- Subtotal del mes --}}
            <table class="totals" style="margin-bottom: 4px;">
                <tr>
                    <td style="width: 63%; font-size:7px; color:#9ab8cc;">Subtotal {{ $mes['label'] }}</td>
                    <td class="right" style="width: 7%; font-size:7px; color:#9ab8cc;">{{ $mes['units'] }} u.</td>
                    <td style="width: 9%;"></td>
                    <td style="width: 9%;"></td>
                    <td class="total-money" style="width: 9%; font-size:9px;">Bs {{ number_format($mes['profit'], 2) }}</td>
                    <td class="total-money" style="width: 9%; font-size:9px;">Bs {{ number_format($mes['revenue'], 2) }}</td>
                </tr>
            </table>

            @endforeach

            {{-- Total general --}}
            <table class="totals" style="margin-top: 10px;">
                <tr>
                    <td style="width: 63%;">Total general</td>
                    <td class="right" style="width: 7%;">{{ $totalUnits }} u.</td>
                    <td style="width: 9%;"></td>
                    <td style="width: 9%;"></td>
                    <td class="total-money" style="width: 9%;">Bs {{ number_format($totalProfit, 2) }}</td>
                    <td class="total-money" style="width: 9%;">Bs {{ number_format($totalRevenue, 2) }}</td>
                </tr>
            </table>

        @endif

        <table class="footer">
            <tr>
                <td>Tienda Deportiva Verito - Reporte de Ventas</td>
                <td style="text-align:right;">Generado el {{ $exportedAt }}</td>
            </tr>
        </table>
    </div>
</div>
</body>
</html>
