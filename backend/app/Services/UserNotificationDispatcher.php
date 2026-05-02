<?php

namespace App\Services;

use App\Models\AppNotification;
use App\Models\User;

class UserNotificationDispatcher
{
    public function __construct(protected FcmService $fcmService)
    {
    }

    public function send(User $user, string $title, string $message, array $options = []): void
    {
        AppNotification::create([
            'user_id'    => $user->id,
            'title'      => $title,
            'message'    => $message,
            'type'       => $options['type'] ?? 'info',
            'action_url' => $options['action_url'] ?? null,
        ]);

        try {
            $pushData = array_merge(
                ['url' => $options['action_url'] ?? null],
                $options['push_data'] ?? []
            );

            $this->fcmService->sendToUser($user, $title, $message, array_filter($pushData, fn ($value) => $value !== null));
        } catch (\Throwable $e) {
            // Keep the user flow working even if push delivery fails.
        }
    }
}
