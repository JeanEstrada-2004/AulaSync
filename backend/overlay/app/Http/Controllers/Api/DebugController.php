<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DebugController extends Controller
{
    public function snapshot()
    {
        $counts = [
            'teachers' => (int) DB::table('teachers')->count(),
            'classrooms' => (int) DB::table('classrooms')->count(),
            'students' => (int) DB::table('students')->count(),
            'assessments' => (int) DB::table('assessments')->count(),
            'grades' => (int) DB::table('grades')->count(),
        ];
        $latestGrades = DB::table('grades')
            ->orderByDesc('updated_at')
            ->limit(10)->get();
        return response()->json(['counts' => $counts, 'latest_grades' => $latestGrades]);
    }

    public function schema()
    {
        $tables = ['teachers','classrooms','students','assessments','grades','attendances','tasks','submissions','notes'];
        $schema = [];
        foreach ($tables as $t) {
            $rows = DB::select("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name=? ORDER BY ordinal_position", [$t]);
            $schema[$t] = $rows;
        }
        return response()->json($schema);
    }

    public function echo(Request $request)
    {
        return response()->json(['received' => $request->json()->all()]);
    }

    // Lecturas mínimas
    public function classrooms(Request $request)
    {
        $teacher = $request->query('teacher');
        $q = DB::table('classrooms');
        if ($teacher) { $q->where('teacher_id', $teacher); }
        return response()->json($q->get());
    }

    public function classroomStudents(string $id)
    {
        $exists = DB::table('classrooms')->where('id', $id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $rows = DB::table('students')->where('classroom_id', $id)->get();
        return response()->json($rows);
    }

    public function classroomAssessments(string $id)
    {
        $exists = DB::table('classrooms')->where('id', $id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $q = DB::table('assessments')->where('classroom_id', $id);
        $subject = request()->query('subject');
        if ($subject) { $q->where('subject_id', $subject); }
        $rows = $q->orderByDesc('date')->get();
        return response()->json($rows);
    }

    public function assessmentGrades(string $id)
    {
        $exists = DB::table('assessments')->where('id', $id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $rows = DB::table('grades')->select('student_id','score','updated_at','updated_by_role')->where('assessment_id', $id)->get();
        return response()->json($rows);
    }

    public function classroomSubjects(string $id)
    {
        $exists = DB::table('classrooms')->where('id',$id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $rows = DB::table('subjects')->where('classroom_id',$id)->orderBy('name')->get();
        return response()->json($rows);
    }
}
