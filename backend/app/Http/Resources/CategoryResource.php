<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'            => $this->id,
            'name'          => $this->name,
            'name_ar'       => $this->name_ar,
            'icon'          => $this->icon,
            'products_count'=> $this->whenCounted('products'),
            'products'      => ProductResource::collection($this->whenLoaded('products')),
            'created_at'    => $this->created_at,
        ];
    }
}
