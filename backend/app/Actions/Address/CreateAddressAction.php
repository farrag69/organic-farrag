<?php

namespace App\Actions\Address;

use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Support\Facades\DB;

class CreateAddressAction
{
    public function execute(User $user, array $data): UserAddress
    {
        return DB::transaction(function () use ($user, $data) {
            if ($data['is_default'] ?? false) {
                $user->addresses()->update(['is_default' => false]);
            }

            return $user->addresses()->create($data);
        });
    }
}
