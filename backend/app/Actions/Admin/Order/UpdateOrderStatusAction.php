<?php

namespace App\Actions\Admin\Order;

use App\Models\Order;
use App\Services\UserNotificationDispatcher;
use App\Support\NotificationText;
use Illuminate\Support\Facades\DB;

class UpdateOrderStatusAction
{
    protected $notifications;

    public function __construct(UserNotificationDispatcher $notifications)
    {
        $this->notifications = $notifications;
    }

    public function execute(Order $order, array $data): Order
    {
        $oldStatus = $order->status;
        $newStatus = $data['status'];

        if ($oldStatus === $newStatus) {
            return $order->load(['user', 'items.product', 'logs']);
        }

        // Define status ranks for "Forward Only" logic
        $ranks = [
            'pending'          => 1,
            'processing'       => 2,
            'shipped'          => 3,
            'out_for_delivery' => 4,
            'delivered'        => 5,
            'cancelled'        => 0, // Special case
        ];

        // 1. Prevent changes to terminal states
        if ($oldStatus === 'delivered' || $oldStatus === 'cancelled') {
            throw new \Exception("Cannot change status of an order that is already {$oldStatus}.");
        }

        // 2. Specific Cancellation Logic: Can only cancel if pending or processing
        if ($newStatus === 'cancelled') {
            if ($ranks[$oldStatus] >= $ranks['shipped']) {
                throw new \Exception("Cannot cancel an order that has already been shipped.");
            }
        } else {
            // 3. Prevent going backwards for other statuses
            if ($ranks[$newStatus] < $ranks[$oldStatus]) {
                throw new \Exception("Cannot move order status backwards from {$oldStatus} to {$newStatus}.");
            }
        }

        return DB::transaction(function () use ($order, $data, $oldStatus, $newStatus) {
            $order->update(['status' => $newStatus]);

            // Create log entry
            $order->logs()->create([
                'status'  => $newStatus,
                'comment' => $data['comment'] ?? "Status changed from {$oldStatus} to {$newStatus}",
            ]);

            $payload = NotificationText::orderStatusUpdated($order->user, $order, $newStatus);
            $payload['push_data'] = [
                'order_id' => (string) $order->id,
                'status'   => $newStatus,
            ];
            $this->notifications->send($order->user, $payload['title'], $payload['message'], $payload);

            return $order->load(['user', 'items.product', 'logs']);
        });
    }
}
