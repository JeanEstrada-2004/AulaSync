<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $table = 'tasks';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = [
        'id','classroom_id','title','due_date','created_at','updated_at'
    ];
    protected $casts = [
        'due_date' => 'immutable_datetime',
        'created_at' => 'immutable_datetime',
        'updated_at' => 'immutable_datetime',
    ];

    public function classroom() { return $this->belongsTo(Classroom::class); }
    public function submissions() { return $this->hasMany(Submission::class); }
}

