<?php

namespace App\Services;

use App\Actions\Auth\RegisterUserAction;
use App\Actions\Auth\AuthenticateUserAction;
use App\Actions\Auth\SyncFcmTokenAction;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use App\Support\NotificationText;

class AuthService
{
    protected $registerAction;
    protected $authenticateAction;
    protected $syncFcmTokenAction;
    protected $notifications;

    public function __construct(
        RegisterUserAction $registerAction,
        AuthenticateUserAction $authenticateAction,
        SyncFcmTokenAction $syncFcmTokenAction,
        UserNotificationDispatcher $notifications
    ) {
        $this->registerAction = $registerAction;
        $this->authenticateAction = $authenticateAction;
        $this->syncFcmTokenAction = $syncFcmTokenAction;
        $this->notifications = $notifications;
    }

    public function register(array $data): array
    {
        return $this->registerAction->execute($data);
    }

    public function login(string $phone, string $password, ?string $fcmToken = null): array
    {
        return $this->authenticateAction->execute($phone, $password, $fcmToken);
    }

    public function updateProfile(User $user, array $data): User
    {
        $user->update(array_intersect_key($data, array_flip(['first_name', 'last_name', 'email', 'phone', 'language'])));

        if (isset($data['fcm_token'])) {
            $this->syncFcmTokenAction->execute($user, $data['fcm_token']);
        }

        // Keep the legacy 'name' field in sync
        $full = trim(($data['first_name'] ?? $user->first_name) . ' ' . ($data['last_name'] ?? $user->last_name));
        if ($full) {
            $user->update(['name' => $full]);
        }

        return $user->fresh();
    }

    public function changePassword(User $user, string $currentPassword, string $newPassword): bool
    {
        if (!Hash::check($currentPassword, $user->password)) {
            return false;
        }

        $user->update(['password' => Hash::make($newPassword)]);

        $payload = NotificationText::passwordUpdated($user);
        $this->notifications->send($user, $payload['title'], $payload['message'], $payload);

        return true;
    }
}
