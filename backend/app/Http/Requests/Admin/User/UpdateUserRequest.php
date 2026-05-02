<?php

namespace App\Http\Requests\Admin\User;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'  => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|unique:users,phone,' . $this->route('user')->id,
            'role'  => 'sometimes|in:user,admin,order_admin,product_manager,offers_manager',
        ];
    }
}
