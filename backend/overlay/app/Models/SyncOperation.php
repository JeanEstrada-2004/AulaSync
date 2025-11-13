<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SyncOperation extends Model
{
    use HasFactory;

    protected $table = 'sync_operations';
    protected $primaryKey = 'id';
    public $timestamps = false;
    protected $fillable = ['device_id', 'op_id', 'hash', 'applied_at'];
    protected $casts = [
        'applied_at' => 'datetime',
    ];
}

