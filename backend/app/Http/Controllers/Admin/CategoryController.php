<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\ApiController;
use App\Models\Category;
use Illuminate\Http\Request;

use App\Services\Admin\CategoryService;

use App\Http\Requests\Admin\Category\StoreCategoryRequest;
use App\Http\Requests\Admin\Category\UpdateCategoryRequest;

class CategoryController extends ApiController
{
    protected $categoryService;

    public function __construct(CategoryService $categoryService)
    {
        $this->categoryService = $categoryService;
    }

    public function index()
    {
        return $this->categoryService->getAllCategories();
    }

    public function store(StoreCategoryRequest $request)
    {
        $category = $this->categoryService->createCategory($request->validated(), $request->file('icon'));

        return response()->json($category, 201);
    }

    public function show(Category $category)
    {
        return $category->load('products');
    }

    public function update(UpdateCategoryRequest $request, Category $category)
    {
        $category = $this->categoryService->updateCategory($category, $request->validated(), $request->file('icon'));

        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        $this->categoryService->deleteCategory($category);
        return response()->json(['message' => 'Category deleted successfully']);
    }

    public function uploadIcon(Request $request, Category $category)
    {
        $request->validate([
            'icon' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $url = $this->categoryService->uploadIcon($category, $request->file('icon'));

        return response()->json(['icon' => $url, 'category' => $category]);
    }
}
