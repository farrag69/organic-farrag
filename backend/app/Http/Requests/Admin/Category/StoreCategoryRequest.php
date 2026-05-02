<?php

namespace App\Http\Requests\Admin\Category;

use Illuminate\Foundation\Http\FormRequest;

class StoreCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|unique:categories|max:255',
            'name_ar' => 'nullable|string|max:255',
            'icon' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ];
    }
}
