<?php

namespace App\Services\Admin;

use App\Actions\Admin\Category\CreateCategoryAction;
use App\Actions\Admin\Category\UpdateCategoryAction;
use App\Models\Category;
use Illuminate\Support\Collection;
use App\Services\FileService;

class CategoryService
{
    protected $createAction;
    protected $updateAction;
    protected $fileService;

    public function __construct(CreateCategoryAction $createAction, UpdateCategoryAction $updateAction, FileService $fileService)
    {
        $this->createAction = $createAction;
        $this->updateAction = $updateAction;
        $this->fileService = $fileService;
    }

    public function getAllCategories(): Collection
    {
        return Category::withCount('products')->latest()->get();
    }

    public function createCategory(array $data, $iconFile = null): Category
    {
        return $this->createAction->execute($data, $iconFile);
    }

    public function updateCategory(Category $category, array $data, $iconFile = null): Category
    {
        return $this->updateAction->execute($category, $data, $iconFile);
    }

    public function uploadIcon(Category $category, $file): string
    {
        if ($category->icon) {
            $this->fileService->delete($category->icon);
        }

        $url = $this->fileService->upload($file, 'categories');
        $category->update(['icon' => $url]);

        return $url;
    }

    public function deleteCategory(Category $category): bool
    {
        return $category->delete();
    }
}
