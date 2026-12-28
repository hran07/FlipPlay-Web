<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RatingTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_rating_lifecycle(): void
    {
        config(['jwt.secret' => str_repeat('demo-test-key-', 5)]);
        [$a, $b] = User::factory()->count(2)->create();
        $media = Media::create(['title'=>'Nana', 'type'=>'anime', 'creator'=>'A', 'units'=>12]);
        $url = '/api/ratings';
        $body = ['media_id'=>$media->id, 'rating'=>4, 'user_id'=>$b->id];
        $this->getJson($url)->assertUnauthorized();
        $this->actingAs($a, 'api');
        foreach ([0, 6, 2.5, true, null, 'abc'] as $bad) {
            $this->postJson($url, ['rating'=>$bad] + $body)->assertUnprocessable();
        }
        $id = $this->postJson($url, $body)->assertCreated()->json('data.id');
        $this->postJson($url, $body)->assertConflict();
        $this->getJson($url)->assertJsonPath('data.0.media.title', 'Nana');
        $this->patchJson("$url/$id", ['rating'=>0])->assertUnprocessable();
        $this->actingAs($b, 'api');
        $this->getJson($url)->assertExactJson(['data'=>[]]);
        $this->patchJson("$url/$id", ['rating'=>1])->assertNotFound();
        $this->deleteJson("$url/$id")->assertNotFound();
        $this->postJson($url, ['rating'=>1] + $body)->assertCreated();
        $this->actingAs($a, 'api');
        $this->patchJson("$url/$id", ['rating'=>5])->assertOk()->assertJsonPath('data.rating', 5);
        $this->deleteJson("$url/$id")->assertOk();
        $this->getJson($url)->assertExactJson(['data'=>[]]);
        $this->assertDatabaseHas('personal_ratings', ['user_id'=>$b->id, 'rating'=>1]);
        $media->delete();
        $this->assertDatabaseCount('personal_ratings', 0);
    }
}
