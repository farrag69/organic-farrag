<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\FavoriteService;

use App\Http\Requests\Favorite\ToggleFavoriteRequest;

use App\Http\Resources\ProductResource;

class FavoriteController extends ApiController
{
    protected $favoriteService;

    public function __construct(FavoriteService $favoriteService)
    {
        $this->favoriteService = $favoriteService;
    }

    public function index(Request $request)
    {
        $products = $this->favoriteService->getUserFavoriteProducts($request->user());
        return $this->sendResponse(ProductResource::collection($products), 'Favorite products retrieved successfully.');
    }

    public function toggle(ToggleFavoriteRequest $request)
    {
        $status = $this->favoriteService->toggleFavorite($request->user(), $request->product_id);

        $message = $status === 'added' ? 'Added to favorites' : 'Removed from favorites';

        return $this->sendResponse(['status' => $status], $message);
    }
}
