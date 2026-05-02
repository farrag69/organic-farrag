<?php

namespace App\Actions\Auth;

use App\Models\User;

class SyncFcmTokenAction
{
    public function execute(User $user, ?string $fcmToken): void
    {
        if ($fcmToken) {
            // Ensure the token is not linked to any other user (unique constraint)
            \App\Models\UserFcmToken::where('fcm_token', $fcmToken)
                ->where('user_id', '!=', $user->id)
                ->delete();

            $user->fcmTokens()->updateOrCreate(['fcm_token' => $fcmToken]);
        }
    }
}
