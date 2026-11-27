<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\ArticleSurveyResponse;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ArticleSurveyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    public function test_public_can_submit_article_survey_and_admin_can_view_stats(): void
    {
        $article = Article::create([
            'slug' => 'tips-memilih-baja-ringan',
            'title' => 'Tips Memilih Baja Ringan',
            'content' => '<p>Konten uji coba artikel konstruksi.</p>',
            'status' => 'published',
        ]);

        $draftArticle = Article::create([
            'slug' => 'artikel-draft-uji',
            'title' => 'Artikel Draft Uji',
            'content' => '<p>Draft.</p>',
            'status' => 'draft',
        ]);

        // Reject invalid option or missing Q1/Q2
        $this->postJson("/api/v1/public/articles/{$article->slug}/survey", [
            'reading_purpose' => 'Menambah wawasan dan pengetahuan',
            'article_relevance' => 'Sangat relevan',
            'selected_option' => 'Pilihan tidak valid',
        ])->assertStatus(422);

        $this->postJson("/api/v1/public/articles/{$article->slug}/survey", [
            'selected_option' => 'Tips konstruksi dan renovasi',
        ])->assertStatus(422);

        // Reject draft article
        $this->postJson("/api/v1/public/articles/{$draftArticle->slug}/survey", [
            'reading_purpose' => 'Menambah wawasan dan pengetahuan',
            'article_relevance' => 'Sangat relevan',
            'selected_option' => 'Tips konstruksi dan renovasi',
        ])->assertStatus(422);

        // Submit valid 4-question survey response
        $res1 = $this->postJson("/api/v1/public/articles/{$article->slug}/survey", [
            'reading_purpose' => 'Menambah wawasan dan pengetahuan',
            'article_relevance' => 'Sangat relevan',
            'selected_option' => 'Informasi teknis dan spesifikasi material',
            'suggestion' => 'Mohon tambah contoh perhitungan rangka atap.',
            'device_id' => 'kcn_test_device_123456',
        ]);
        $res1->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.article_id', $article->id)
            ->assertJsonPath('data.reading_purpose', 'Menambah wawasan dan pengetahuan')
            ->assertJsonPath('data.article_relevance', 'Sangat relevan')
            ->assertJsonPath('data.selected_option', 'Informasi teknis dan spesifikasi material')
            ->assertJsonPath('data.suggestion', 'Mohon tambah contoh perhitungan rangka atap.');

        // Rapid duplicate within 10s returns 200 without duplicating row
        $this->postJson("/api/v1/public/articles/{$article->slug}/survey", [
            'reading_purpose' => 'Menambah wawasan dan pengetahuan',
            'article_relevance' => 'Sangat relevan',
            'selected_option' => 'Informasi teknis dan spesifikasi material',
            'device_id' => 'kcn_test_device_123456',
        ])->assertStatus(200);

        // Second distinct response (optional suggestion omitted)
        $this->postJson("/api/v1/public/articles/{$article->slug}/survey", [
            'reading_purpose' => 'Mencari solusi untuk kebutuhan konstruksi',
            'article_relevance' => 'Cukup relevan',
            'selected_option' => 'Tips konstruksi dan renovasi',
            'device_id' => 'kcn_test_device_abcdef',
        ])->assertStatus(201);

        $this->assertEquals(2, ArticleSurveyResponse::count());

        // Featured slug without DB row also saves safely
        $this->postJson('/api/v1/public/articles/kencana-peduli-ypac-surabaya/survey', [
            'reading_purpose' => 'Mencari informasi produk KENCANA',
            'article_relevance' => 'Sangat relevan',
            'selected_option' => 'Studi kasus dan proyek konstruksi',
            'article_title' => 'Kencana Peduli YPAC Surabaya',
            'device_id' => 'kcn_test_device_feat01',
        ])->assertStatus(201)
            ->assertJsonPath('data.article_id', null)
            ->assertJsonPath('data.article_slug', 'kencana-peduli-ypac-surabaya');

        // Unauthorized role cannot view admin stats (admin role has no articles.view permission)
        $admin = User::where('email', 'admin@example.com')->firstOrFail();
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/articles-survey-stats')->assertStatus(403);

        // Content writer can view stats & article survey count
        $writer = User::where('email', 'writer@example.com')->firstOrFail();
        Sanctum::actingAs($writer);

        $articlesList = $this->getJson('/api/v1/articles');
        $articlesList->assertStatus(200);
        $matched = collect($articlesList->json('data'))->firstWhere('id', $article->id);
        $this->assertEquals(2, $matched['survey_responses_count']);

        $stats = $this->getJson('/api/v1/articles-survey-stats');
        $stats->assertStatus(200)
            ->assertJsonPath('data.question', ArticleSurveyResponse::QUESTION)
            ->assertJsonPath('data.total_responses', 3)
            ->assertJsonCount(5, 'data.purpose_breakdown')
            ->assertJsonCount(4, 'data.relevance_breakdown')
            ->assertJsonCount(6, 'data.breakdown')
            ->assertJsonMissing(['ip_hash'])
            ->assertJsonMissing(['device_id']);

        $single = $this->getJson("/api/v1/articles/{$article->id}/surveys");
        $single->assertStatus(200)
            ->assertJsonPath('data.total_responses', 2)
            ->assertJsonCount(5, 'data.purpose_breakdown')
            ->assertJsonCount(4, 'data.relevance_breakdown')
            ->assertJsonCount(6, 'data.breakdown');
    }
}
