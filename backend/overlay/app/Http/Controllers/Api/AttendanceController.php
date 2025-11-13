<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    public function classroomAttendance(string $id, Request $request)
    {
        $exists = DB::table('classrooms')->where('id',$id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $from = $request->query('from');
        $to   = $request->query('to');
        if (!$from || !$to) {
            $period = date('Y-m');
            $from = $period.'-01';
            $to = date('Y-m-d', strtotime($from.' +1 month'));
        }
        $q = DB::table('attendances')->where('classroom_id',$id)->whereBetween('date', [$from,$to]);
        $limit = (int)($request->query('limit') ?? 0);
        $offset = (int)($request->query('offset') ?? 0);
        if ($offset) $q->offset($offset);
        if ($limit) $q->limit($limit);
        return response()->json($q->orderByDesc('date')->get());
    }
}

