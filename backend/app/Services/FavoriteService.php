<?php

namespace App\Services;

use App\Actions\Favorite\ToggleFavoriteAction;
use App\Models\User;
use Illuminate\Support\Collection;

class FavoriteService
{
    protected $toggleAction;

    public function __construct(ToggleFavoriteAction $toggleAction)
    {
        $this->toggleAction = $toggleAction;
    }

    public function getUserFavoriteProducts(User $user): Collection
    {
        return $user->favorites()->with('product')->latest()->get()->pluck('product');
    }

    public function toggleFavorite(User $user, int $productId): string
    {
        return $this->toggleAction->execute($user, $productId);
    }
}
