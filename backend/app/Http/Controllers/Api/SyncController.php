<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SyncController extends Controller
{
    public function batch(Request $request)
    {
        $payload = $request->json()->all();
        $ops = $payload['ops'] ?? [];

        DB::beginTransaction();
        try {
            foreach ($ops as $op) {
                $entity = $op['entity'] ?? '';
                $data   = $op['payload'] ?? [];
                // opcional: $opId = $op['opId'] ?? null; $opType = $op['opType'] ?? 'UPSERT';

                switch ($entity) {
                    case 'Classroom':
                        // columnas esperadas: id, name, teacherId
                        DB::table('classrooms')->updateOrInsert(
                            ['id' => $data['id'] ?? null],
                            ['name' => $data['name'] ?? null, 'teacherId' => $data['teacherId'] ?? null]
                        );
                        break;

                    case 'Student':
                        // columnas esperadas: id, name, classroomId
                        DB::table('students')->updateOrInsert(
                            ['id' => $data['id'] ?? null],
                            ['name' => $data['name'] ?? null, 'classroomId' => $data['classroomId'] ?? null]
                        );
                        break;

                    case 'Assessment':
                        // columnas esperadas: id, classroomId, title, date
                        DB::table('assessments')->updateOrInsert(
                            ['id' => $data['id'] ?? null],
                            [
                                'classroomId' => $data['classroomId'] ?? null,
                                'title'       => $data['title'] ?? null,
                                'date'        => $data['date'] ?? now()->toDateString(),
                            ]
                        );
                        break;

                    case 'Grade':
                        // columnas esperadas: id, assessmentId, studentId, score
                        DB::table('grades')->updateOrInsert(
                            ['id' => $data['id'] ?? null],
                            [
                                'assessmentId' => $data['assessmentId'] ?? null,
                                'studentId'    => $data['studentId'] ?? null,
                                'score'        => $data['score'] ?? null,
                            ]
                        );
                        break;

                    default:
                        // ignora entidades desconocidas en MVP
                        break;
                }
            }

            DB::commit();
            return response()->json(['ok' => true]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 500);
        }
    }
}

