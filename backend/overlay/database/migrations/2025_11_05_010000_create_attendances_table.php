<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('classroom_id');
            $table->uuid('student_id');
            $table->date('date');
            $table->string('status'); // present|absent|late|justified
            $table->timestampTz('updated_at')->nullable();
            $table->string('updated_by_role')->nullable();

            $table->index('classroom_id', 'idx_att_classroom_id');
            $table->index('student_id', 'idx_att_student_id');
            $table->index('date', 'idx_att_date');
            $table->unique(['classroom_id', 'student_id', 'date']);

            $table->foreign('classroom_id')->references('id')->on('classrooms');
            $table->foreign('student_id')->references('id')->on('students');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};

