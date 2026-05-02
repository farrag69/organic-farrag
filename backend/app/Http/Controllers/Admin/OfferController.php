<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ApiController;
use App\Models\Offer;
use Illuminate\Http\Request;
use App\Services\Admin\OfferService;

use App\Http\Requests\Admin\Offer\StoreOfferRequest;
use App\Http\Requests\Admin\Offer\UpdateOfferRequest;

class OfferController extends ApiController
{
    protected $offerService;

    public function __construct(OfferService $offerService)
    {
        $this->offerService = $offerService;
    }

    public function index()
    {
        return $this->offerService->getAllOffers();
    }

    public function publicIndex()
    {
        return $this->offerService->getActiveOffers();
    }

    public function store(StoreOfferRequest $request)
    {
        $offer = $this->offerService->createOffer($request->validated());

        return response()->json($offer, 201);
    }

    public function update(UpdateOfferRequest $request, Offer $offer)
    {
        $offer = $this->offerService->updateOffer($offer, $request->validated());

        return response()->json($offer);
    }

    public function uploadBanner(Request $request, Offer $offer)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $url = $this->offerService->uploadBanner($offer, $request->file('image'));

        return response()->json(['image' => $url, 'offer' => $offer]);
    }

    public function destroy(Offer $offer)
    {
        $this->offerService->deleteOffer($offer);
        return response()->json(['message' => 'Offer deleted successfully']);
    }
}
