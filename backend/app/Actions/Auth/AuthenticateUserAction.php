<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthenticateUserAction
{
    protected $syncFcmToken;

    public function __construct(SyncFcmTokenAction $syncFcmToken)
    {
        $this->syncFcmToken = $syncFcmToken;
    }

    public function execute(string $phone, string $password, ?string $fcmToken = null): array
    {
        $user = User::where('phone', $phone)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'phone' => ['Invalid credentials.'],
            ]);
        }

        $this->syncFcmToken->execute($user, $fcmToken);

        $token = $user->createToken('auth_token')->plainTextToken;

        return [
            'user' => $user,
            'token' => $token
        ];
    }
}
