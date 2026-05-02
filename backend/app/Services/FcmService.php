<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmService
{
    protected $credentialsPath;

    public function __construct()
    {
        $this->credentialsPath = base_path(env('FIREBASE_CREDENTIALS', 'storage/app/firebase-auth.json'));
    }

    public function sendPush($token, $title, $body, $data = [])
    {
        if (!file_exists($this->credentialsPath)) {
            Log::warning('FCM credentials file not found at ' . $this->credentialsPath);
            return false;
        }

        $accessToken = $this->getAccessToken();
        if (!$accessToken) return false;

        $projectId = json_decode(file_get_contents($this->credentialsPath), true)['project_id'];

        $response = Http::withToken($accessToken)->post("https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send", [
            'message' => [
                'token' => $token,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                ],
                'data' => array_map('strval', $data), // Data must be strings
                'webpush' => [
                    'fcm_options' => [
                        'link' => $data['url'] ?? '/'
                    ]
                ]
            ]
        ]);

        return $response->successful();
    }

    public function sendToUser($user, $title, $body, $data = [])
    {
        $tokens = $user->fcmTokens()
            ->pluck('fcm_token')
            ->filter()
            ->unique()
            ->values();

        if ($tokens->isEmpty()) {
            return false;
        }

        $sent = false;

        foreach ($tokens as $token) {
            $sent = $this->sendPush($token, $title, $body, $data) || $sent;
        }

        return $sent;
    }

    public function broadcast($tokens, $title, $body, $data = [])
    {
        foreach ($tokens as $token) {
            $this->sendPush($token, $title, $body, $data);
        }
    }

    public function sendToAdmins($title, $body, $data = [])
    {
        $adminRoles = ['admin', 'order_admin', 'product_manager', 'offers_manager'];
        
        $admins = \App\Models\User::whereIn('role', $adminRoles)->get();
        
        foreach ($admins as $admin) {
            $this->sendToUser($admin, $title, $body, $data);
        }
    }

    protected function getAccessToken()
    {
        // This requires google/auth package. I'll use a simplified version or suggest installation.
        // For now, I'll provide the logic assuming the library might be needed.
        try {
            $credentials = json_decode(file_get_contents($this->credentialsPath), true);
            $now = time();
            
            $header = $this->base64UrlEncode(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
            $payload = $this->base64UrlEncode(json_encode([
                'iss' => $credentials['client_email'],
                'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
                'aud' => 'https://oauth2.googleapis.com/token',
                'exp' => $now + 3600,
                'iat' => $now,
            ]));

            $signature = '';
            openssl_sign("$header.$payload", $signature, $credentials['private_key'], 'SHA256');
            $jwt = "$header.$payload." . $this->base64UrlEncode($signature);

            $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            return $response->json('access_token');
        } catch (\Exception $e) {
            Log::error('FCM Token Error: ' . $e->getMessage());
            return null;
        }
    }

    protected function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
