<?php

namespace App\Http\Requests\Notification;

use Illuminate\Foundation\Http\FormRequest;

class BroadcastNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'   => 'required|string',
            'message' => 'required|string',
            'type'    => 'nullable|string',
            'url'     => 'nullable|string',
            'phone'   => 'nullable|string',
        ];
    }
}
