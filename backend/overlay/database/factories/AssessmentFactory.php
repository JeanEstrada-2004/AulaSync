<?php

namespace Database\Factories;

use App\Models\Assessment;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class AssessmentFactory extends Factory
{
    protected $model = Assessment::class;

    public function definition(): array
    {
        return [
            'id' => (string) Str::uuid(),
            'title' => 'Evaluación '.$this->faker->word(),
            'date' => $this->faker->dateTimeThisYear(),
        ];
    }
}

