<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone'      => 'required|string|unique:users',
            'password'   => 'required|string|min:6',
            'first_name' => 'nullable|string|max:100',
            'last_name'  => 'nullable|string|max:100',
            'name'       => 'nullable|string|max:255',
            'email'      => 'nullable|email|unique:users,email',
            'fcm_token'  => 'nullable|string',
        ];
    }
}
