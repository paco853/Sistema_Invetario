<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'nombre',
        'descripcion',
        'campo_principal_variante',
        'opciones_variante',
        'usa_color',
        'usa_seccion',
        'secciones',
        'usa_marca',
        'usa_material',
        'activa',
    ];

    protected $casts = [
        'opciones_variante' => 'array',
        'secciones' => 'array',
        'usa_color' => 'boolean',
        'usa_seccion' => 'boolean',
        'usa_marca' => 'boolean',
        'usa_material' => 'boolean',
        'activa' => 'boolean',
    ];
}
