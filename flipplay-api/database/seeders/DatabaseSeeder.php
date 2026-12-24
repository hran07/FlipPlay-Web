<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(['email' => 'user@flipplay.com'], [
            'name' => 'Budi',
            'password' => 'user12345',
        ]);

        $this->call([CreatorSeeder::class, MediaSeeder::class]);
    }
}
