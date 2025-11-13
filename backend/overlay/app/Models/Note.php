<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    protected $table = 'notes';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = [
        'id','student_id','classroom_id','text','created_by_role','created_at','updated_at'
    ];
    protected $casts = [
        'created_at' => 'immutable_datetime',
        'updated_at' => 'immutable_datetime',
    ];

    public function student() { return $this->belongsTo(Student::class); }
    public function classroom() { return $this->belongsTo(Classroom::class); }
}

