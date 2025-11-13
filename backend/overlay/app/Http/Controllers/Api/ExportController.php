<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class ExportController extends Controller
{
    public function classroomGradesCsv(string $id)
    {
        $exists = DB::table('classrooms')->where('id',$id)->exists();
        if (!$exists) return response('Not Found', 404);
        $filename = "grades_{$id}.csv";
        return response()->streamDownload(function () use ($id) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM
            fwrite($out, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, ['student_id','student_name','assessment_id','assessment_title','date','score']);
            $rows = DB::table('grades')
                ->join('students','grades.student_id','=','students.id')
                ->join('assessments','grades.assessment_id','=','assessments.id')
                ->where('assessments.classroom_id',$id)
                ->select('students.id as student_id','students.name as student_name','assessments.id as assessment_id','assessments.title as assessment_title','assessments.date','grades.score')
                ->orderBy('students.name')->get();
            foreach ($rows as $r) {
                fputcsv($out, [$r->student_id, $r->student_name, $r->assessment_id, $r->assessment_title, $r->date, $r->score]);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function classroomAttendanceCsv(string $id)
    {
        $exists = DB::table('classrooms')->where('id',$id)->exists();
        if (!$exists) return response('Not Found', 404);
        $filename = "attendance_{$id}.csv";
        return response()->streamDownload(function () use ($id) {
            $out = fopen('php://output', 'w');
            fwrite($out, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, ['student_id','student_name','date','status']);
            $rows = DB::table('attendances')
                ->join('students','attendances.student_id','=','students.id')
                ->where('attendances.classroom_id',$id)
                ->select('students.id as student_id','students.name as student_name','attendances.date','attendances.status')
                ->orderBy('attendances.date')->get();
            foreach ($rows as $r) {
                fputcsv($out, [$r->student_id, $r->student_name, $r->date, $r->status]);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}

