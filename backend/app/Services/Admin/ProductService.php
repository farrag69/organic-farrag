<?php

namespace App\Services\Admin;

use App\Actions\Admin\Product\CreateProductAction;
use App\Actions\Admin\Product\UpdateProductAction;
use App\Models\Product;
use Illuminate\Support\Collection;
use App\Services\FileService;

class ProductService
{
    protected $createAction;
    protected $updateAction;
    protected $fileService;

    public function __construct(CreateProductAction $createAction, UpdateProductAction $updateAction, FileService $fileService)
    {
        $this->createAction = $createAction;
        $this->updateAction = $updateAction;
        $this->fileService = $fileService;
    }

    public function getAllProducts(): Collection
    {
        return Product::with('category')->latest()->get();
    }

    public function createProduct(array $data, $imageFile = null): Product
    {
        return $this->createAction->execute($data, $imageFile);
    }

    public function updateProduct(Product $product, array $data, $imageFile = null): Product
    {
        return $this->updateAction->execute($product, $data, $imageFile);
    }

    public function uploadImage(Product $product, $file): string
    {
        if ($product->image) {
            $this->fileService->delete($product->image);
        }

        $url = $this->fileService->upload($file, 'products');
        $product->update(['image' => $url]);

        return $url;
    }

    public function deleteProduct(Product $product): bool
    {
        return $product->delete();
    }
}
