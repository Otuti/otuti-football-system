<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('players', function (Blueprint $table) {
            $table->string('role_title', 150)->nullable()->after('position');
            $table->string('birthplace', 150)->nullable()->after('dob');
            $table->string('nationality', 100)->nullable()->after('birthplace');
            $table->string('height', 40)->nullable()->after('nationality');
            $table->string('preferred_foot', 40)->nullable()->after('height');
            $table->string('previous_clubs', 255)->nullable()->after('joined');
            $table->integer('appearances')->nullable()->after('previous_clubs');
            $table->integer('goals')->nullable()->after('appearances');
            $table->integer('assists')->nullable()->after('goals');
            $table->integer('clean_sheets')->nullable()->after('assists');
            $table->integer('minutes_played')->nullable()->after('clean_sheets');
            $table->string('quote', 320)->nullable()->after('minutes_played');
            $table->text('bio')->nullable()->after('quote');
        });
    }

    public function down(): void
    {
        Schema::table('players', function (Blueprint $table) {
            $table->dropColumn([
                'role_title', 'birthplace', 'nationality', 'height', 'preferred_foot',
                'previous_clubs', 'appearances', 'goals', 'assists', 'clean_sheets',
                'minutes_played', 'quote', 'bio',
            ]);
        });
    }
};
