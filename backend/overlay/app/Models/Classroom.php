<?php

namespace App\Models;

use App\Models\Concerns\UsesUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Classroom extends Model
{
    use HasFactory, UsesUuid;

    protected $table = 'classrooms';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = ['id', 'name', 'teacher_id'];

    public function teacher() { return $this->belongsTo(Teacher::class); }
    public function students() { return $this->hasMany(Student::class); }
    public function assessments() { return $this->hasMany(Assessment::class); }
    public function attendances() { return $this->hasMany(Attendance::class); }
    public function tasks() { return $this->hasMany(Task::class); }
}
