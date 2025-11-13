<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sync_operations', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('device_id');
            $table->string('op_id');
            $table->string('hash')->nullable();
            $table->timestampTz('applied_at');
            $table->unique(['device_id', 'op_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_operations');
    }
};

