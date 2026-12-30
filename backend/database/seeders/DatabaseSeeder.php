<?php
namespace Database\Seeders;
use App\Services\CatalogService;
use Illuminate\Database\Seeder;
class DatabaseSeeder extends Seeder {
    public function run(): void { app(CatalogService::class)->state(); }
}
