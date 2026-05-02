<?php

namespace App\Actions\Favorite;

use App\Models\User;

class ToggleFavoriteAction
{
    public function execute(User $user, int $productId): string
    {
        $favorite = $user->favorites()->where('product_id', $productId)->first();

        if ($favorite) {
            $favorite->delete();
            return 'removed';
        }

        $user->favorites()->create(['product_id' => $productId]);
        return 'added';
    }
}
