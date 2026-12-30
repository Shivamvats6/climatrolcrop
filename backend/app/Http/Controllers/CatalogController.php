<?php
namespace App\Http\Controllers;
use App\Models\{CatalogState,MediaUpload,Member,User};
use App\Services\CatalogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB,Storage};
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CatalogController extends Controller {
    public function __construct(private CatalogService $cms){}
    public function catalog(){ return response()->json($this->cms->publicData($this->cms->state()->data)); }
    public function admin(Request $r){ return response()->json($this->cms->adminData($r->user())); }
    public function save(Request $r){
        $role=$this->cms->requireRole($r->user());
        abort_if(strlen($r->getContent())>850000,413,'Request too large.');
        $d=$r->validate(['revision'=>'required|integer|min:1','patch'=>'required|array']);
        $keys=array_keys($d['patch']);abort_if(!$keys||array_diff($keys,CatalogService::ROLES[$role]),403,'Your permissions do not allow this update.');
        $s=$this->cms->state();abort_if($s->revision!==((int)$d['revision']),409,'Another edit was saved. Refresh before retrying.');
        $next=$this->cms->validateCatalog(array_replace($s->data,$d['patch']));
        $count=CatalogState::where('id',1)->where('revision',$s->revision)->update(['data'=>json_encode($next,JSON_THROW_ON_ERROR),'revision'=>$s->revision+1,'updated_at'=>CatalogService::ms()]);
        abort_unless($count,409,'Another edit was saved. Refresh before retrying.');
        $this->cms->audit($r->user(),'Updated '.implode(', ',$keys).'.');
        return $this->admin($r);
    }
    public function upload(Request $r){
        $this->cms->requireRole($r->user(),['admin','editor']);
        $body=$r->getContent();$size=strlen($body);
        abort_if(!$size||$size>819200,422,'Upload a PNG, JPEG or WebP up to 800 KB.');
        $declared=$r->header('Content-Type');
        $actual=(new \finfo(FILEINFO_MIME_TYPE))->buffer($body);
        abort_unless(in_array($declared,['image/png','image/jpeg','image/webp'],true)&&$actual===$declared&&@getimagesizefromstring($body),422,'File does not match its image type.');
        $s=$this->cms->state();abort_if(count($s->data['media'])>=60,422,'Maximum 60 uploads.');
        $id='media-'.Str::uuid();$name=mb_substr(trim(rawurldecode($r->header('X-File-Name','Image'))),0,180)?:'Image';
        abort_unless(Storage::disk('local')->put('cms/'.$id,$body),500,'Image could not be stored.');
        try{MediaUpload::create(['id'=>$id,'name'=>$name,'size'=>$size,'type'=>$actual,'created_at'=>CatalogService::ms()]);}
        catch(\Throwable $e){Storage::disk('local')->delete('cms/'.$id);throw $e;}
        return response()->json(['id'=>$id,'name'=>$name,'size'=>$size,'type'=>$actual],201);
    }
    public function media(Request $r,string $id){
        $s=$this->cms->state();
        $list=in_array($this->cms->role($r->user()),['admin','editor'],true)?$s->data['media']:$this->cms->publicData($s->data)['media'];
        $entry=collect($list)->firstWhere('id',$id);
        abort_unless($entry && Storage::disk('local')->exists('cms/'.$id),404,'Image not found.');
        return response()->file(Storage::disk('local')->path('cms/'.$id),['Content-Type'=>$entry['type'],'Cache-Control'=>'private, max-age=60','X-Content-Type-Options'=>'nosniff']);
    }
    public function member(Request $r){
        $this->cms->requireRole($r->user(),['admin']);
        $d=$r->validate(['email'=>'required|email|max:254','role'=>['required',Rule::in(['editor','sales','seo','remove'])]]);
        $email=strtolower(trim($d['email']));
        abort_if(User::where('email',$email)->where('is_owner',true)->exists()||$email===strtolower($r->user()->email),422,'Cannot change an owner account.');
        if($d['role']==='remove')Member::where('email',$email)->delete();
        else Member::updateOrCreate(['email'=>$email],['role'=>$d['role'],'created_at'=>CatalogService::ms()]);
        $this->cms->audit($r->user(),$d['role']==='remove'?'Team role removed.':'Team role configured.');
        return $this->admin($r);
    }
}
