<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class FileService
{
    /**
     * Upload a file to a specific directory in public disk.
     *
     * @param UploadedFile $file
     * @param string $directory
     * @return string Full URL of the uploaded file
     */
    public function upload(UploadedFile $file, string $directory): string
    {
        $path = $file->store($directory, 'public');
        $url = Storage::url($path);
        
        // Following the project pattern of prefixing with /api if needed
        // Many controllers use config('app.url') . '/api' . Storage::url($path)
        $baseUrl = config('app.url');
        
        // Ensure we don't double up on /api if Storage::url already includes it
        // Or if the pattern requires it explicitly
        return $baseUrl . '/api' . $url;
    }

    /**
     * Delete a file from public disk.
     *
     * @param string|null $url
     * @return bool
     */
    public function delete(?string $url): bool
    {
        if (!$url) {
            return false;
        }

        // Extract relative path from URL
        // Example: http://localhost:8000/api/storage/avatars/xyz.jpg -> avatars/xyz.jpg
        $path = str_replace(config('app.url') . '/api/storage/', '', $url);
        
        if (Storage::disk('public')->exists($path)) {
            return Storage::disk('public')->delete($path);
        }

        return false;
    }
}
