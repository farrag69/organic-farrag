<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\ApiController;
use App\Models\Order;
use Illuminate\Http\Request;

use App\Services\Admin\OrderService;

use App\Http\Requests\Admin\Order\UpdateOrderRequest;

class OrderController extends ApiController
{
    protected $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    public function index()
    {
        return $this->orderService->getAllOrders();
    }

    public function show(Order $order)
    {
        return $this->orderService->getOrderDetails($order);
    }

    public function update(UpdateOrderRequest $request, Order $order)
    {
        $order = $this->orderService->updateOrderStatus($order, $request->validated());

        return response()->json($order);
    }
}
