<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $table = 'users';
    // Alinear con la tabla users por defecto (id autoincremental)
    protected $keyType = 'int';
    public $incrementing = true;
    protected $fillable = ['name','email','password','role'];
    protected $hidden = ['password','remember_token'];
}
