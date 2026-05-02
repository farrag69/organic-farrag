<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Product;
use App\Models\Category;
use App\Models\Order;
use App\Models\User;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\AddressController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\Admin\OfferController as AdminOfferController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Resources\ProductResource;
use App\Services\UserNotificationDispatcher;
use App\Support\NotificationText;

/*
|--------------------------------------------------------------------------
| Public Auth Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::get('/categories', fn() => Category::all());
Route::get('/products', fn() => ProductResource::collection(Product::with(['category', 'offers'])->get()));
Route::get('/offers', [AdminOfferController::class, 'publicIndex']);
Route::get('/settings/legal', [SettingController::class, 'legal']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Sanctum Token Auth)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth actions
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/logout-all', [AuthController::class, 'logoutAll']);
    Route::get('/user', fn(Request $r) => new \App\Http\Resources\UserResource($r->user()));
    Route::patch('/user', [AuthController::class, 'updateProfile']);
    Route::post('/user/avatar', [AuthController::class, 'uploadAvatar']);
    Route::delete('/user/avatar', [AuthController::class, 'deleteAvatar']);
    Route::post('/user/change-password', [AuthController::class, 'changePassword']);

    // Orders
    Route::get('/orders', function (Request $request) {
        return $request->user()->orders()->with('items.product')->latest()->get();
    });
    Route::post('/orders', function (Request $request, UserNotificationDispatcher $notifications) {
        $validated = $request->validate([
            'total'              => 'required|numeric',
            'subtotal'           => 'required|numeric',
            'delivery_charge'    => 'required|numeric',
            'delivery_time_slot' => 'nullable|string',
            'delivery_location'  => 'nullable|string',
            'payment_method'     => 'required|string',
            'items'              => 'required|array',
            'items.*.id'         => 'required|exists:products,id',
            'items.*.quantity'   => 'required|integer|min:1',
            'items.*.price'      => 'required|numeric',
        ]);

        $order = Order::create([
            'user_id'            => $request->user()->id,
            'subtotal'           => $validated['subtotal'],
            'delivery_charge'    => $validated['delivery_charge'],
            'total'              => $validated['total'],
            'delivery_time_slot' => $validated['delivery_time_slot'],
            'delivery_location'  => $validated['delivery_location'],
            'payment_method'     => $validated['payment_method'],
            'status'             => 'pending',
        ]);

        foreach ($validated['items'] as $item) {
            $order->items()->create([
                'product_id' => $item['id'],
                'quantity'   => $item['quantity'],
                'price'      => $item['price'],
            ]);
        }
        
        $customer = $request->user()->fresh();
        $admins = User::whereIn('role', ['admin', 'order_admin', 'product_manager', 'offers_manager'])->get();
        foreach ($admins as $admin) {
            /** @var User $admin */
            $payload = NotificationText::adminNewOrder($admin, $order, $customer);
            $payload['push_data'] = ['order_id' => (string) $order->id];
            $notifications->send($admin, $payload['title'], $payload['message'], $payload);
        }

        return response()->json(['message' => 'Order created successfully', 'order' => $order], 201);
    });

    // Addresses
    Route::get('/addresses', [AddressController::class, 'index']);
    Route::post('/addresses', [AddressController::class, 'store']);
    Route::put('/addresses/{address}', [AddressController::class, 'update']);
    Route::delete('/addresses/{address}', [AddressController::class, 'destroy']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);


    // Favorites
    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites/toggle', [FavoriteController::class, 'toggle']);
});

/*
|--------------------------------------------------------------------------
| Admin Routes (Sanctum + Admin Role)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // Stats (Dashboard Home) - Restricted to Full Admin for now
    Route::get('stats', function () {
        return response()->json([
            'products'       => Product::count(),
            'categories'     => Category::count(),
            'orders'         => Order::count(),
            'users'          => User::count(),
            'revenue'        => Order::where('status', '!=', 'cancelled')->sum('total'),
            'pending_orders' => Order::where('status', 'pending')->count(),
        ]);
    })->middleware('admin');

    // Products & Categories (Admin or Product Manager)
    Route::middleware('admin:product_manager')->group(function() {
        Route::apiResource('products',   AdminProductController::class);
        Route::post('products/{product}/upload', [AdminProductController::class, 'uploadImage']);
        Route::apiResource('categories', AdminCategoryController::class);
        Route::post('categories/{category}/upload', [AdminCategoryController::class, 'uploadIcon']);
    });

    // Orders (Admin or Order Admin)
    Route::middleware('admin:order_admin')->group(function() {
        Route::get   ('orders',          [AdminOrderController::class, 'index']);
        Route::get   ('orders/{order}',  [AdminOrderController::class, 'show']);
        Route::patch ('orders/{order}',  [AdminOrderController::class, 'update']);
    });

    // Offers (Admin or Offers Manager)
    Route::middleware('admin:offers_manager')->group(function() {
        Route::apiResource('offers',     App\Http\Controllers\Admin\OfferController::class);
        Route::post('offers/{offer}/upload', [App\Http\Controllers\Admin\OfferController::class, 'uploadBanner']);
    });

    // Broadcast Notifications (Admin only)
    Route::post('notifications/broadcast', [NotificationController::class, 'broadcast']);

    // User Management (Full Admin only)
    Route::middleware('admin')->group(function() {
        Route::get   ('users',           [AdminUserController::class, 'index']);
        Route::delete('users/{user}',    [AdminUserController::class, 'destroy']);
        Route::patch ('users/{user}',    [AdminUserController::class, 'update']);
        Route::post  ('settings',        [SettingController::class, 'update']);
    });

});
