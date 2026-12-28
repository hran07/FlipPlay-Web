<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $table = 'media';   // eksplisit, hindari salah pluralisasi

    protected $fillable = ['title', 'type', 'genres', 'score', 'units', 'creator', 'thumbnail_path'];

    protected $casts = [
        'genres' => 'array',
        'score' => 'float',
        'units' => 'integer',
    ];

    // pengganti getAction() yang di-override tiap subclass
    protected function action(): Attribute
    {
        return Attribute::make(
            get: fn () => in_array($this->type, ['anime', 'drama']) ? 'Tonton' : 'Baca',
        );
    }

    // pengganti getUnitLabel()
    protected function unitLabel(): Attribute
    {
        return Attribute::make(
            get: fn () => match ($this->type) {
                'anime', 'drama' => 'episode',
                'manga' => 'chapter',
                default => 'volume',
            },
        );
    }

    // pengganti Library::search()
    public function scopeSearch($query, ?string $keyword)
    {
        return filled($keyword) ? $query->where('title', 'like', "%{$keyword}%") : $query;
    }

    // pengganti Library::filterByAura()
    public function scopeAura($query, ?string $aura)
    {
        $byGenre = fn (array $genres) => $query->where(function ($q) use ($genres) {
            foreach ($genres as $g) {
                $q->orWhereJsonContains('genres', $g);
            }
        });

        return match ($aura) {
            'energy' => $byGenre(['Action', 'Adventure', 'Sports']),
            'melancholy' => $byGenre(['Drama', 'Romance']),
            'binge' => $query->where('units', '>=', 24),
            default => $query,   // 'all' / kosong
        };
    }

    public function ratings()
    {
        return $this->hasMany(Rating::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class);
    }
}
