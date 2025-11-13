<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    public $timestamps = false;
    protected $table = 'attendances';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = [
        'id','classroom_id','student_id','date','status','updated_at','updated_by_role'
    ];
    protected $casts = [
        'date' => 'date:immutable',
        'updated_at' => 'immutable_datetime',
    ];

    public function classroom() { return $this->belongsTo(Classroom::class); }
    public function student() { return $this->belongsTo(Student::class); }
}

