<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\ArticleReviewComment;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ArticleReviewCommentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    public function test_review_comment_workflow_and_public_strip(): void
    {
        $role = Role::where('name', 'super_admin')->firstOrFail();
        $reviewer = User::create([
            'name' => 'Mas Adam',
            'email' => 'adam@kencana.test',
            'password' => bcrypt('password123'),
        ]);
        $reviewer->roles()->attach($role->id);
        Sanctum::actingAs($reviewer);

        $article = Article::create([
            'slug' => 'panduan-baja-ringan-test',
            'title' => 'Panduan Baja Ringan',
            'content' => '<p>Ini <mark class="wp-review-highlight" data-review-comment-id="rc_123">kalimat yang dikoreksi</mark> oleh reviewer.</p>',
            'content_en' => '<p>This is <mark data-review-comment-id="rc_999">reviewed text</mark>.</p>',
            'status' => 'published',
        ]);

        // 1. Create root comment
        $resCreate = $this->postJson("/api/v1/articles/{$article->id}/review-comments", [
            'body' => 'Tolong perjelas ukuran ketebalan BMT di kalimat ini.',
            'locale' => 'id',
            'quote_text' => 'kalimat yang dikoreksi',
            'marker_id' => 'rc_123',
        ])->assertStatus(201)
          ->assertJsonPath('data.marker_id', 'rc_123')
          ->assertJsonPath('data.status', 'open');

        $threadId = $resCreate->json('data.id');

        // 2. Reply to thread
        $this->postJson("/api/v1/articles/{$article->id}/review-comments", [
            'parent_id' => $threadId,
            'body' => 'Siap, sudah saya perjelas menjadi 0.75 mm BMT.',
        ])->assertStatus(201)
          ->assertJsonCount(1, 'data.replies');

        // 3. List threads
        $this->getJson("/api/v1/articles/{$article->id}/review-comments")
            ->assertStatus(200)
            ->assertJsonPath('data.open_count', 1)
            ->assertJsonPath('data.resolved_count', 0);

        // 4. Resolve thread
        $this->putJson("/api/v1/articles/{$article->id}/review-comments/{$threadId}", [
            'status' => 'resolved',
        ])->assertStatus(200)
          ->assertJsonPath('data.status', 'resolved');

        // 5. Public endpoint strips internal review <mark> tags and never leaks review comments
        $pub = $this->getJson("/api/v1/public/articles/{$article->slug}")
            ->assertStatus(200);
        $this->assertEquals('<p>Ini kalimat yang dikoreksi oleh reviewer.</p>', $pub->json('data.content'));
        $this->assertEquals('<p>This is reviewed text.</p>', $pub->json('data.content_en'));
        $this->assertArrayNotHasKey('review_comments', $pub->json('data'));

        // 6. Delete thread
        $this->deleteJson("/api/v1/articles/{$article->id}/review-comments/{$threadId}")
            ->assertStatus(200)
            ->assertJsonPath('data.marker_id', 'rc_123');
        $this->assertEquals(0, ArticleReviewComment::count());
    }
}
