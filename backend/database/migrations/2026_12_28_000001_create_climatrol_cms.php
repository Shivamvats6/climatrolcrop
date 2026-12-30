<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('users', fn (Blueprint $t) => $t->boolean('is_owner')->default(false));
        Schema::create('cms_state', function (Blueprint $t) {
            $t->unsignedTinyInteger('id')->primary();
            $t->unsignedBigInteger('revision')->default(1);
            $t->json('data');
            $t->unsignedBigInteger('updated_at');
        });
        Schema::create('cms_members', function (Blueprint $t) {
            $t->string('email',254)->primary();
            $t->string('role',20);
            $t->unsignedBigInteger('created_at');
        });
        Schema::create('cms_leads', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name',100); $t->string('email',254);
            $t->string('company',150)->default(''); $t->string('product',120);
            $t->text('details'); $t->string('status',20)->default('New'); $t->text('notes');
            $t->unsignedBigInteger('created_at')->index(); $t->unsignedBigInteger('updated_at');
            $t->unsignedBigInteger('revision')->default(1); $t->string('submitter',128);
        });
        Schema::create('cms_applications', function (Blueprint $t) {
            $t->uuid('id')->primary(); $t->string('name',100); $t->string('email',254);
            $t->string('phone',50)->default(''); $t->string('role_id',160); $t->string('role_title',100);
            $t->string('experience',80)->default(''); $t->text('message');
            $t->string('resume_name',140)->default(''); $t->string('status',20)->default('New'); $t->text('notes');
            $t->unsignedBigInteger('created_at')->index(); $t->unsignedBigInteger('updated_at');
            $t->unsignedBigInteger('revision')->default(1); $t->string('submitter',128);
        });
        Schema::create('cms_media_uploads', function (Blueprint $t) {
            $t->string('id',42)->primary(); $t->string('name',180); $t->unsignedInteger('size');
            $t->string('type',40); $t->unsignedBigInteger('created_at');
        });
        Schema::create('cms_audit', function (Blueprint $t) {
            $t->uuid('id')->primary(); $t->string('actor',128); $t->string('role',20);
            $t->string('message',220); $t->unsignedBigInteger('created_at')->index();
        });
    }
    public function down(): void {
        foreach (['cms_audit','cms_media_uploads','cms_applications','cms_leads','cms_members','cms_state'] as $table) Schema::dropIfExists($table);
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('is_owner'));
    }
};
