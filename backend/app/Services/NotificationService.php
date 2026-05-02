<?php

namespace App\Services;

use App\Actions\Notification\BroadcastNotificationAction;
use App\Models\User;
use App\Models\AppNotification;
use Illuminate\Support\Collection;

class NotificationService
{
    protected $broadcastAction;

    public function __construct(BroadcastNotificationAction $broadcastAction)
    {
        $this->broadcastAction = $broadcastAction;
    }

    public function getUserNotifications(User $user): Collection
    {
        return $user->notifications()->latest()->get();
    }

    public function markAsRead(AppNotification $notification): void
    {
        $notification->update(['read' => true]);
    }

    public function markAllAsRead(User $user): void
    {
        $user->notifications()->update(['read' => true]);
    }

    public function broadcast(array $data): int
    {
        return $this->broadcastAction->execute($data);
    }
}
