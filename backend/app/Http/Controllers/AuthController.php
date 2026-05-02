<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\AuthService;
use App\Services\FileService;
use App\Services\UserNotificationDispatcher;
use App\Support\NotificationText;

use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Requests\Auth\ChangePasswordRequest;

use App\Http\Requests\Auth\UploadAvatarRequest;

use App\Http\Resources\UserResource;

class AuthController extends ApiController
{
    protected $authService;
    protected $fileService;
    protected $notifications;

    public function __construct(AuthService $authService, FileService $fileService, UserNotificationDispatcher $notifications)
    {
        $this->authService = $authService;
        $this->fileService = $fileService;
        $this->notifications = $notifications;
    }

    public function register(RegisterRequest $request)
    {
        $result = $this->authService->register($request->validated());

        return $this->sendResponse([
            'user'  => new UserResource($result['user']),
            'token' => $result['token']
        ], 'User registered successfully.', 201);
    }

    public function login(LoginRequest $request)
    {
        $result = $this->authService->login(
            $request->phone, 
            $request->password, 
            $request->fcm_token
        );

        $payload = NotificationText::welcomeBack($result['user']);
        $this->notifications->send($result['user'], $payload['title'], $payload['message'], $payload);

        return $this->sendResponse([
            'user'  => new UserResource($result['user']),
            'token' => $result['token']
        ], 'User logged in successfully.');
    }

    public function logout(Request $request)
    {
        if ($request->has('fcm_token')) {
            $request->user()->fcmTokens()->where('fcm_token', $request->fcm_token)->delete();
        }

        $request->user()->currentAccessToken()->delete();

        return $this->sendResponse([], 'Logged out successfully');
    }

    public function logoutAll(Request $request)
    {
        $user = $request->user();
        $user->tokens()->delete();
        $user->fcmTokens()->delete();

        return $this->sendResponse([], 'Logged out from all devices successfully');
    }

    public function updateProfile(UpdateProfileRequest $request)
    {
        $validated = $request->validated();
        $originalLanguage = $request->user()->language;
        $user = $this->authService->updateProfile($request->user(), $validated);

        $meaningfulFields = array_intersect_key($validated, array_flip(['first_name', 'last_name', 'email', 'phone', 'language']));
        if (empty($meaningfulFields)) {
            return $this->sendResponse(new UserResource($user), 'Profile updated successfully.');
        }

        $payload = array_key_exists('language', $validated) && $validated['language'] !== $originalLanguage
            ? NotificationText::languageUpdated($user)
            : NotificationText::profileUpdated($user);

        $this->notifications->send($user, $payload['title'], $payload['message'], $payload);

        return $this->sendResponse(new UserResource($user), 'Profile updated successfully.');
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        $success = $this->authService->changePassword(
            $request->user(),
            $request->current_password,
            $request->new_password
        );

        if (!$success) {
            return $this->sendError('Validation Error', ['current_password' => ['Current password is incorrect.']], 422);
        }

        return $this->sendResponse([], 'Password updated successfully.');
    }

    public function uploadAvatar(UploadAvatarRequest $request)
    {
        $user = $request->user();

        if ($request->hasFile('avatar')) {
            // Delete old avatar if exists
            if ($user->avatar) {
                $this->fileService->delete($user->avatar);
            }

            $fullUrl = $this->fileService->upload($request->file('avatar'), 'avatars');
            
            $user->update(['avatar' => $fullUrl]);
            
            return $this->sendResponse([
                'avatar' => $fullUrl,
                'user'   => new UserResource($user->fresh())
            ], 'Avatar uploaded successfully');
        }

        return $this->sendError('File Error', ['avatar' => ['No file provided']], 400);
    }

    public function deleteAvatar(Request $request)
    {
        $user = $request->user();

        if ($user->avatar) {
            $this->fileService->delete($user->avatar);
            $user->update(['avatar' => null]);
        }

        return $this->sendResponse([
            'user' => new UserResource($user->fresh())
        ], 'Avatar removed successfully');
    }
}
