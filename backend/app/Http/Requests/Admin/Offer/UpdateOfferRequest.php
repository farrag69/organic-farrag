<?php

namespace App\Http\Requests\Admin\Offer;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOfferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'               => 'sometimes|string|max:255',
            'description'         => 'nullable|string',
            'discount_percentage' => 'nullable|integer|min:0|max:100',
            'start_date'          => 'nullable|date',
            'end_date'            => 'nullable|date|after_or_equal:start_date',
            'is_active'           => 'boolean',
            'type'                => 'sometimes|string|in:banner,product_discount',
            'image'               => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'product_ids'         => 'nullable|array',
            'product_ids.*'       => 'exists:products,id',
        ];
    }
}
