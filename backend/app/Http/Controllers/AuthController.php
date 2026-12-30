<?php
namespace App\Http\Controllers;
use App\Services\CatalogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller {
    public function csrf(Request $r) { return response()->json(['token'=>$r->session()->token()])->header('Cache-Control','no-store'); }
    public function login(Request $r,CatalogService $cms) {
        $d=$r->validate(['email'=>'required|email|max:254','password'=>'required|string|max:256']);
        if(!Auth::attempt(['email'=>strtolower(trim($d['email'])),'password'=>$d['password']])){
            abort(422,'Invalid email or password.');
        }
        if(!$cms->role($r->user())){
            Auth::logout();$r->session()->invalidate();$r->session()->regenerateToken();abort(403,'Your account does not have CMS access.');
        }
        $r->session()->regenerate();
        return response()->json(['user'=>['email'=>$r->user()->email,'role'=>$cms->role($r->user())]])->header('Cache-Control','no-store');
    }
    public function logout(Request $r) {
        Auth::guard('web')->logout();$r->session()->invalidate();$r->session()->regenerateToken();Auth::forgetGuards();
        return response()->json(['success'=>true]);
    }
}
