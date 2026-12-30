<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('cms_leads', function (Blueprint $t) {
            $t->string('phone', 30)->default('');
            $t->string('city', 100)->default('');
        });
    }
    public function down(): void {
        Schema::table('cms_leads', fn (Blueprint $t) => $t->dropColumn(['phone', 'city']));
    }
};
