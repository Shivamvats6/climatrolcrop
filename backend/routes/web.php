<?php
use App\Http\Controllers\{AuthController,CatalogController,SubmissionController};
use Illuminate\Support\Facades\Route;

// Web middleware provides the session and CSRF protection for all SPA endpoints.
Route::prefix('api')->group(function(){
    Route::get('csrf',[AuthController::class,'csrf']);
    Route::post('login',[AuthController::class,'login'])->middleware('throttle:5,1');
    Route::post('logout',[AuthController::class,'logout']);
    Route::get('catalog',[CatalogController::class,'catalog']);
    Route::post('enquiries',[SubmissionController::class,'enquiry'])->middleware('throttle:5,1');
    Route::post('career/applications',[SubmissionController::class,'apply'])->middleware('throttle:3,1');
    Route::prefix('admin')->middleware('auth:sanctum')->group(function(){
        Route::get('state',[CatalogController::class,'admin']);
        Route::patch('state',[CatalogController::class,'save']);
        Route::post('media',[CatalogController::class,'upload'])->middleware('throttle:15,1');
        Route::post('members',[CatalogController::class,'member']);
        Route::patch('leads/{id}',[SubmissionController::class,'updateEnquiry'])->whereUuid('id');
        Route::patch('applications/{id}',[SubmissionController::class,'updateApplication'])->whereUuid('id');
        Route::get('applications/{id}/resume',[SubmissionController::class,'resume'])->whereUuid('id');
    });
});
Route::get('media/{id}',[CatalogController::class,'media'])->where('id','media-[a-f0-9-]{36}');
// Do not let the SPA fallback mask invalid API/media routes.
Route::any('api/{any}',fn()=>response()->json(['message'=>'API route not found.'],404))->where('any','.*');
Route::get('/{path?}',function(){
    $file=public_path('index.html');
    abort_unless(is_file($file),503,'Build the React frontend (npm run build), then copy frontend/dist to backend/public.');
    return response()->file($file,['Cache-Control'=>'no-store','X-Robots-Tag'=>'noindex, nofollow']);
})->where('path','^(?!api(?:/|$)|media(?:/|$)|assets(?:/|$)|storage(?:/|$)).*');
