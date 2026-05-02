<?php

namespace App\Actions\Notification;

use App\Models\User;
use App\Models\AppNotification;
use App\Services\FcmService;
use Illuminate\Support\Facades\DB;

class BroadcastNotificationAction
{
    protected $fcmService;

    public function __construct(FcmService $fcmService)
    {
        $this->fcmService = $fcmService;
    }

    public function execute(array $data): int
    {
        $query = User::query();

        if (!empty($data['phone'])) {
            $query->where('phone', 'LIKE', '%' . $data['phone'] . '%');
        }

        $users = $query->get();

        if ($users->isEmpty() && !empty($data['phone'])) {
             throw new \Exception("No user found with phone matching: " . $data['phone']);
        }

        foreach ($users as $user) {
            // In-app
            AppNotification::create([
                'user_id' => $user->id,
                'title' => $data['title'],
                'message' => $data['message'],
                'type' => $data['type'] ?? 'promo',
                'action_url' => $data['url'] ?? null,
            ]);

            // Push
            try {
                $this->fcmService->sendToUser($user, $data['title'], $data['message'], ['url' => $data['url'] ?? null]);
            } catch (\Exception $e) {
                // Silently fail if FCM fails
            }
        }

        return $users->count();
    }
}
