<?php

namespace App\Models;

use App\Models\Concerns\UsesUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory, UsesUuid;

    protected $table = 'students';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = ['id', 'name', 'classroom_id'];

    public function classroom() { return $this->belongsTo(Classroom::class); }
    public function grades() { return $this->hasMany(Grade::class); }
    public function attendances() { return $this->hasMany(Attendance::class); }
    public function submissions() { return $this->hasMany(Submission::class); }
    public function notes() { return $this->hasMany(Note::class); }
}
