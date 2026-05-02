<?php

namespace App\Actions\Admin\Category;

use App\Models\Category;
use App\Services\FileService;

class UpdateCategoryAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(Category $category, array $data, $iconFile = null): Category
    {
        if ($iconFile) {
            if ($category->icon) {
                $this->fileService->delete($category->icon);
            }
            $data['icon'] = $this->fileService->upload($iconFile, 'categories');
        }

        $category->update($data);

        return $category;
    }
}
