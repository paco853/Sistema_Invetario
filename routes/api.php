<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\InventoryMovementController;
use App\Http\Controllers\Api\ProductCatalogItemController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReportPdfController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// ── Autenticación (públicas) ─────────────────────────────────────────────────
Route::post('/auth/login',  [AuthController::class, 'login']);

// ── Rutas protegidas ─────────────────────────────────────────────────────────
Route::middleware('auth.token')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/user',   [AuthController::class, 'user']);

    Route::get('/categories',          [CategoryController::class, 'index']);
    Route::post('/categories',         [CategoryController::class, 'store']);
    Route::post('/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    Route::get('/product-catalog-items',    [ProductCatalogItemController::class, 'index']);
    Route::post('/product-catalog-items',   [ProductCatalogItemController::class, 'store']);
    Route::delete('/product-catalog-items/{productCatalogItem}', [ProductCatalogItemController::class, 'destroy']);

    Route::get('/products',          [ProductController::class, 'index']);
    Route::get('/products/{product}',[ProductController::class, 'show']);
    Route::post('/products',         [ProductController::class, 'store']);
    Route::post('/products/{product}',[ProductController::class, 'update']);
    Route::delete('/products/{product}',[ProductController::class, 'destroy']);

    Route::get('/inventory-movements',  [InventoryMovementController::class, 'index']);
    Route::get('/inventory-stock',      [InventoryMovementController::class, 'stockIndex']);
    Route::post('/inventory-movements', [InventoryMovementController::class, 'store']);
    Route::post('/product-variants/{productVariant}/inventory-control', [InventoryMovementController::class, 'updateVariantControl']);

    Route::post('/sales', [SaleController::class, 'store']);

    Route::get('/reports/pdf/ventas',    [ReportPdfController::class, 'ventas']);
    Route::get('/reports/pdf/productos', [ReportPdfController::class, 'productos']);
    Route::get('/reports/pdf/inventario', [ReportPdfController::class, 'inventario']);

    Route::get('/users',          [UserController::class, 'index']);
    Route::post('/users',         [UserController::class, 'store']);
    Route::post('/users/{user}',  [UserController::class, 'update']);
    Route::delete('/users/{user}',[UserController::class, 'destroy']);
});
