<?php

namespace App\Actions\Admin\Category;

use App\Models\Category;
use App\Services\FileService;

class CreateCategoryAction
{
    protected $fileService;

    public function __construct(FileService $fileService)
    {
        $this->fileService = $fileService;
    }

    public function execute(array $data, $iconFile = null): Category
    {
        if ($iconFile) {
            $data['icon'] = $this->fileService->upload($iconFile, 'categories');
        }

        return Category::create($data);
    }
}
