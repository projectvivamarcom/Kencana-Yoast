<?php

namespace Tests\Feature;

use App\Mail\SubscriberBroadcastMail;
use App\Models\Role;
use App\Models\Subscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SubscriberCampaignDesignTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $role = Role::firstOrCreate(
            ['name' => 'admin'],
            ['label' => 'Admin', 'description' => 'Administrator']
        );

        $user = User::create([
            'name' => 'Newsletter Admin',
            'username' => 'newsletter.admin',
            'email' => 'newsletter.admin@example.com',
            'password' => Hash::make('password123'),
        ]);
        $user->roles()->sync([$role->id]);

        Sanctum::actingAs($user);

        return $user;
    }

    public function test_visual_campaign_stores_and_renders_grabmart_style_fields(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        Subscriber::create([
            'email' => 'pembeli@example.com',
            'status' => 'subscribed',
        ]);

        $response = $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Promo Spesial Baja Ringan',
            'category' => 'promo',
            'design_mode' => 'visual',
            'header_color' => '#00b14f',
            'preview_text' => 'Diskon hingga 20%',
            'hero_image' => '/images/logo-kencana-white.png',
            'body' => '<p>Halo {email}, silakan cek penawaran terbaru kami.</p>',
            'cta_text' => 'PESAN SEKARANG',
            'cta_url' => 'https://kencanaindonesia.co.id/promo',
            'promo_section_title' => 'Pilihan Terbaik untuk Proyek Anda',
            'promo_cards' => [
                [
                    'image' => '/images/logo-kencana-white.png',
                    'title' => 'Rangka Truss SNI',
                    'url' => 'https://kencanaindonesia.co.id/produk',
                ],
                [
                    'image' => 'https://kencanaindonesia.co.id/banner-2.jpg',
                    'title' => 'Atap Metal',
                    'url' => 'https://kencanaindonesia.co.id/produk/atap',
                ],
            ],
            'send_immediately' => true,
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('data.design_mode', 'visual');
        $response->assertJsonPath('data.header_color', '#00B14F');
        $response->assertJsonPath('data.promo_section_title', 'Pilihan Terbaik untuk Proyek Anda');

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return $mail->recipientEmail === 'pembeli@example.com'
                && str_contains($rendered, '#00B14F')
                && str_contains($rendered, 'Pilihan Terbaik untuk Proyek Anda')
                && str_contains($rendered, 'Rangka Truss SNI')
                && str_contains($rendered, 'PESAN SEKARANG');
        });
    }

    public function test_custom_html_campaign_substitutes_tokens_and_injects_unsubscribe_fallback(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        Subscriber::create([
            'email' => 'custom@example.com',
            'status' => 'subscribed',
        ]);

        $response = $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Desain Figma Custom HTML',
            'design_mode' => 'custom_html',
            'custom_html' => '<!DOCTYPE html><html><body><h1>Halo {email}</h1><p>Konten HTML bebas</p></body></html>',
            'send_immediately' => true,
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('data.design_mode', 'custom_html');

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return str_contains($rendered, 'Halo custom@example.com')
                && str_contains($rendered, 'Konten HTML bebas')
                && str_contains($rendered, 'Berhenti Berlangganan (Unsubscribe)');
        });
    }

    public function test_validation_rejects_invalid_header_color_and_excess_promo_cards(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Invalid Color',
            'design_mode' => 'visual',
            'header_color' => 'red',
            'body' => '<p>Test</p>',
            'send_immediately' => true,
        ])->assertStatus(422);

        $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Missing Custom HTML',
            'design_mode' => 'custom_html',
            'send_immediately' => true,
        ])->assertStatus(422);

        $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Too Many Cards',
            'design_mode' => 'visual',
            'body' => '<p>Test</p>',
            'promo_cards' => [
                ['title' => 'Card 1'],
                ['title' => 'Card 2'],
                ['title' => 'Card 3'],
                ['title' => 'Card 4'],
            ],
            'send_immediately' => true,
        ])->assertStatus(422);
    }

    public function test_send_test_supports_both_visual_and_custom_html_modes(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        $this->postJson('/api/v1/admin/subscribers/campaigns/test-send', [
            'test_email' => 'qa@example.com',
            'title' => 'Test Custom',
            'design_mode' => 'custom_html',
            'custom_html' => '<div>Halo {email}, <a href="{unsubscribe_url}">Unsub</a></div>',
        ])->assertStatus(200);

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return str_contains($rendered, 'Halo qa@example.com')
                && !str_contains($rendered, 'anda menerima email ini karena alamat');
        });
    }

    public function test_image_blocks_campaign_stores_renders_and_validates(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        Subscriber::create([
            'email' => 'figma@example.com',
            'status' => 'subscribed',
        ]);

        // Reject empty image_blocks
        $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Empty Image Blocks',
            'design_mode' => 'image_blocks',
            'send_immediately' => true,
        ])->assertStatus(422);

        $response = $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Desain Figma Potongan',
            'design_mode' => 'image_blocks',
            'image_blocks' => [
                [
                    'image' => '/images/logo-kencana-white.png',
                    'url' => 'https://kencanaindonesia.co.id/promo',
                    'alt' => 'Hero Tahun Baru',
                ],
                [
                    'image' => '/images/logo-kencana-white.png',
                    'alt' => 'Footer Visual',
                ],
            ],
            'cta_text' => 'Lihat Semua Produk',
            'cta_url' => 'https://kencanaindonesia.co.id/produk',
            'send_immediately' => true,
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('data.design_mode', 'image_blocks');

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return str_contains($rendered, 'https://kencanaindonesia.co.id/promo')
                && str_contains($rendered, 'Hero Tahun Baru')
                && str_contains($rendered, 'Lihat Semua Produk')
                && str_contains($rendered, 'Berhenti Berlangganan (Unsubscribe)');
        });
    }

    public function test_image_blocks_supports_multi_column_rows(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        Subscriber::create([
            'email' => 'multicol@example.com',
            'status' => 'subscribed',
        ]);

        $response = $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Multi Kolom Figma',
            'design_mode' => 'image_blocks',
            'image_blocks' => [
                [
                    'image' => '/images/logo-kencana-white.png',
                    'url' => 'https://kencanaindonesia.co.id/promo',
                    'alt' => 'Hero Banner',
                ],
                [
                    'columns' => [
                        ['image' => '/images/logo-kencana-white.png', 'url' => 'https://kencanaindonesia.co.id/produk', 'alt' => 'Baja Ringan'],
                        ['image' => '/images/logo-kencana-white.png', 'url' => 'https://kencanaindonesia.co.id/kontak', 'alt' => 'Atap'],
                    ],
                ],
            ],
            'send_immediately' => true,
        ]);

        $response->assertStatus(201);

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return str_contains($rendered, 'width="50%"')
                && str_contains($rendered, 'Baja Ringan')
                && str_contains($rendered, 'https://kencanaindonesia.co.id/kontak');
        });
    }

    public function test_import_figma_parses_url_splits_columns_and_auto_detects_links(): void
    {
        $this->actingAsAdmin();
        config()->set('services.figma.token', 'figd_test_token');

        $fakePng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');

        Http::fake([
            'https://api.figma.com/v1/files/abc123/nodes*' => Http::response([
                'nodes' => [
                    '10:20' => [
                        'document' => [
                            'id' => '10:20',
                            'name' => 'Newsletter Tahun Baru 2027',
                            'type' => 'FRAME',
                            'children' => [
                                [
                                    'id' => '10:21',
                                    'name' => 'Hero Banner',
                                    'type' => 'FRAME',
                                    'absoluteBoundingBox' => ['x' => 0, 'y' => 0, 'width' => 600, 'height' => 300],
                                    'children' => [
                                        ['id' => '10:22', 'type' => 'TEXT', 'characters' => 'Selamat Tahun Baru 2027'],
                                    ],
                                ],
                                [
                                    'id' => '10:30',
                                    'name' => 'Produk Grid',
                                    'type' => 'FRAME',
                                    'fills' => [],
                                    'absoluteBoundingBox' => ['x' => 0, 'y' => 320, 'width' => 600, 'height' => 140],
                                    'children' => [
                                        [
                                            'id' => '10:31',
                                            'name' => 'Card 1',
                                            'type' => 'GROUP',
                                            'absoluteBoundingBox' => ['x' => 10, 'y' => 320, 'width' => 180, 'height' => 140],
                                            'children' => [['id' => '10:32', 'type' => 'TEXT', 'characters' => 'Baja Ringan']],
                                        ],
                                        [
                                            'id' => '10:33',
                                            'name' => 'Card 2',
                                            'type' => 'GROUP',
                                            'absoluteBoundingBox' => ['x' => 210, 'y' => 320, 'width' => 180, 'height' => 140],
                                            'children' => [['id' => '10:34', 'type' => 'TEXT', 'characters' => 'Kalkulator Baja']],
                                        ],
                                    ],
                                ],
                                [
                                    'id' => '10:40',
                                    'name' => 'Cabang Card',
                                    'type' => 'FRAME',
                                    'absoluteBoundingBox' => ['x' => 0, 'y' => 480, 'width' => 600, 'height' => 180],
                                    'children' => [
                                        ['id' => '10:41', 'type' => 'TEXT', 'characters' => 'Temukan Cabang KENCANA'],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ], 200),
            'https://api.figma.com/v1/images/abc123*' => Http::response([
                'images' => [
                    '10:21' => 'https://figma-cdn.test/hero.png',
                    '10:31' => 'https://figma-cdn.test/card1.png',
                    '10:33' => 'https://figma-cdn.test/card2.png',
                    '10:40' => 'https://figma-cdn.test/cabang.png',
                ],
            ], 200),
            'https://figma-cdn.test/*' => Http::response($fakePng, 200, ['Content-Type' => 'image/png']),
        ]);

        // Missing node-id returns 422
        $this->postJson('/api/v1/admin/subscribers/campaigns/import-figma', [
            'figma_url' => 'https://www.figma.com/design/abc123/Newsletter',
        ])->assertStatus(422);

        $res = $this->postJson('/api/v1/admin/subscribers/campaigns/import-figma', [
            'figma_url' => 'https://www.figma.com/design/abc123/Newsletter?node-id=10-20',
        ]);

        $res->assertStatus(200);
        $res->assertJsonPath('data.frame_name', 'Newsletter Tahun Baru 2027');
        $res->assertJsonPath('data.exported_count', 4);
        $res->assertJsonPath('data.blocks.1.columns.0.url', 'https://kencanaindonesia.co.id/produk');
        $res->assertJsonPath('data.blocks.1.columns.1.url', 'https://kencanaindonesia.co.id/kalkulator-kencana');
        $res->assertJsonPath('data.blocks.2.url', 'https://kencanaindonesia.co.id/kontak');
    }

    public function test_import_figma_keeps_overlapping_frame_intact_as_single_image(): void
    {
        $this->actingAsAdmin();
        config()->set('services.figma.token', 'figd_test_token');

        $fakePng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');

        Http::fake([
            'https://api.figma.com/v1/files/overlap123/nodes*' => Http::response([
                'nodes' => [
                    '1:2' => [
                        'document' => [
                            'id' => '1:2',
                            'name' => 'Landing Page Overlapping',
                            'type' => 'FRAME',
                            'children' => [
                                [
                                    'id' => '1:3',
                                    'name' => 'Background Photo',
                                    'type' => 'RECTANGLE',
                                    'absoluteBoundingBox' => ['x' => 0, 'y' => 0, 'width' => 600, 'height' => 400],
                                ],
                                [
                                    'id' => '1:4',
                                    'name' => 'Headline Over Photo',
                                    'type' => 'TEXT',
                                    'characters' => 'Baja Ringan No 1 di Indonesia',
                                    'absoluteBoundingBox' => ['x' => 40, 'y' => 100, 'width' => 300, 'height' => 80],
                                ],
                            ],
                        ],
                    ],
                ],
            ], 200),
            'https://api.figma.com/v1/images/overlap123*' => Http::response([
                'images' => [
                    '1:2' => 'https://figma-cdn.test/whole-frame.png',
                ],
            ], 200),
            'https://figma-cdn.test/*' => Http::response($fakePng, 200, ['Content-Type' => 'image/png']),
        ]);

        $res = $this->postJson('/api/v1/admin/subscribers/campaigns/import-figma', [
            'figma_url' => 'https://www.figma.com/design/overlap123/Website?node-id=1-2',
        ]);

        $res->assertStatus(200);
        $res->assertJsonPath('data.exported_count', 1);
        $res->assertJsonCount(1, 'data.blocks');
        $res->assertJsonPath('data.blocks.0.url', 'https://kencanaindonesia.co.id/produk');
        $this->assertNotEmpty($res->json('data.notice'));
    }

    public function test_image_blocks_supports_expanded_rows_and_footer_icon_columns_without_duplicate_footer(): void
    {
        $this->actingAsAdmin();
        Mail::fake();

        Subscriber::create([
            'email' => 'footer-grid@example.com',
            'status' => 'subscribed',
        ]);

        // 15 rows (> old 12 limit) including a 9-column proportional footer icon row (> old 5 limit)
        $blocks = [];
        for ($i = 1; $i <= 14; $i++) {
            $blocks[] = [
                'image' => '/images/logo-kencana-white.png',
                'url' => $i === 4 ? 'https://kencanaindonesia.co.id/tentang-kami' : null,
                'alt' => "Section {$i}",
            ];
        }
        $blocks[] = [
            'columns' => [
                ['image' => '/images/logo-kencana-white.png', 'alt' => 'Left Margin', 'width_pct' => 10],
                ['image' => '/images/logo-kencana-white.png', 'url' => 'https://kencanaindonesia.co.id', 'alt' => 'Website Icon', 'width_pct' => 7.5],
                ['image' => '/images/logo-kencana-white.png', 'alt' => 'Gap 1', 'width_pct' => 1.5],
                ['image' => '/images/logo-kencana-white.png', 'url' => 'https://www.tiktok.com/@kencanaindonesia', 'alt' => 'TikTok Icon', 'width_pct' => 7.5],
                ['image' => '/images/logo-kencana-white.png', 'alt' => 'Gap 2', 'width_pct' => 1.5],
                ['image' => '/images/logo-kencana-white.png', 'url' => 'https://www.instagram.com/kencanaindonesia.id', 'alt' => 'Instagram Icon', 'width_pct' => 7.5],
                ['image' => '/images/logo-kencana-white.png', 'alt' => 'Gap 3', 'width_pct' => 1.5],
                ['image' => '/images/logo-kencana-white.png', 'url' => 'https://www.youtube.com/@KENCANABajaRingan', 'alt' => 'YouTube Icon', 'width_pct' => 7.5],
                ['image' => '/images/logo-kencana-white.png', 'alt' => 'Right Margin', 'width_pct' => 55.5],
            ],
        ];

        $response = $this->postJson('/api/v1/admin/subscribers/campaigns', [
            'title' => 'Newsletter Lengkap Hotspot 15 Baris',
            'design_mode' => 'image_blocks',
            'image_blocks' => $blocks,
            'send_immediately' => true,
        ]);

        $response->assertStatus(201);
        $this->assertCount(15, $response->json('data.image_blocks'));

        Mail::assertSent(SubscriberBroadcastMail::class, function (SubscriberBroadcastMail $mail) {
            $rendered = $mail->render();
            return str_contains($rendered, 'https://www.tiktok.com/@kencanaindonesia')
                && str_contains($rendered, 'https://www.instagram.com/kencanaindonesia.id')
                && str_contains($rendered, 'https://www.youtube.com/@KENCANABajaRingan')
                && str_contains($rendered, 'width="55.5%"')
                && str_contains($rendered, 'Berhenti Berlangganan (Unsubscribe)')
                && !str_contains($rendered, 'Katalog Produk');
        });
    }

    public function test_public_app_url_uses_https_urls_without_cid_attachments_and_pads_preheader(): void
    {
        config()->set('app.url', 'https://kencanaindonesia.co.id');

        $campaign = new \App\Models\SubscriberCampaign([
            'title' => 'Newsletter Publik Tanpa Attachment',
            'preview_text' => 'Promo spesial bulan ini untuk Anda.',
            'design_mode' => 'image_blocks',
            'image_blocks' => [
                ['image' => '/images/logo-kencana-white.png', 'alt' => ''],
                ['image' => '/uploads/newsletter/samples/hero-promo.jpg', 'url' => 'https://kencanaindonesia.co.id/promo', 'alt' => 'Promo Hero'],
            ],
        ]);

        $sent = Mail::mailer('array')->to('public@example.com')->send(new SubscriberBroadcastMail($campaign, 'public@example.com'));
        $rawMime = $sent->getSymfonySentMessage()->getOriginalMessage()->toString();

        $this->assertStringNotContainsString('Content-ID:', $rawMime);
        $this->assertStringNotContainsString('Content-Disposition:', $rawMime);
        $this->assertStringContainsString('https://kencanaindonesia.co.id/images/logo-kencana-white.png', quoted_printable_decode($rawMime));
        $this->assertStringContainsString('&#847;&zwnj;&nbsp;', quoted_printable_decode($rawMime));
    }
}
