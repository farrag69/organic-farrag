<?php

namespace App\Actions\Admin\Product;

use App\Models\Product;
use App\Services\FileService;

class CreateProductAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(array $data, $imageFile = null): Product
    {
        if ($imageFile) {
            $data['image'] = $this->fileService->upload($imageFile, 'products');
        }

        return Product::create($data)->load('category');
    }
}
