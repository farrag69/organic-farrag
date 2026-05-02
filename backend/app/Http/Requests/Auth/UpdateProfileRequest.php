<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => 'nullable|string|max:100',
            'last_name'  => 'nullable|string|max:100',
            'email'      => 'nullable|email|unique:users,email,' . $this->user()->id,
            'phone'      => 'nullable|string|unique:users,phone,' . $this->user()->id,
            'language'   => 'nullable|string|in:en,ar',
            'fcm_token'  => 'nullable|string',
        ];
    }
}
