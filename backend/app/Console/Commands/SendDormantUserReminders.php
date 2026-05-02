<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\Order;
use App\Services\FcmService;
use Carbon\Carbon;

class SendDormantUserReminders extends Command
{
    protected $signature = 'app:send-dormant-user-reminders';
    protected $description = 'Send push notifications to users who haven\'t placed an order in the last 7 days';

    public function handle()
    {
        $oneWeekAgo = Carbon::now()->subDays(7);

        // Find users who haven't ordered in a week
        $users = User::whereHas('fcmTokens')
            ->where(function($query) use ($oneWeekAgo) {
                $query->whereDoesntHave('orders')
                      ->where('created_at', '<', $oneWeekAgo);
            })
            ->orWhereHas('orders', function($query) use ($oneWeekAgo) {
                $query->where('created_at', '<', $oneWeekAgo);
            })
            ->get();

        $fcm = new FcmService();
        $count = 0;

        foreach ($users as $user) {
            // Check if their LAST order was truly more than 7 days ago
            $lastOrder = $user->orders()->latest()->first();
            if ($lastOrder && $lastOrder->created_at->isAfter($oneWeekAgo)) {
                continue;
            }

            $fcm->sendToUser(
                $user,
                'We miss you! 🍎',
                'It\'s been a week since your last visit. Check out our fresh new arrivals!',
                ['url' => '/products?deals=true']
            );
            $count++;
        }

        $this->info("Sent {$count} reminders to dormant users.");
    }
}
