<?php

namespace App\Support;

use App\Models\Order;
use App\Models\User;

class NotificationText
{
    public static function language(?User $user): string
    {
        return $user?->language === 'ar' ? 'ar' : 'en';
    }

    public static function welcome(User $user): array
    {
        return self::language($user) === 'ar'
            ? ['title' => 'مرحباً بك في أورجانيك', 'message' => 'شكراً لانضمامك إلينا. نتمنى لك تجربة تسوق رائعة.', 'type' => 'promo']
            : ['title' => 'Welcome to Organic', 'message' => 'Thanks for joining us. We hope you enjoy shopping with us.', 'type' => 'promo'];
    }

    public static function welcomeBack(User $user): array
    {
        return self::language($user) === 'ar'
            ? ['title' => 'مرحباً بعودتك', 'message' => 'تم تسجيل دخولك بنجاح إلى أورجانيك.', 'type' => 'info']
            : ['title' => 'Welcome back', 'message' => 'You have successfully logged in to Organic.', 'type' => 'info'];
    }

    public static function profileUpdated(User $user): array
    {
        return self::language($user) === 'ar'
            ? ['title' => 'تم تحديث الحساب', 'message' => 'تم تحديث بيانات ملفك الشخصي بنجاح.', 'type' => 'info', 'action_url' => '/profile']
            : ['title' => 'Account updated', 'message' => 'Your profile information was updated successfully.', 'type' => 'info', 'action_url' => '/profile'];
    }

    public static function languageUpdated(User $user): array
    {
        return self::language($user) === 'ar'
            ? ['title' => 'تم تحديث اللغة', 'message' => 'تم حفظ تفضيل اللغة الخاص بك بنجاح.', 'type' => 'info', 'action_url' => '/profile']
            : ['title' => 'Language updated', 'message' => 'Your language preference was saved successfully.', 'type' => 'info', 'action_url' => '/profile'];
    }

    public static function passwordUpdated(User $user): array
    {
        return self::language($user) === 'ar'
            ? ['title' => 'تم تحديث كلمة المرور', 'message' => 'تم تغيير كلمة المرور الخاصة بك بنجاح.', 'type' => 'info', 'action_url' => '/profile']
            : ['title' => 'Password updated', 'message' => 'Your password was changed successfully.', 'type' => 'info', 'action_url' => '/profile'];
    }

    public static function adminNewOrder(User $admin, Order $order, User $customer): array
    {
        $customerName = $customer->name ?: trim(($customer->first_name ?? '') . ' ' . ($customer->last_name ?? '')) ?: $customer->phone;

        return self::language($admin) === 'ar'
            ? [
                'title' => 'طلب جديد',
                'message' => "تم إنشاء طلب جديد رقم #{$order->id} بواسطة {$customerName}.",
                'type' => 'order',
                'action_url' => '/admin/orders',
            ]
            : [
                'title' => 'New order received',
                'message' => "Order #{$order->id} was placed by {$customerName}.",
                'type' => 'order',
                'action_url' => '/admin/orders',
            ];
    }

    public static function orderStatusUpdated(User $user, Order $order, string $status): array
    {
        $lang = self::language($user);

        $messages = [
            'pending' => [
                'en' => "Your order #{$order->id} is pending confirmation.",
                'ar' => "طلبك رقم #{$order->id} في انتظار التأكيد.",
            ],
            'processing' => [
                'en' => "Your order #{$order->id} is being processed.",
                'ar' => "طلبك رقم #{$order->id} جاري تجهيزه.",
            ],
            'shipped' => [
                'en' => "Your order #{$order->id} has been shipped.",
                'ar' => "تم شحن طلبك رقم #{$order->id}.",
            ],
            'out_for_delivery' => [
                'en' => "Your order #{$order->id} is out for delivery.",
                'ar' => "طلبك رقم #{$order->id} في الطريق إليك.",
            ],
            'delivered' => [
                'en' => "Your order #{$order->id} has been delivered.",
                'ar' => "تم توصيل طلبك رقم #{$order->id}.",
            ],
            'cancelled' => [
                'en' => "Your order #{$order->id} has been cancelled.",
                'ar' => "تم إلغاء طلبك رقم #{$order->id}.",
            ],
        ];

        return [
            'title' => $lang === 'ar' ? 'تحديث الطلب' : 'Order update',
            'message' => $messages[$status][$lang] ?? ($lang === 'ar' ? "تم تحديث حالة طلبك رقم #{$order->id}." : "Your order #{$order->id} status was updated."),
            'type' => 'order_update',
            'action_url' => '/profile',
        ];
    }
}
