<?php

namespace App\Http\Requests\Admin\Product;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'          => 'required|string|max:255',
            'name_ar'       => 'nullable|string|max:255',
            'category_id'   => 'required|exists:categories,id',
            'image'         => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'quantity_unit' => 'required|string',
            'price'         => 'required|numeric|min:0',
            'old_price'     => 'nullable|numeric|min:0',
            'description'   => 'nullable|string',
            'description_ar'=> 'nullable|string',
            'stock'         => 'required|integer|min:0',
        ];
    }
}
