<?php

namespace App\Actions\Admin\Offer;

use App\Models\Offer;
use App\Services\FileService;
use DB;

class CreateOfferAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(array $data): Offer
    {
        return DB::transaction(function () use ($data) {
            $productIds = $data['product_ids'] ?? [];
            unset($data['product_ids']);

            if (isset($data['image']) && $data['image'] instanceof \Illuminate\Http\UploadedFile) {
                $data['image'] = $this->fileService->upload($data['image'], 'offers');
            }

            $offer = Offer::create($data);

            if (!empty($productIds)) {
                $offer->products()->sync($productIds);
            }

            return $offer->load('products');
        });
    }
}
