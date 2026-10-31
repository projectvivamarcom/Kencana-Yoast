<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Article;

class CleanArticleContent extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'clean:articles';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean and format article content typography and remove copy-paste artifacts';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Cleaning articles content...');

        // Specific article overrides removed to ensure admin and database edits remain permanent
        $articles = [];

        // Generic cleaner for any other articles with copy-paste artifacts and shortcodes
        $allArticles = Article::all();
        $cleanedCount = 0;
        foreach ($allArticles as $art) {
            if (in_array($art->id, array_keys($articles))) continue;
            
            $raw = $art->content;
            if (!$raw) continue;
            
            $original = $raw;

            // Convert [caption ...] shortcodes to visual HTML
            if (stripos($raw, '[caption') !== false) {
                $raw = preg_replace_callback('/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/i', function ($matches) {
                    $inner = $matches[1];
                    if (preg_match('/(<a[^>]*>)?\s*(<img[^>]+>)\s*(<\/a>)?/i', $inner, $imgMatch)) {
                        $fullImgHtml = $imgMatch[0];
                        $capText = trim(str_replace($fullImgHtml, '', $inner));
                        
                        if (!str_contains($fullImgHtml, 'margin')) {
                            $fullImgHtml = preg_replace('/<img\s+/i', '<img style="margin: 0 auto; display: block; border-radius: 8px;" ', $fullImgHtml);
                        }

                        $capHtml = !empty($capText) 
                            ? "<p class=\"wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium\">{$capText}</p>" 
                            : "";
                        return "<div class=\"wp-caption aligncenter my-4 text-center\">{$fullImgHtml}{$capHtml}</div>";
                    }
                    return $inner;
                }, $raw);
            }

            // Clean font-weight 400
            $raw = preg_replace('/\s*style="[^"]*font-weight:\s*400;?[^"]*"/i', '', $raw);
            // Clean google docs data attributes
            $raw = preg_replace('/\s*(?:data-pm-slice|data-start|data-end|data-path-to-node|data-text-offset)="[^"]*"/i', '', $raw);
            $raw = preg_replace('/\s*class="(?:PDq2pG|kix-[^"]*)"/i', '', $raw);
            // Normalize utf-8 artifacts
            $raw = str_replace(
                ['â€œ', 'â€ ', 'â€™', 'â€˜', 'â€“', 'â€”', 'Â²'],
                ['"', '"', "'", "'", '–', '—', '²'],
                $raw
            );

            if ($raw !== $original) {
                $art->content = $raw;
                $art->save();
                $cleanedCount++;
            }
        }

        // Clean corrupt concatenated WhatsApp numbers in branches table
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('branches')) {
                $branches = \Illuminate\Support\Facades\DB::table('branches')->get();
                $fixedBranches = 0;
                foreach ($branches as $b) {
                    $rawWa = (string)($b->whatsapp ?? '');
                    $clean = preg_replace('/[^0-9]/', '', $rawWa);
                    if (strlen($clean) > 15 || (!str_starts_with($clean, '08') && !str_starts_with($clean, '628'))) {
                        if (!empty($b->phone)) {
                            foreach (preg_split('/[,\\/]/', $b->phone) as $p) {
                                $d = preg_replace('/[^0-9]/', '', trim($p));
                                if (str_starts_with($d, '08') || str_starts_with($d, '628')) {
                                    \Illuminate\Support\Facades\DB::table('branches')
                                        ->where('id', $b->id)
                                        ->update(['whatsapp' => $d]);
                                    $fixedBranches++;
                                    break;
                                }
                            }
                        }
                    }
                }
                if ($fixedBranches > 0) {
                    $this->info("Fixed {$fixedBranches} branches with concatenated WhatsApp numbers in database.");
                }
            }
        } catch (\Throwable $e) {
            // Silently continue
        }

        $this->info("Cleaned {$cleanedCount} additional articles with copy-paste artifacts and shortcodes.");
        $this->info('All articles cleaned and formatted successfully!');
        return 0;
    }
}
