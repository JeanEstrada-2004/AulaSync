<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class SyncController extends Controller
{
    public function batch(Request $request)
    {
        $root = $request->json()->all();
        $ops  = $root['ops'] ?? null;
        if (!is_array($ops)) {
            return response()->json([
                'processed' => 0,
                'inserted'  => 0,
                'updated'   => 0,
                'errors'    => ['ops' => 'missing or not array'],
            ], 422);
        }

        $processed = 0; $inserted = 0; $updated = 0; $errors = [];

        foreach ($ops as $idx => $op) {
            $processed++;
            try {
                $entity  = strtolower($op['entity'] ?? '');
                $payload = $op['payload'] ?? [];
                $data = [];
                foreach ($payload as $k => $v) { $data[Str::snake($k)] = $v; }

                switch ($entity) {
                    case 'grade': {
                        $id = $data['id'] ?? null;
                        $exists = $id ? DB::table('grades')->where('id', $id)->exists() : false;
                        $rules = $exists
                            ? ['score'=>'sometimes|numeric|min:0|max:20','assessment_id'=>'prohibited','student_id'=>'prohibited']
                            : ['id'=>'required|uuid','assessment_id'=>'required|uuid','student_id'=>'required|uuid','score'=>'required|numeric|min:0|max:20'];
                        $v = Validator::make($data, $rules);
                        if ($v->fails()) { $errors[]=['index'=>$idx,'entity'=>'grade','id'=>$id,'messages'=>$v->errors()->all()]; continue 2; }
                        DB::beginTransaction();
                        try {
                            if ($exists) {
                                $update = array_intersect_key($data, array_flip(['score','updated_at','updated_by_role']));
                                if (!empty($update)) { DB::table('grades')->where('id',$id)->update($update); $updated++; }
                            } else {
                                $ins = array_intersect_key($data, array_flip(['id','assessment_id','student_id','score','updated_at','updated_by_role']));
                                $ins += ['updated_at'=>$ins['updated_at'] ?? now()];
                                DB::table('grades')->insert($ins); $inserted++;
                            }
                            DB::commit();
                        } catch (\Throwable $e) { DB::rollBack(); $errors[]=['index'=>$idx,'entity'=>'grade','id'=>$id,'db_error'=>$e->getMessage()]; }
                        continue 2;
                    }
                    case 'attendance': {
                        $id = $data['id'] ?? null; $exists = $id ? DB::table('attendances')->where('id',$id)->exists():false;
                        $allowed = 'present,absent,late,justified';
                        $rules = $exists
                            ? ['status'=>'sometimes|in:'.$allowed,'classroom_id'=>'prohibited','student_id'=>'prohibited','date'=>'prohibited']
                            : ['id'=>'required|uuid','classroom_id'=>'required|uuid','student_id'=>'required|uuid','date'=>'required|date','status'=>'required|in:'.$allowed];
                        $v = Validator::make($data,$rules);
                        if ($v->fails()) { $errors[]=['index'=>$idx,'entity'=>'attendance','id'=>$id,'messages'=>$v->errors()->all()]; continue 2; }
                        DB::beginTransaction();
                        try {
                            $p = array_intersect_key($data, array_flip(['id','classroom_id','student_id','date','status','updated_at','updated_by_role']));
                            DB::table('attendances')->updateOrInsert(['id'=>$p['id']], $p); $exists? $updated++ : $inserted++;
                            DB::commit();
                        } catch (\Illuminate\Database\QueryException $qe) {
                            DB::rollBack();
                            if (str_contains($qe->getMessage(),'unique')||str_contains($qe->getMessage(),'duplicate')) {
                                $errors[]=['index'=>$idx,'entity'=>'attendance','id'=>$id,'messages'=>['duplicate classroom_id+student_id+date']];
                            } else { $errors[]=['index'=>$idx,'entity'=>'attendance','id'=>$id,'db_error'=>$qe->getMessage()]; }
                        }
                        continue 2;
                    }
                    case 'task': {
                        $id = $data['id'] ?? null; $exists = $id ? DB::table('tasks')->where('id',$id)->exists():false;
                        $rules = $exists ? ['classroom_id'=>'prohibited','title'=>'sometimes|string','due_date'=>'sometimes|date']
                            : ['id'=>'required|uuid','classroom_id'=>'required|uuid','title'=>'required|string','due_date'=>'sometimes|nullable|date'];
                        $v = Validator::make($data,$rules);
                        if ($v->fails()) { $errors[]=['index'=>$idx,'entity'=>'task','id'=>$id,'messages'=>$v->errors()->all()]; continue 2; }
                        $p = array_intersect_key($data, array_flip(['id','classroom_id','title','due_date','created_at','updated_at']));
                        $p += ['updated_at'=> now()]; if(!$exists){ $p += ['created_at'=> now()]; }
                        DB::beginTransaction(); try {
                            DB::table('tasks')->updateOrInsert(['id'=>$p['id']], $p); $exists? $updated++ : $inserted++; DB::commit();
                        } catch (\Throwable $e) { DB::rollBack(); $errors[]=['index'=>$idx,'entity'=>'task','id'=>$id,'db_error'=>$e->getMessage()]; }
                        continue 2;
                    }
                    case 'submission': {
                        $id = $data['id'] ?? null; $exists = $id ? DB::table('submissions')->where('id',$id)->exists():false;
                        $rules = $exists ? ['task_id'=>'prohibited','student_id'=>'prohibited','grade'=>'sometimes|numeric|min:0|max:20','updated_at'=>'sometimes|date']
                            : ['id'=>'required|uuid','task_id'=>'required|uuid','student_id'=>'required|uuid','grade'=>'sometimes|nullable|numeric|min:0|max:20'];
                        $v = Validator::make($data,$rules);
                        if ($v->fails()) { $errors[]=['index'=>$idx,'entity'=>'submission','id'=>$id,'messages'=>$v->errors()->all()]; continue 2; }
                        $p = array_intersect_key($data, array_flip(['id','task_id','student_id','grade','updated_at','updated_by_role']));
                        $p += ['updated_at'=> $p['updated_at'] ?? now()];
                        DB::beginTransaction(); try {
                            DB::table('submissions')->updateOrInsert(['id'=>$p['id']], $p); $exists? $updated++ : $inserted++; DB::commit();
                        } catch (\Illuminate\Database\QueryException $qe) {
                            DB::rollBack();
                            if (str_contains($qe->getMessage(),'unique')||str_contains($qe->getMessage(),'duplicate')) {
                                $errors[]=['index'=>$idx,'entity'=>'submission','id'=>$id,'messages'=>['duplicate task_id+student_id']];
                            } else { $errors[]=['index'=>$idx,'entity'=>'submission','id'=>$id,'db_error'=>$qe->getMessage()]; }
                        }
                        continue 2;
                    }
                    case 'note': {
                        $id = $data['id'] ?? null; $exists = $id ? DB::table('notes')->where('id',$id)->exists():false;
                        $rules = $exists ? ['student_id'=>'prohibited','classroom_id'=>'prohibited','text'=>'sometimes|string','updated_at'=>'sometimes|date']
                            : ['id'=>'required|uuid','student_id'=>'required|uuid','classroom_id'=>'required|uuid','text'=>'required|string','created_by_role'=>'required|string'];
                        $v = Validator::make($data,$rules);
                        if ($v->fails()) { $errors[]=['index'=>$idx,'entity'=>'note','id'=>$id,'messages'=>$v->errors()->all()]; continue 2; }
                        $p = array_intersect_key($data, array_flip(['id','student_id','classroom_id','text','created_by_role','created_at','updated_at']));
                        $p += ['updated_at'=> now()]; if(!$exists){ $p += ['created_at'=> now()]; }
                        DB::beginTransaction(); try {
                            DB::table('notes')->updateOrInsert(['id'=>$p['id']], $p); $exists? $updated++ : $inserted++; DB::commit();
                        } catch (\Throwable $e) { DB::rollBack(); $errors[]=['index'=>$idx,'entity'=>'note','id'=>$id,'db_error'=>$e->getMessage()]; }
                        continue 2;
                    }
                    case 'teacher': {
                        $data += ['created_at'=> now(), 'updated_at'=> now()];
                        if (isset($data['password']) && $data['password'] && !Str::startsWith((string)$data['password'], '$2y$')) {
                            $data['password'] = Hash::make($data['password']);
                        }
                        $columns=['id','name','email','password','created_at','updated_at']; $req=['id','name','email','password']; $table='teachers';
                        break;
                    }
                    case 'subject': {
                        $data += ['created_at'=> now(), 'updated_at'=> now()];
                        $columns=['id','classroom_id','name','created_at','updated_at']; $req=['id','classroom_id','name']; $table='subjects';
                        break;
                    }
                    case 'classroom': {
                        $data += ['created_at'=> now(), 'updated_at'=> now()];
                        $columns=['id','name','teacher_id','created_at','updated_at']; $req=['id','name','teacher_id']; $table='classrooms';
                        break;
                    }
                    case 'student': {
                        $data += ['created_at'=> now(), 'updated_at'=> now()];
                        $columns=['id','name','classroom_id','created_at','updated_at']; $req=['id','name','classroom_id']; $table='students';
                        break;
                    }
                    case 'assessment': {
                        $data += ['created_at'=> now(), 'updated_at'=> now()];
                        $columns=['id','classroom_id','subject_id','title','date','created_at','updated_at']; $req=['id','classroom_id','title','date']; $table='assessments';
                        break;
                    }
                    default:
                        $errors[]=['index'=>$idx,'entity'=>$entity,'error'=>'unknown entity'];
                        continue 2;
                }

                // genérica teacher/classroom/student/assessment
                $allowed = array_intersect_key($data, array_flip($columns));
                if (empty($allowed['id'])) { $errors[]=['index'=>$idx,'entity'=>$entity,'error'=>'missing id']; continue; }
                $id = $allowed['id'];
                $exists = DB::table($table)->where('id',$id)->exists();
                if (!$exists && !empty($req)) {
                    $missing=[]; foreach($req as $rk){ if(!array_key_exists($rk,$allowed) || $allowed[$rk]==='' || $allowed[$rk]===null){ $missing[]=$rk; } }
                    if ($missing) { $errors[]=['index'=>$idx,'entity'=>$entity,'id'=>$id,'error'=>'missing required fields on insert','fields'=>$missing]; continue; }
                }
                $vals=$allowed; unset($vals['id']);
                DB::beginTransaction(); try {
                    DB::table($table)->updateOrInsert(['id'=>$id], $vals); $exists? $updated++ : $inserted++; DB::commit();
                } catch (\Throwable $e) { DB::rollBack(); $errors[]=['index'=>$idx,'entity'=>$entity,'id'=>$id,'db_error'=>$e->getMessage()]; }

            } catch (\Throwable $e) {
                $errors[]=['index'=>$idx,'error'=>'unexpected','message'=>$e->getMessage()];
            }
        }

        return response()->json(['processed'=>$processed,'inserted'=>$inserted,'updated'=>$updated,'errors'=>$errors]);
    }
}
