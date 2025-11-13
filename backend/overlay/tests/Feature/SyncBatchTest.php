<?php

use App\Models\Assessment;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Teacher;

function authHeaders(): array {
    $t = Teacher::factory()->create(['password' => bcrypt('demo123')]);
    $token = $t->createToken('api')->plainTextToken;
    return ['Authorization' => 'Bearer '.$token];
}

it('idempotencia de sync por (deviceId, opId)', function () {
    $headers = authHeaders();
    $classroom = Classroom::factory()->create(['teacher_id' => Teacher::factory()->create()->id]);
    $payload = [
        'deviceId' => 'pwa-1',
        'deviceTs' => now()->toISOString(),
        'ops' => [[
            'opId' => '1', 'entity' => 'Classroom', 'opType' => 'UPSERT',
            'payload' => ['id' => 'c1', 'name' => '5A', 'teacherId' => $classroom->teacher_id],
            'ts' => now()->toISOString(),
        ]],
    ];

    $this->postJson('/api/sync/batch', $payload, $headers)->assertOk();
    $r2 = $this->postJson('/api/sync/batch', $payload, $headers)->assertOk();
    expect($r2->json('applied'))->toBeArray();
});

it('conflicto de nota antigua no sobreescribe docente', function () {
    $headers = authHeaders();
    $teacher = Teacher::factory()->create();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id]);
    $student = Student::factory()->create(['classroom_id' => $classroom->id]);
    $assessment = Assessment::factory()->create(['classroom_id' => $classroom->id]);

    Grade::create([
        'id' => (string) \Illuminate\Support\Str::uuid(),
        'assessment_id' => $assessment->id,
        'student_id' => $student->id,
        'score' => 18,
        'updated_at' => now(),
        'updated_by_role' => 'TEACHER',
    ]);

    $payload = [
        'deviceId' => 'pwa-1',
        'deviceTs' => now()->toISOString(),
        'ops' => [[
            'opId' => '2', 'entity' => 'Grade', 'opType' => 'UPSERT',
            'payload' => [
                'id' => 'g1', 'assessmentId' => $assessment->id, 'studentId' => $student->id,
                'score' => 10, 'updated_at' => now()->subHour()->toISOString(), 'updated_by_role' => 'SYSTEM'
            ],
            'ts' => now()->toISOString(),
        ]],
    ];

    $res = $this->postJson('/api/sync/batch', $payload, $headers)->assertOk();
    expect(Grade::where('assessment_id', $assessment->id)->where('student_id', $student->id)->first()->score)->toBe(18.0);
    expect($res->json('conflicts'))->toBeArray();
});

