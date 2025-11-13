<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    // GET /api/reports/summary?classroom=CID&period=YYYY-MM
    public function summary(Request $request)
    {
        $classroomId = $request->query('classroom');
        $period = $request->query('period'); // YYYY-MM

        if (!$classroomId) {
            return response()->json(['message' => 'classroom required'], 400);
        }

        $q = DB::table('grades')
            ->join('assessments', 'grades.assessmentId', '=', 'assessments.id')
            ->where('assessments.classroomId', $classroomId);

        if ($period) {
            // filtra por mes de la evaluación (asumiendo assessments.date es date/timestamp)
            $q->whereRaw("to_char(assessments.date::timestamp, 'YYYY-MM') = ?", [$period]);
        }

        $row = $q->selectRaw('count(*) as total, avg(score) as avg_score')->first();

        return response()->json([
            'classroom'   => (int)$classroomId,
            'period'      => $period,
            'total_grades'=> (int)($row->total ?? 0),
            'avg_score'   => $row->avg_score ? round((float)$row->avg_score, 2) : null,
        ]);
    }
}

