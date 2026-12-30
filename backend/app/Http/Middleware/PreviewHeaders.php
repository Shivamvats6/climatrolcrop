<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
class PreviewHeaders {
    public function handle(Request $request,Closure $next){
        $response=$next($request);
        $response->headers->set('X-Content-Type-Options','nosniff');
        $response->headers->set('X-Robots-Tag','noindex, nofollow');
        $response->headers->set('Referrer-Policy','same-origin');
        if($request->is('api/*'))$response->headers->set('Cache-Control','no-store, private');
        return $response;
    }
}
