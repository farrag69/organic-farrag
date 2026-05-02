<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray($request): array
    {
        // Determine the effective old price:
        // 1. Use the product's own old_price if set
        // 2. Otherwise, compute it from the best active product_discount offer
        $effectiveOldPrice = $this->old_price;

        if (!$effectiveOldPrice && $this->relationLoaded('offers')) {
            $bestDiscount = $this->offers
                ->where('is_active', true)
                ->sortByDesc('discount_percentage')
                ->first();

            if ($bestDiscount && $bestDiscount->discount_percentage > 0) {
                // old_price = current price / (1 - discount%)
                // e.g. if product costs 80 and offer is 20% off, old_price = 100
                $effectiveOldPrice = round(
                    $this->price / (1 - $bestDiscount->discount_percentage / 100),
                    2
                );
            }
        }

        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'name_ar'        => $this->name_ar,
            'category'       => new CategoryResource($this->whenLoaded('category')),
            'image'          => $this->image,
            'quantity_unit'  => $this->quantity_unit,
            'price'          => $this->price,
            'old_price'      => $effectiveOldPrice,
            'description'    => $this->description,
            'description_ar' => $this->description_ar,
            'stock'          => $this->stock,
            'offers'         => OfferResource::collection($this->whenLoaded('offers')),
            'created_at'     => $this->created_at,
        ];
    }
}
