<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'                  => $this->id,
            'title'               => $this->title,
            'description'         => $this->description,
            'discount_percentage' => $this->discount_percentage,
            'image'               => $this->image,
            'type'                => $this->type,
            'is_active'           => $this->is_active,
            'start_date'          => $this->start_date,
            'end_date'            => $this->end_date,
            'products'            => ProductResource::collection($this->whenLoaded('products')),
            'created_at'          => $this->created_at,
        ];
    }
}
