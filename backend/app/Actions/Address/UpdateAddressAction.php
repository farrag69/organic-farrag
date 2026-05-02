<?php

namespace App\Actions\Address;

use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Support\Facades\DB;

class UpdateAddressAction
{
    public function execute(User $user, UserAddress $address, array $data): UserAddress
    {
        return DB::transaction(function () use ($user, $address, $data) {
            if ($data['is_default'] ?? false) {
                $user->addresses()->where('id', '!=', $address->id)->update(['is_default' => false]);
            }

            $address->update($data);

            return $address->fresh();
        });
    }
}
