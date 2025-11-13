<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;

class ReportController extends Controller
{
    public function summary(Request $request)
    {
        $classroom = $request->query('classroom');
        $subject   = $request->query('subject');
        $period    = $request->query('period'); // formato 'YYYY-MM' opcional

        if (!$classroom) {
            return response()->json(['error' => 'classroom requerido'], 422);
        }

        // validar existencia del aula
        $exists = DB::table('classrooms')->where('id', $classroom)->exists();
        if (!$exists) {
            return response()->json(['error' => 'classroom not found'], 404);
        }

        // validar periodo si viene
        if ($period && !preg_match('/^\d{4}-\d{2}$/', $period)) {
            return response()->json(['error' => 'period debe ser YYYY-MM'], 400);
        }

        $q = DB::table('grades')
            ->join('assessments', 'grades.assessment_id', '=', 'assessments.id')
            ->where('assessments.classroom_id', $classroom);
        if ($subject) { $q->where('assessments.subject_id', $subject); }

        if ($period) {
            // Rango [inicio, fin) del mes
            $start = $period . '-01';
            $end   = date('Y-m-d', strtotime($start . ' +1 month'));
            $q->whereBetween('assessments.date', [$start, $end]);
        }

        $row = $q->selectRaw('COUNT(*) AS total, AVG(score) AS avg_score')->first();

        return response()->json([
            'classroom' => $classroom,
            'subject'   => $subject ?? null,
            'period'    => $period ?? '',
            'total'     => (int)($row->total ?? 0),
            'avgScore'  => isset($row->avg_score) ? (float)$row->avg_score : null,
        ]);
    }

    public function gradeDistribution(Request $request)
    {
        $assessment = $request->query('assessment');
        if (!$assessment) return response()->json(['error'=>'assessment requerido'], 422);
        $rows = DB::table('grades')->where('assessment_id', $assessment)->pluck('score');
        $buckets = [
            '0-10'=>0,'11-12'=>0,'13-14'=>0,'15-16'=>0,'17-18'=>0,'19-20'=>0
        ];
        foreach ($rows as $s) {
            $s = (float)$s;
            if ($s <= 10) $buckets['0-10']++; else
            if ($s <= 12) $buckets['11-12']++; else
            if ($s <= 14) $buckets['13-14']++; else
            if ($s <= 16) $buckets['15-16']++; else
            if ($s <= 18) $buckets['17-18']++; else $buckets['19-20']++;
        }
        return response()->json(['buckets'=>$buckets]);
    }

    public function studentProgress(string $studentId, Request $request)
    {
        $classroom = $request->query('classroom');
        $q = DB::table('grades')
            ->join('assessments','grades.assessment_id','=','assessments.id')
            ->select('assessments.date','grades.score','grades.assessment_id')
            ->where('grades.student_id',$studentId);
        if ($classroom) $q->where('assessments.classroom_id',$classroom);
        $rows = $q->orderBy('assessments.date')->get();
        return response()->json(['series'=>$rows]);
    }

    public function attendanceSummary(Request $request)
    {
        $classroom = $request->query('classroom');
        $period = $request->query('period');
        if (!$classroom || !$period) return response()->json(['error'=>'classroom y period requeridos'], 422);
        $start = $period.'-01';
        $end = date('Y-m-d', strtotime($start.' +1 month'));
        $rows = DB::table('attendances')
            ->select('status', DB::raw('count(*) as c'))
            ->where('classroom_id',$classroom)
            ->whereBetween('date', [$start,$end])
            ->groupBy('status')->get();
        $total = array_sum(array_map(fn($r)=>$r->c, $rows->all()));
        $by = [];
        foreach ($rows as $r) { $by[$r->status] = (int)$r->c; }
        return response()->json(['total'=>$total,'by_status'=>$by]);
    }
}
