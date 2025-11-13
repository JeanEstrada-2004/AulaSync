<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class NoteController extends Controller
{
    public function studentNotes(string $id)
    {
        $exists = DB::table('students')->where('id',$id)->exists();
        if (!$exists) return response()->json(['message'=>'Not Found'], 404);
        $rows = DB::table('notes')->where('student_id',$id)->orderByDesc('created_at')->get();
        return response()->json($rows);
    }
}

