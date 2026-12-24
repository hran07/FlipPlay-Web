<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_array($this->genres)) {
            $this->merge([
                'genres' => collect($this->genres)
                    ->map(fn ($genre) => is_string($genre) ? ucwords(strtolower(trim($genre))) : $genre)
                    ->reject(fn ($genre) => $genre === null || $genre === '')
                    ->uniqueStrict()->values()->all(),
            ]);
        }
    }

    public function rules(): array
    {
        $presence = $this->isMethod('PATCH') ? ['sometimes', 'required'] : ['required'];

        return [
            'title' => [...$presence, 'string', 'max:255', Rule::unique('media', 'title')->ignore($this->route('media'))],
            'type' => [...$presence, Rule::in(['anime', 'drama', 'manga', 'light_novel'])],
            'genres' => ['sometimes', 'array'],
            'genres.*' => ['string', 'max:50'],
            'score' => [...$presence, 'numeric', 'between:0,10'],
            'units' => [...$presence, 'integer', 'min:1', 'max:4294967295'],
            'creator' => [...$presence, 'string', 'max:255'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Isi judul media.',
            'title.unique' => 'Judul ini sudah ada di katalog.',
            'title.max' => 'Gunakan judul hingga 255 karakter.',
            'type.required' => 'Pilih jenis media.',
            'type.in' => 'Pilih salah satu jenis media yang tersedia.',
            'creator.required' => 'Isi nama studio, negara, atau penulis.',
            'creator.max' => 'Gunakan nama hingga 255 karakter.',
            'score.required' => 'Isi skor media.',
            'score.numeric' => 'Masukkan angka untuk skor.',
            'score.between' => 'Skor harus antara 0 dan 10.',
            'units.required' => 'Isi jumlah episode, chapter, atau volume.',
            'units.integer' => 'Gunakan bilangan bulat.',
            'units.min' => 'Jumlah minimal 1.',
            'units.max' => 'Jumlah terlalu besar.',
            'genres.*.max' => 'Batasi tiap genre hingga 50 karakter.',
            'thumbnail.image' => 'Sampul harus berupa gambar.',
            'thumbnail.mimes' => 'Pilih file JPG, PNG, atau WebP.',
            'thumbnail.max' => 'Ukuran sampul maksimal 2 MB.',
            'thumbnail.uploaded' => 'Unggahan gagal. Coba gambar yang lebih kecil.',
        ];
    }
}
