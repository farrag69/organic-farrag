<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\AppNotification;
use App\Models\User;
use App\Services\FcmService;

use App\Services\NotificationService;

use App\Http\Requests\Notification\BroadcastNotificationRequest;

class NotificationController extends ApiController
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function index(Request $request)
    {
        return $this->sendResponse($this->notificationService->getUserNotifications($request->user()), 'Notifications retrieved successfully.');
    }

    public function markAsRead(Request $request, AppNotification $notification)
    {
        if ($notification->user_id !== $request->user()->id) {
            return $this->sendError('Unauthorized', [], 403);
        }

        $this->notificationService->markAsRead($notification);

        return $this->sendResponse([], 'Notification marked as read.');
    }

    public function markAllAsRead(Request $request)
    {
        $this->notificationService->markAllAsRead($request->user());

        return $this->sendResponse([], 'All notifications marked as read.');
    }

    public function broadcast(BroadcastNotificationRequest $request)
    {
        $count = $this->notificationService->broadcast($request->validated());

        return $this->sendResponse([], 'Broadcast sent successfully to ' . $count . ' users.');
    }
}
