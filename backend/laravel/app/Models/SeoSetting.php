<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoSetting extends Model
{
    protected $table = 'seo_settings';

    protected $fillable = [
        'key',
        'value',
        'type',
        'group',
        'label',
        'description',
    ];

    /**
     * Get all settings as key => value map
     */
    public static function getAllAsMap(): array
    {
        return static::all()->pluck('value', 'key')->toArray();
    }

    /**
     * Get settings by group
     */
    public static function getGroup(string $group): array
    {
        return static::where('group', $group)->get()->toArray();
    }

    /**
     * Get a single setting value by key
     */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        $setting = static::where('key', $key)->first();
        return $setting ? $setting->value : $default;
    }

    /**
     * Set a single setting value
     */
    public static function setValue(string $key, mixed $value): void
    {
        static::where('key', $key)->update(['value' => $value]);
    }
}

