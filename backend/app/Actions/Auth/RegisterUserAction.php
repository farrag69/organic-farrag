<?php

namespace App\Actions\Auth;

use App\Models\User;
use App\Services\UserNotificationDispatcher;
use App\Support\NotificationText;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class RegisterUserAction
{
    protected $syncFcmToken;
    protected $notifications;

    public function __construct(SyncFcmTokenAction $syncFcmToken, UserNotificationDispatcher $notifications)
    {
        $this->syncFcmToken = $syncFcmToken;
        $this->notifications = $notifications;
    }

    public function execute(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $fullName = trim(($data['first_name'] ?? '') . ' ' . ($data['last_name'] ?? ''));

            $user = User::create([
                'first_name' => $data['first_name'] ?? null,
                'last_name'  => $data['last_name'] ?? null,
                'name'       => $fullName ?: ($data['name'] ?? null),
                'email'      => $data['email'] ?? null,
                'phone'      => $data['phone'],
                'password'   => Hash::make($data['password']),
            ]);

            $this->syncFcmToken->execute($user, $data['fcm_token'] ?? null);

            $token = $user->createToken('auth_token')->plainTextToken;

            $payload = NotificationText::welcome($user);
            $this->notifications->send($user, $payload['title'], $payload['message'], $payload);

            return [
                'user' => $user,
                'token' => $token
            ];
        });
    }
}
