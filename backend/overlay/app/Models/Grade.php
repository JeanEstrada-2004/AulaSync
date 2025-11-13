<?php

namespace App\Models;

use App\Models\Concerns\UsesUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Grade extends Model
{
    use HasFactory, UsesUuid;

    protected $table = 'grades';
    protected $keyType = 'string';
    public $incrementing = false;
    public $timestamps = true; // will use updated_at
    const CREATED_AT = null; // we only care about updated_at in spec
    protected $fillable = ['id', 'assessment_id', 'student_id', 'score', 'updated_at', 'updated_by_role'];
    protected $casts = [
        'score' => 'float',
        'updated_at' => 'datetime',
    ];

    public function assessment() { return $this->belongsTo(Assessment::class); }
    public function student() { return $this->belongsTo(Student::class); }
}
