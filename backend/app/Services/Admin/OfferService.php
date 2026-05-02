<?php

namespace App\Services\Admin;

use App\Actions\Admin\Offer\CreateOfferAction;
use App\Actions\Admin\Offer\UpdateOfferAction;
use App\Models\Offer;
use Illuminate\Support\Collection;
use App\Services\FileService;

class OfferService
{
    protected $createAction;
    protected $updateAction;
    protected $fileService;

    public function __construct(CreateOfferAction $createAction, UpdateOfferAction $updateAction, FileService $fileService)
    {
        $this->createAction = $createAction;
        $this->updateAction = $updateAction;
        $this->fileService = $fileService;
    }

    public function getAllOffers(): Collection
    {
        return Offer::with('products')->latest()->get();
    }

    public function getActiveOffers(): Collection
    {
        return Offer::where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('start_date')->orWhere('start_date', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('end_date')->orWhere('end_date', '>=', now());
            })
            ->with('products')
            ->latest()
            ->get();
    }

    public function createOffer(array $data): Offer
    {
        return $this->createAction->execute($data);
    }

    public function updateOffer(Offer $offer, array $data): Offer
    {
        return $this->updateAction->execute($offer, $data);
    }

    public function uploadBanner(Offer $offer, $file): string
    {
        if ($offer->image) {
            $this->fileService->delete($offer->image);
        }

        $url = $this->fileService->upload($file, 'offers');
        
        $offer->update(['image' => $url]);

        return $url;
    }

    public function deleteOffer(Offer $offer): bool
    {
        return $offer->delete();
    }
}
