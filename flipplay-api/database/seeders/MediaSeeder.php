<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['Naruto', 'anime', ['Action', 'Adventure'], 8.0, 220, 'Pierrot', null],
            ['To Your Eternity', 'anime', ['Adventure', 'Drama'], 8.3, 20, 'Brain’s Base', 'to-your-eternity'],
            ['Spice and Wolf', 'light_novel', ['Adventure', 'Romance'], 8.3, 25, 'Isuna Hasekura', 'spice-and-wolf'],
            ['Crash Landing on You', 'drama', ['Romance', 'Comedy'], 8.7, 16, 'Korea Selatan', 'crash-landing-on-you'],
            ['Nana', 'manga', ['Drama', 'Romance'], 8.4, 84, 'Ai Yazawa', 'nana'],
            ['One Piece', 'manga', ['Action', 'Adventure'], 9.2, 1100, 'Eiichiro Oda', 'one-piece'],
            ['Violet Evergarden', 'anime', ['Drama', 'Fantasy'], 8.5, 13, 'Kyoto Animation', 'violet-evergarden'],
        ];

        foreach ($data as [$title, $type, $genres, $score, $units, $creator, $cover]) {
            $media = Media::firstOrCreate(
                ['title' => $title],
                compact('type', 'genres', 'score', 'units', 'creator')
            );

            if ($cover && ! $media->thumbnail_path) {
                $path = "thumbnails/seed-{$cover}.jpg";
                Storage::disk('public')->put($path, file_get_contents(__DIR__."/covers/{$cover}.jpg"));
                $media->update(['thumbnail_path' => $path]);
            }
        }
    }
}
