<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    public $timestamps = false;
    protected $table = 'submissions';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = [
        'id','task_id','student_id','grade','updated_at','updated_by_role'
    ];
    protected $casts = [
        'grade' => 'float',
        'updated_at' => 'immutable_datetime',
    ];

    public function task() { return $this->belongsTo(Task::class); }
    public function student() { return $this->belongsTo(Student::class); }
}

