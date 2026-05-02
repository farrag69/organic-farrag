<?php

namespace App\Http\Requests\Admin\Product;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'          => 'sometimes|string|max:255',
            'name_ar'       => 'nullable|string|max:255',
            'category_id'   => 'sometimes|exists:categories,id',
            'image'         => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'quantity_unit' => 'sometimes|string',
            'price'         => 'sometimes|numeric|min:0',
            'old_price'     => 'nullable|numeric|min:0',
            'description'   => 'nullable|string',
            'description_ar'=> 'nullable|string',
            'stock'         => 'sometimes|integer|min:0',
        ];
    }
}
