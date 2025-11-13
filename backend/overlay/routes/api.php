<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SyncController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\DebugController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\SubmissionController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Middleware\SyncTokenMiddleware;

Route::get('/health', fn() => response()->json(['ok' => true]))->name('health');

Route::post('/auth/login', [AuthController::class, 'login'])->name('auth.login');
Route::post('/auth/register', [AuthController::class, 'register'])->name('auth.register');
Route::post('/sync/batch', [SyncController::class, 'batch'])
    ->middleware([SyncTokenMiddleware::class, 'throttle:30,1'])
    ->name('sync.batch');

// Reportes
Route::get('/reports/summary', [ReportController::class, 'summary'])->name('reports.summary');
Route::get('/reports/grade-distribution', [ReportController::class, 'gradeDistribution'])->name('reports.grade_distribution');
Route::get('/reports/student/{student}/progress', [ReportController::class, 'studentProgress'])->name('reports.student_progress');
Route::get('/reports/attendance/summary', [ReportController::class, 'attendanceSummary'])->name('reports.attendance_summary');

// Lectura mínima
Route::get('/classrooms', [DebugController::class, 'classrooms'])->name('classrooms.index');
Route::get('/classrooms/{id}/students', [DebugController::class, 'classroomStudents'])->name('classrooms.students');
Route::get('/classrooms/{id}/assessments', [DebugController::class, 'classroomAssessments'])->name('classrooms.assessments');
Route::get('/classrooms/{id}/subjects', [DebugController::class, 'classroomSubjects'])->name('classrooms.subjects');
Route::get('/assessments/{id}/grades', [DebugController::class, 'assessmentGrades'])->name('assessments.grades');
Route::get('/classrooms/{id}/attendance', [AttendanceController::class, 'classroomAttendance'])->name('classrooms.attendance');
Route::get('/classrooms/{id}/tasks', [TaskController::class, 'classroomTasks'])->name('classrooms.tasks');
Route::get('/tasks/{id}/submissions', [SubmissionController::class, 'taskSubmissions'])->name('tasks.submissions');
Route::get('/students/{id}/notes', [NoteController::class, 'studentNotes'])->name('students.notes');

// Export CSV
Route::get('/export/classroom/{id}/grades.csv', [ExportController::class, 'classroomGradesCsv'])->name('export.classroom.grades');
Route::get('/export/classroom/{id}/attendance.csv', [ExportController::class, 'classroomAttendanceCsv'])->name('export.classroom.attendance');

// Debug
Route::get('/debug/snapshot', [DebugController::class, 'snapshot']);
Route::get('/debug/schema',   [DebugController::class, 'schema']);
Route::post('/debug/echo', [DebugController::class, 'echo']);
