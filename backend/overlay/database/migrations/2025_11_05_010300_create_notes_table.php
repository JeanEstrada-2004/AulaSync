<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('student_id');
            $table->uuid('classroom_id');
            $table->text('text');
            $table->string('created_by_role');
            $table->timestamps();

            $table->index('student_id');
            $table->index('classroom_id');
            $table->foreign('student_id')->references('id')->on('students');
            $table->foreign('classroom_id')->references('id')->on('classrooms');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};

