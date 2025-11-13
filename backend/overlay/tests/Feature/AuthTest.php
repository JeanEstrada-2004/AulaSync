<?php

use App\Models\Teacher;

it('login correcto devuelve token', function () {
    $teacher = Teacher::factory()->create([
        'email' => 'doc@demo.edu',
        'password' => bcrypt('demo123'),
    ]);

    $resp = $this->postJson('/api/auth/login', [
        'email' => 'doc@demo.edu',
        'password' => 'demo123',
    ]);

    $resp->assertOk()->assertJsonStructure(['token']);
});

it('login incorrecto devuelve 401', function () {
    $resp = $this->postJson('/api/auth/login', [
        'email' => 'no@existe',
        'password' => 'bad',
    ]);
    $resp->assertStatus(401);
});

