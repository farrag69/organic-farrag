<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\ApiController;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends ApiController
{
    /**
     * Get all settings or a specific one by key.
     */
    public function index(Request $request)
    {
        if ($request->has('key')) {
            $setting = Setting::where('key', $request->key)->first();
            return $this->sendResponse($setting, 'Setting retrieved successfully.');
        }

        $settings = Setting::all()->pluck('value', 'key');
        return $this->sendResponse($settings, 'Settings retrieved successfully.');
    }

    /**
     * Get specific legal settings (public).
     */
    public function legal()
    {
        $keys = ['privacy_policy', 'terms_of_service'];
        $settings = Setting::whereIn('key', $keys)->get()->pluck('value', 'key');
        
        return $this->sendResponse($settings, 'Legal settings retrieved successfully.');
    }

    /**
     * Update or create settings (admin only).
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable|string',
        ]);

        foreach ($validated['settings'] as $item) {
            Setting::updateOrCreate(
                ['key' => $item['key']],
                ['value' => $item['value']]
            );
        }

        return $this->sendResponse([], 'Settings updated successfully.');
    }
}
