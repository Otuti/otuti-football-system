<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('club_profiles', function (Blueprint $table) {
            $table->string('short_name', 100)->nullable()->after('club_name');
            $table->string('seo_title', 120)->nullable()->after('short_name');
            $table->string('seo_description', 320)->nullable()->after('seo_title');
            $table->string('seo_keywords', 320)->nullable()->after('seo_description');
        });
    }

    public function down(): void
    {
        Schema::table('club_profiles', function (Blueprint $table) {
            $table->dropColumn(['short_name', 'seo_title', 'seo_description', 'seo_keywords']);
        });
    }
};
