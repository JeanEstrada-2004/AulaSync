<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\Teacher;
use App\Models\User;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
            'role' => 'required|string',
        ]);

        $role = strtoupper($data['role']);

        // Demo TEACHER
        if ($data['email'] === 'doc@demo.edu' && $data['password'] === 'demo123' && $role === 'TEACHER') {
            $teacher = Teacher::firstOrCreate(
                ['email' => 'doc@demo.edu'],
                ['id' => (string) Str::uuid(), 'name' => 'Docente Demo', 'password' => Hash::make('demo123')]
            );
            return response()->json([
                'token' => 'user-token',
                'role' => 'TEACHER',
                'teacher_id' => $teacher->id,
                'sync_token' => env('SYNC_TOKEN'),
            ]);
        }

        if ($role === 'TEACHER') {
            $teacher = Teacher::where('email', $data['email'])->first();
            if (!$teacher || !Hash::check($data['password'], $teacher->password)) {
                return response()->json(['message' => 'Credenciales inválidas'], 401);
            }
            return response()->json([
                'token' => 'user-token',
                'role' => 'TEACHER',
                'teacher_id' => $teacher->id,
                'sync_token' => env('SYNC_TOKEN'),
            ]);
        }

        $user = User::where('email', $data['email'])->where('role', $role)->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Credenciales inválidas'], 401);
        }
        return response()->json([
            'token' => 'user-token',
            'role' => $user->role,
            'sync_token' => env('SYNC_TOKEN'),
        ]);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|string|email',
            'password' => 'required|string|min:3',
            'role' => 'required|string',
        ]);
        $role = strtoupper($data['role']);

        if ($role === 'TEACHER') {
            $exists = Teacher::where('email', $data['email'])->exists();
            if ($exists) return response()->json(['message' => 'Email ya registrado'], 422);
            $teacher = Teacher::create([
                'id' => (string) Str::uuid(),
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
            ]);
            return response()->json([
                'token' => 'user-token',
                'role' => 'TEACHER',
                'teacher_id' => $teacher->id,
                'sync_token' => env('SYNC_TOKEN'),
            ], 201);
        }

        $exists = User::where('email', $data['email'])->exists();
        if ($exists) return response()->json(['message' => 'Email ya registrado'], 422);
        $user = User::create([
            'id' => (string) Str::uuid(),
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $role,
        ]);
        return response()->json([
            'token' => 'user-token',
            'role' => $user->role,
            'sync_token' => env('SYNC_TOKEN'),
        ], 201);
    }
}

