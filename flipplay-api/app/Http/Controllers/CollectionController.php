<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Media;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    // GET /api/collection
    public function index()
    {
        return new UserResource(auth('api')->user()->load('media'));
    }

    // POST /api/collection  {"media_id": 1}
    public function store(Request $request)
    {
        $data = $request->validate([
            'media_id' => ['required', 'integer', 'exists:media,id'],
        ]);

        $user = auth('api')->user();

        if ($user->media()->where('media_id', $data['media_id'])->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        try {
            $user->media()->attach($data['media_id']);
        } catch (UniqueConstraintViolationException $e) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi'], 201);
    }

    // DELETE /api/collection/{media}
    public function destroy(Media $media)
    {
        $user = auth('api')->user();

        if (! $user->media()->where('media_id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media dihapus dari koleksi']);
    }
}
