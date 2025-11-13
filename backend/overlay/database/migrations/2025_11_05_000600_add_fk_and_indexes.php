<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('classrooms', function (Blueprint $table) {
            $table->index('teacher_id', 'idx_classrooms_teacher_id');
            $table->foreign('teacher_id', 'fk_classrooms_teacher')
                ->references('id')->on('teachers');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->index('classroom_id', 'idx_students_classroom_id');
            $table->foreign('classroom_id', 'fk_students_classroom')
                ->references('id')->on('classrooms');
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->index('classroom_id', 'idx_assessments_classroom_id');
            $table->foreign('classroom_id', 'fk_assessments_classroom')
                ->references('id')->on('classrooms');
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->index('assessment_id', 'idx_grades_assessment_id');
            $table->index('student_id', 'idx_grades_student_id');
            $table->foreign('assessment_id', 'fk_grades_assessment')
                ->references('id')->on('assessments');
            $table->foreign('student_id', 'fk_grades_student')
                ->references('id')->on('students');
            $table->unique(['assessment_id', 'student_id'], 'uq_grades_assessment_student');
        });
    }

    public function down(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->dropUnique('uq_grades_assessment_student');
            $table->dropForeign('fk_grades_assessment');
            $table->dropForeign('fk_grades_student');
            $table->dropIndex('idx_grades_assessment_id');
            $table->dropIndex('idx_grades_student_id');
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->dropForeign('fk_assessments_classroom');
            $table->dropIndex('idx_assessments_classroom_id');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropForeign('fk_students_classroom');
            $table->dropIndex('idx_students_classroom_id');
        });

        Schema::table('classrooms', function (Blueprint $table) {
            $table->dropForeign('fk_classrooms_teacher');
            $table->dropIndex('idx_classrooms_teacher_id');
        });
    }
};
