<?php

namespace App\Services;

use App\Actions\Address\CreateAddressAction;
use App\Actions\Address\UpdateAddressAction;
use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Support\Collection;

class AddressService
{
    protected $createAction;
    protected $updateAction;

    public function __construct(CreateAddressAction $createAction, UpdateAddressAction $updateAction)
    {
        $this->createAction = $createAction;
        $this->updateAction = $updateAction;
    }

    public function getUserAddresses(User $user): Collection
    {
        return $user->addresses;
    }

    public function createAddress(User $user, array $data): UserAddress
    {
        return $this->createAction->execute($user, $data);
    }

    public function updateAddress(User $user, UserAddress $address, array $data): UserAddress
    {
        return $this->updateAction->execute($user, $address, $data);
    }

    public function deleteAddress(UserAddress $address): bool
    {
        return $address->delete();
    }
}
