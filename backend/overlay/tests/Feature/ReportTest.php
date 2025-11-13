<?php

use App\Models\Assessment;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Teacher;

it('retorna agregados por aula', function () {
    $t = Teacher::factory()->create(['password' => bcrypt('x')]);
    $classroom = Classroom::factory()->create(['teacher_id' => $t->id]);
    $students = Student::factory(3)->create(['classroom_id' => $classroom->id]);
    $assessment = Assessment::factory()->create(['classroom_id' => $classroom->id]);
    foreach ($students as $s) {
        Grade::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'assessment_id' => $assessment->id,
            'student_id' => $s->id,
            'score' => 15,
            'updated_at' => now(),
            'updated_by_role' => 'SYSTEM',
        ]);
    }

    $token = $t->createToken('api')->plainTextToken;
    $res = $this->getJson('/api/reports/summary?classroom='.$classroom->id.'&period=2025-10', [
        'Authorization' => 'Bearer '.$token,
    ])->assertOk();

    $res->assertJsonStructure(['classroomId', 'period', 'pct_completed', 'avg_score', 'total_time']);
});

