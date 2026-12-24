<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Isi namamu.',
            'name.max' => 'Gunakan nama hingga 255 karakter.',
            'email.required' => 'Isi alamat email.',
            'email.email' => 'Gunakan alamat email yang valid.',
            'email.max' => 'Gunakan alamat email hingga 255 karakter.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan masuk.',
            'password.required' => 'Isi kata sandi.',
            'password.min' => 'Gunakan minimal 8 karakter.',
        ];
    }
}
