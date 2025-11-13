<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('classroom_id');
            $table->string('name');
            $table->timestampsTz();
            $table->index('classroom_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};

