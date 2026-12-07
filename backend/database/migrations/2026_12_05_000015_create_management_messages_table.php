<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('management_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('username', 100);
            $table->string('full_name', 150);
            $table->string('role', 60);
            $table->string('channel', 40)->default('general');
            $table->text('message');
            $table->string('priority', 20)->default('normal');
            $table->boolean('pinned')->default(false);
            $table->unsignedBigInteger('reply_to_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('management_messages');
    }
};
