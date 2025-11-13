<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('submissions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('task_id');
            $table->uuid('student_id');
            $table->double('grade')->nullable();
            $table->timestampTz('updated_at')->nullable();
            $table->string('updated_by_role')->nullable();

            $table->unique(['task_id', 'student_id']);
            $table->index('task_id');
            $table->index('student_id');
            $table->foreign('task_id')->references('id')->on('tasks');
            $table->foreign('student_id')->references('id')->on('students');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submissions');
    }
};

