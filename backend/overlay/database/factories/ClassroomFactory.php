<?php

namespace Database\Factories;

use App\Models\Classroom;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ClassroomFactory extends Factory
{
    protected $model = Classroom::class;

    public function definition(): array
    {
        return [
            'id' => (string) Str::uuid(),
            'name' => 'Aula '.$this->faker->randomDigitNotNull(),
        ];
    }
}

