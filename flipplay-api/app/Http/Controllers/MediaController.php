<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MediaController extends Controller
{
    // GET /api/media?search=...&aura=...
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'aura' => ['nullable', 'in:all,energy,melancholy,binge'],
            'type' => ['nullable', 'in:anime,drama,manga,light_novel'],
            'sort' => ['nullable', 'in:latest,score,title'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $media = Media::query()
            ->search($request->query('search'))
            ->aura($request->query('aura'))
            ->when($request->filled('type'), fn ($query) => $query->where('type', $request->query('type')))
            ->when($request->query('sort') === 'score', fn ($query) => $query->orderByDesc('score'))
            ->when($request->query('sort') === 'title', fn ($query) => $query->orderBy('title'))
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // GET /api/media/{media}
    public function show(Media $media)
    {
        return new MediaResource($media->load('users'));
    }

    // POST /api/media
    public function store(StoreMediaRequest $request)
    {
        $media = Media::create($request->validated());

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // PATCH /api/media/{media}
    public function update(StoreMediaRequest $request, Media $media)
    {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    // DELETE /api/media/{media}
    public function destroy(Media $media)
    {
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}
