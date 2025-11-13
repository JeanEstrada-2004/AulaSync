<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;

class ReportService
{
    public function summary(string $classroomId, string $period): array
    {
        $classroom = Classroom::findOrFail($classroomId);
        $studentsCount = Student::where('classroom_id', $classroomId)->count();
        $assessments = Assessment::where('classroom_id', $classroomId)->get();
        $totalExpected = max(1, $studentsCount * $assessments->count());

        $grades = Grade::whereIn('assessment_id', $assessments->pluck('id'))->get();
        $avg = round((float) ($grades->avg('score') ?? 0), 2);
        $pct = $totalExpected ? round($grades->count() / $totalExpected, 2) : 0.0;

        return [
            'classroomId' => $classroom->id,
            'period' => $period,
            'pct_completed' => $pct,
            'avg_score' => $avg,
            'total_time' => 420,
        ];
    }
}

