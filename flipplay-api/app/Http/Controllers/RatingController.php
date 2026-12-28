<?php

namespace App\Http\Controllers;

use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    private const RULES = ['required', 'integer:strict', 'between:1,5'];

    public function index(Request $request)
    {
        $ratings = $request->user()->ratings()
            ->with('media:id,title')
            ->latest('updated_at')->orderByDesc('id')->get();

        return response()->json(['data' => $ratings]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'media_id' => ['required', 'integer:strict', 'exists:media,id'],
            'rating' => self::RULES,
        ]);

        // Indeks unik juga menolak dua permintaan yang datang bersamaan.
        try {
            $rating = $request->user()->ratings()->create($data);
        } catch (UniqueConstraintViolationException $e) {
            return response()->json(['message' => 'Media ini sudah kamu beri rating. Ubah rating yang ada.'], 409);
        }

        return response()->json(['data' => $rating], 201);
    }

    public function update(Request $request, int $id)
    {
        $rating = $request->user()->ratings()->findOrFail($id);
        $rating->update($request->validate(['rating' => self::RULES]));

        return response()->json(['data' => $rating]);
    }

    public function destroy(Request $request, int $id)
    {
        $rating = $request->user()->ratings()->findOrFail($id);
        $rating->delete();

        return response()->json(['message' => 'Rating dihapus.']);
    }
}
