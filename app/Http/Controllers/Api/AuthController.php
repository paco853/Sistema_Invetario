<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('username', $data['username'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Usuario o contraseña incorrectos.'], 401);
        }

        if (!$user->activo) {
            return response()->json(['message' => 'Tu cuenta está desactivada.'], 403);
        }

        $token = bin2hex(random_bytes(40));
        $user->update(['api_token' => $token]);

        return response()->json([
            'token' => $token,
            'user'  => $user->only(['id', 'name', 'username', 'email', 'role']),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user) {
            $user->update(['api_token' => null]);
        }

        return response()->json(['message' => 'Sesión cerrada.']);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json($request->user()->only(['id', 'name', 'username', 'email', 'role']));
    }
}
