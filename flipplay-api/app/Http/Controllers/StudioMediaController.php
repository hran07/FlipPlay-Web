<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Support\Facades\Storage;

class StudioMediaController extends MediaController
{
    // POST /api/studio/media  (form-data kalau ada thumbnail)
    public function store(StoreMediaRequest $request)
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // PATCH /api/studio/media/{media}
    public function update(StoreMediaRequest $request, Media $media)
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnail($media);
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media);
    }

    // DELETE /api/studio/media/{media}
    public function destroy(Media $media)
    {
        $this->deleteThumbnail($media);
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }

    private function deleteThumbnail(Media $media): void
    {
        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }
    }
}
