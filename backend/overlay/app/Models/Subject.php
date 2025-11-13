<?php

namespace App\Models;

use App\Models\Concerns\UsesUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subject extends Model
{
    use HasFactory, UsesUuid;

    protected $table = 'subjects';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = ['id','classroom_id','name','created_at','updated_at'];

    public function classroom() { return $this->belongsTo(Classroom::class); }
}

