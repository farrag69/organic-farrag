<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserAddress;
use App\Services\AddressService;

use App\Http\Requests\Address\AddressRequest;

class AddressController extends ApiController
{
    protected $addressService;

    public function __construct(AddressService $addressService)
    {
        $this->addressService = $addressService;
    }

    public function index(Request $request)
    {
        return $this->sendResponse($this->addressService->getUserAddresses($request->user()), 'Addresses retrieved successfully.');
    }

    public function store(AddressRequest $request)
    {
        $address = $this->addressService->createAddress($request->user(), $request->validated());

        return $this->sendResponse($address, 'Address created successfully.', 201);
    }

    public function update(AddressRequest $request, UserAddress $address)
    {
        if ($address->user_id !== $request->user()->id) {
            return $this->sendError('Unauthorized', [], 403);
        }

        $address = $this->addressService->updateAddress($request->user(), $address, $request->validated());

        return $this->sendResponse($address, 'Address updated successfully.');
    }

    public function destroy(Request $request, UserAddress $address)
    {
        if ($address->user_id !== $request->user()->id) {
            return $this->sendError('Unauthorized', [], 403);
        }

        $this->addressService->deleteAddress($address);

        return $this->sendResponse([], 'Address deleted successfully');
    }
}
