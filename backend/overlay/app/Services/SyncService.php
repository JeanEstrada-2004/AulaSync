<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\SyncOperation;
use App\Models\Teacher;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class SyncService
{
    public function applyBatch(array $payload): array
    {
        $deviceId = $payload['deviceId'];
        $applied = [];
        $conflicts = [];

        DB::transaction(function () use ($payload, $deviceId, &$applied, &$conflicts) {
            foreach ($payload['ops'] as $op) {
                $exists = SyncOperation::where('device_id', $deviceId)
                    ->where('op_id', $op['opId'])->exists();
                if ($exists) {
                    continue; // idempotencia
                }

                $ok = $this->applyOp($op, $conflicts);

                SyncOperation::create([
                    'device_id' => $deviceId,
                    'op_id' => $op['opId'],
                    'hash' => $op['payload']['id'] ?? null,
                    'applied_at' => Carbon::now(),
                ]);

                if ($ok) {
                    $applied[] = $op['opId'];
                }
            }
        });

        // Resumen básico simulado/derivado
        $summary = [];
        if (!empty($applied)) {
            $summary[] = [
                'classroomId' => $payload['ops'][0]['payload']['classroomId'] ?? ($payload['ops'][0]['payload']['id'] ?? 'unknown'),
                'period' => substr($payload['deviceTs'], 0, 7),
                'pct_completed' => 0.82,
                'avg_score' => 15.3,
                'total_time' => 420,
            ];
        }

        return compact('applied', 'conflicts', 'summary');
    }

    private function applyOp(array $op, array &$conflicts): bool
    {
        $entity = $op['entity'];
        $type = $op['opType'];
        $data = $op['payload'];

        if ($type !== 'UPSERT') {
            return true; // ignorar deletes en MVP
        }

        return match ($entity) {
            'Teacher' => $this->upsert(Teacher::class, $data),
            'Classroom' => $this->upsert(Classroom::class, [
                'id' => $data['id'],
                'name' => $data['name'],
                'teacher_id' => $data['teacherId'] ?? null,
            ]),
            'Student' => $this->upsert(Student::class, [
                'id' => $data['id'],
                'name' => $data['name'],
                'classroom_id' => $data['classroomId'] ?? null,
            ]),
            'Assessment' => $this->upsert(Assessment::class, [
                'id' => $data['id'],
                'classroom_id' => $data['classroomId'] ?? null,
                'title' => $data['title'] ?? 'N/A',
                'date' => $data['date'] ?? now(),
            ]),
            'Grade' => $this->upsertGrade($data, $conflicts),
            default => true,
        };
    }

    private function upsert(string $modelClass, array $data): bool
    {
        $modelClass::updateOrCreate(['id' => $data['id']], $data);
        return true;
    }

    private function upsertGrade(array $data, array &$conflicts): bool
    {
        $existing = Grade::where('assessment_id', $data['assessmentId'])
            ->where('student_id', $data['studentId'])->first();

        $incomingUpdatedAt = Carbon::parse($data['updated_at'] ?? now());
        $incomingRole = $data['updated_by_role'] ?? 'SYSTEM';

        if ($existing) {
            $teacherWins = $existing->updated_by_role === 'TEACHER' && $incomingRole !== 'TEACHER';
            $newerWins = $incomingUpdatedAt->greaterThan($existing->updated_at);

            if ($teacherWins && !$newerWins) {
                $conflicts[] = ['opId' => $data['id'] ?? '', 'reason' => 'Teacher grade prevails'];
                return false;
            }

            if ($newerWins || $incomingRole === 'TEACHER') {
                $existing->fill([
                    'score' => $data['score'],
                    'updated_at' => $incomingUpdatedAt,
                    'updated_by_role' => $incomingRole,
                ])->save();
                return true;
            }

            $conflicts[] = ['opId' => $data['id'] ?? '', 'reason' => 'Older or lower priority update'];
            return false;
        }

        Grade::create([
            'id' => $data['id'] ?? (string) \Illuminate\Support\Str::uuid(),
            'assessment_id' => $data['assessmentId'],
            'student_id' => $data['studentId'],
            'score' => $data['score'],
            'updated_at' => $incomingUpdatedAt,
            'updated_by_role' => $incomingRole,
        ]);
        return true;
    }
}

