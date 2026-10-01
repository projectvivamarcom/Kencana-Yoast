<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_category_id',
        'name',
        'slug',
        'tagline',
        'description',
        'hero_image',
        'thumbnail',
        'fields',
        'brochure_pdf',
        'spec_sheet_pdf',
        'seo_title',
        'meta_description',
        'og_image',
        'whatsapp_number',
        'whatsapp_message',
        'status',
        'sort_order',
    ];

    protected $casts = [
        'fields'     => 'array',
        'sort_order' => 'integer',
    ];

    protected $appends = ['page_url'];

    public function getPageUrlAttribute(): string
    {
        return $this->fields['page_url'] ?? ('/produk/' . $this->slug);
    }

    // Auto-generate slug from name
    protected static function booted(): void
    {
        static::saving(function (Product $product) {
            if (empty($product->slug)) {
                $product->slug = Str::slug($product->name);
            }
        });
    }

    // Relationships
    public function category()
    {
        return $this->belongsTo(ProductCategory::class, 'product_category_id');
    }
}
