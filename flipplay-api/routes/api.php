<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\RatingController;
use App\Http\Controllers\StudioMediaController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->parameters(['media' => 'media'])
    ->only(['index', 'show']);

Route::middleware('auth:api')->group(function () {
    Route::get('ratings', [RatingController::class, 'index']);
    Route::post('ratings', [RatingController::class, 'store']);
    Route::patch('ratings/{id}', [RatingController::class, 'update'])->whereNumber('id');
    Route::delete('ratings/{id}', [RatingController::class, 'destroy'])->whereNumber('id');

    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    Route::get('collection', [CollectionController::class, 'index']);
    Route::post('collection', [CollectionController::class, 'store']);
    Route::delete('collection/{media}', [CollectionController::class, 'destroy']);

    Route::middleware('role:creator')->prefix('studio')->group(function () {
        Route::apiResource('media', StudioMediaController::class)
            ->parameters(['media' => 'media'])
            ->names('studio.media');
    });
});
