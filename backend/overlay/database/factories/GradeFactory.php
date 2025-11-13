<?php

namespace Database\Factories;

use App\Models\Grade;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class GradeFactory extends Factory
{
    protected $model = Grade::class;

    public function definition(): array
    {
        return [
            'id' => (string) Str::uuid(),
            'score' => $this->faker->numberBetween(0, 20),
            'updated_at' => now(),
            'updated_by_role' => 'SYSTEM',
        ];
    }
}

