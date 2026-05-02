<?php

namespace App\Services\Admin;

use App\Models\User;
use Illuminate\Support\Collection;

class UserService
{
    public function getAllUsers(): Collection
    {
        return User::withExists(['fcmTokens as fcm_token'])
            ->latest()
            ->get(['id', 'name', 'phone', 'role', 'created_at']);
    }

    public function getUserDetails(User $user): User
    {
        return $user->load('orders');
    }

    public function updateUser(User $user, array $data): User
    {
        $user->update($data);
        return $user;
    }

    public function deleteUser(User $user): bool
    {
        $user->tokens()->delete();
        return $user->delete();
    }
}
