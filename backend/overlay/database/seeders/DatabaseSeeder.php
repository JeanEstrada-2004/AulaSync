<?php

namespace Database\Seeders;

use App\Models\Assessment;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $teacher = Teacher::create([
            'id' => (string) Str::uuid(),
            'name' => 'Docente Demo',
            'email' => 'doc@demo.edu',
            'password' => bcrypt('demo123'),
        ]);

        $classrooms = Classroom::factory(2)->create([
            'teacher_id' => $teacher->id,
        ]);

        foreach ($classrooms as $classroom) {
            $students = Student::factory(10)->create([
                'classroom_id' => $classroom->id,
            ]);

            $assessments = Assessment::factory(2)->create([
                'classroom_id' => $classroom->id,
            ]);

            // ~30 grades
            foreach ($assessments as $assessment) {
                foreach ($students->random(15) as $student) {
                    Grade::factory()->create([
                        'assessment_id' => $assessment->id,
                        'student_id' => $student->id,
                        'updated_by_role' => 'SYSTEM',
                    ]);
                }
            }
        }
    }
}

