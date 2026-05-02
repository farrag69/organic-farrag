<?php

namespace App\Actions\Admin\Offer;

use App\Models\Offer;
use App\Services\FileService;
use DB;

class UpdateOfferAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(Offer $offer, array $data): Offer
    {
        return DB::transaction(function () use ($offer, $data) {
            $productIds = $data['product_ids'] ?? null;
            unset($data['product_ids']);

            if (isset($data['image']) && $data['image'] instanceof \Illuminate\Http\UploadedFile) {
                if ($offer->image) {
                    $this->fileService->delete($offer->image);
                }
                $data['image'] = $this->fileService->upload($data['image'], 'offers');
            }

            $offer->update($data);

            if ($productIds !== null) {
                $offer->products()->sync($productIds);
            }

            return $offer->load('products');
        });
    }
}
