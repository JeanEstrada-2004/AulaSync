<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|string',
            'password' => 'required|string',
        ]);

        // Credenciales demo aceptadas
        if ($data['email'] === 'doc@demo.edu' && $data['password'] === 'demo123') {
            return response()->json(['token' => 'demo-token']);
        }

        // O valida contra tabla users
        $user = DB::table('users')->where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Credenciales inválidas'], 401);
        }

        // Token trivial para MVP (no Sanctum)
        return response()->json(['token' => 'user-token']);
    }
}

