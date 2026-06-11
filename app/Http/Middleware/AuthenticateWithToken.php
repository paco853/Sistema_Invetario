<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;

class AuthenticateWithToken
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'No autenticado.'], 401);
        }

        $user = User::where('api_token', $token)->where('activo', true)->first();

        if (!$user) {
            return response()->json(['message' => 'Token inválido o usuario inactivo.'], 401);
        }

        $request->setUserResolver(fn () => $user);

        return $next($request);
    }
}
