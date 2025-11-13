<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class SubmissionController extends Controller
{
    public function taskSubmissions(string $id)
    {
        $exists = DB::table('tasks')->where('id',$id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $rows = DB::table('submissions')->where('task_id',$id)->get();
        return response()->json($rows);
    }
}

