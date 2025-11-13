<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function classroomTasks(string $id, Request $request)
    {
        $exists = DB::table('classrooms')->where('id',$id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $q = DB::table('tasks')->where('classroom_id',$id)->orderByDesc('due_date');
        $limit = (int)($request->query('limit') ?? 0);
        $offset = (int)($request->query('offset') ?? 0);
        if ($offset) $q->offset($offset);
        if ($limit) $q->limit($limit);
        return response()->json($q->get());
    }
}

