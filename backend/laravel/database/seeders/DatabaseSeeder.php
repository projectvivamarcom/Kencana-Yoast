<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            ArticleSeeder::class,
            MediaSeeder::class,
            WordPressUserSeeder::class,
            WordpressCareersSeeder::class,
            BranchSeeder::class,
            ProductSeeder::class,
            SocmedSeeder::class,
            BudgetMarketingSeeder::class,
        ]);
    }
}
