<?php

namespace App\Models;

use App\Models\Concerns\UsesUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    use HasFactory, UsesUuid;

    protected $table = 'assessments';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = ['id', 'classroom_id', 'subject_id', 'title', 'date'];
    protected $casts = [
        'date' => 'datetime',
    ];

    public function classroom() { return $this->belongsTo(Classroom::class); }
    public function subject() { return $this->belongsTo(Subject::class); }
    public function grades() { return $this->hasMany(Grade::class); }
}
