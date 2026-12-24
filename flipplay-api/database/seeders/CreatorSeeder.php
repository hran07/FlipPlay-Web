<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.com']);
        if ($creator->exists) {
            return;
        }

        $creator->forceFill([
            'name' => 'FlipPlay Creator',
            'password' => 'creator123',
            'role' => 'creator',
        ])->save();
    }
}
