<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['jwt.secret' => str_repeat('demo-test-key-', 5)]);
        Storage::fake('public');
    }

    public function test_registration_cannot_grant_studio_access_and_logout_revokes_the_token(): void
    {
        $login = ['email' => 'reader@example.com', 'password' => 'ceritaku123'];
        $this->postJson('/api/auth/register', $login + ['name' => 'Rina', 'role' => 'creator'])
            ->assertCreated()->assertJsonPath('user.role', 'user')->assertJsonMissingPath('user.password');
        $this->postJson('/api/auth/register', $login)->assertUnprocessable()->assertJsonValidationErrors(['name', 'email']);
        $this->postJson('/api/auth/login', ['password' => 'salah'] + $login)->assertUnauthorized();
        $token = $this->postJson('/api/auth/login', $login)->assertOk()->json('token');
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.role', 'user');
        $this->getJson('/api/studio/media')->assertForbidden();
        $this->postJson('/api/studio/media')->assertForbidden();
        $this->postJson('/api/auth/logout')->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/collection')->assertUnauthorized();
    }

    public function test_guest_and_invalid_token_are_rejected(): void
    {
        $this->getJson('/api/studio/media')->assertUnauthorized();
        $this->withToken('invalid')->getJson('/api/auth/me')->assertUnauthorized();
        $this->getJson('/api/media')->assertOk();
    }

    public function test_creator_can_publish_replace_and_delete_cover_and_manage_collection(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api');
        $endpoint = '/api/studio/media';
        $this->postJson($endpoint, ['score' => 11, 'units' => 0, 'genres' => [str_repeat('a', 51)],
            'thumbnail' => UploadedFile::fake()->create('bad.txt')])
            ->assertUnprocessable()->assertJsonValidationErrors(['title', 'type', 'creator', 'score', 'units', 'genres.0', 'thumbnail']);

        $input = ['title' => 'Langit Juli', 'creator' => 'Angin', 'type' => 'anime', 'genres' => ['drama'], 'score' => 8.5, 'units' => 12];
        $this->postJson($endpoint, ['title' => 'Kisah lain'] + $input)->assertCreated();
        $media = $this->postJson($endpoint, $input + ['thumbnail' => UploadedFile::fake()->image('sampul.jpg')])
            ->assertCreated()->json('data');
        $id = $media['id'];
        Storage::disk('public')->assertExists($media['thumbnail_path']);
        $this->assertSame(asset('storage/'.$media['thumbnail_path']), $media['thumbnail_url']);
        $this->getJson('/api/media')->assertOk()->assertJsonPath('data.0.id', $id);
        $this->getJson('/api/media?search=Juli&aura=melancholy&type=anime&sort=score')->assertJsonCount(1, 'data');
        $this->postJson($endpoint, $input)->assertUnprocessable()->assertJsonValidationErrors(['title']);
        $this->postJson('/api/collection', ['media_id' => $id])->assertCreated();
        $this->getJson('/api/collection')->assertJsonPath('data.collection.0.id', $id);
        $this->deleteJson("/api/collection/$id")->assertOk();

        $this->patchJson("$endpoint/$id", ['title' => ''])->assertUnprocessable()->assertJsonValidationErrors(['title']);
        $updated = $this->post("$endpoint/$id", ['_method' => 'PATCH', 'title' => 'Langit Agustus',
            'genres' => [''], 'thumbnail' => UploadedFile::fake()->image('sampul.png')], ['Accept' => 'application/json'])
            ->assertOk()->assertJsonPath('data.title', 'Langit Agustus')->assertJsonPath('data.genres', [])->json('data');
        Storage::disk('public')->assertMissing($media['thumbnail_path'])->assertExists($updated['thumbnail_path']);
        $this->deleteJson("$endpoint/$id")->assertOk();
        Storage::disk('public')->assertMissing($updated['thumbnail_path']);
        $this->getJson("/api/media/$id")->assertNotFound();
    }

    public function test_demo_accounts_and_covers_are_repeatable(): void
    {
        $this->seed();
        $this->seed();
        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseCount('media', 7);
        $this->assertDatabaseHas('users', ['email' => 'creator@flipplay.com', 'role' => 'creator']);
        $this->assertDatabaseHas('users', ['email' => 'user@flipplay.com', 'role' => 'user']);
        Storage::disk('public')->assertExists('thumbnails/seed-violet-evergarden.jpg');
    }
}
