<?php

namespace App\Actions\Admin\Product;

use App\Models\Product;
use App\Services\FileService;

class UpdateProductAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(Product $product, array $data, $imageFile = null): Product
    {
        if ($imageFile) {
            if ($product->image) {
                $this->fileService->delete($product->image);
            }
            $data['image'] = $this->fileService->upload($imageFile, 'products');
        }

        $product->update($data);

        return $product->load('category');
    }
}
