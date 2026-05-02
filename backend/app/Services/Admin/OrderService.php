<?php

namespace App\Services\Admin;

use App\Actions\Admin\Order\UpdateOrderStatusAction;
use App\Models\Order;
use Illuminate\Support\Collection;

class OrderService
{
    protected $updateStatusAction;

    public function __construct(UpdateOrderStatusAction $updateStatusAction)
    {
        $this->updateStatusAction = $updateStatusAction;
    }

    public function getAllOrders(): Collection
    {
        return Order::with(['user', 'items.product', 'logs'])->latest()->get();
    }

    public function getOrderDetails(Order $order): Order
    {
        return $order->load(['user', 'items.product', 'logs']);
    }

    public function updateOrderStatus(Order $order, array $data): Order
    {
        return $this->updateStatusAction->execute($order, $data);
    }
}
