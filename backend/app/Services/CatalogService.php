<?php
namespace App\Services;

use App\Models\{CatalogState,Enquiry,CareerApplication,Member,AuditEvent,MediaUpload,User};
use Illuminate\Support\Facades\{DB,Storage,Validator};
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CatalogService {
    public const ROLES = [
        'admin'=>['products','blogs','categories','media','seo','settings','gallery','careers'],
        'editor'=>['products','blogs','categories','media','gallery','careers'],
        'seo'=>['seo'], 'sales'=>[],
    ];
    public const BUILTINS = ['catalog-campaign.webp','hero-studio.webp','hero.webp','editorial.webp','products.webp','quote-detail.webp','service-motion.webp','logo-climetrol.webp','career-team.webp','photo-bottle-filler-floor.webp','photo-bottle-filler-three.webp','photo-bottle-filler-wall.webp','photo-bubbler-chiller.webp','photo-card-cold-rooms.webp','photo-card-deep-freezers.webp','photo-card-dispensers.webp','photo-card-mortuary.webp','photo-card-ro-uv.webp','photo-card-visi.webp','photo-card-water-coolers.webp','photo-cold-room-blog.webp','photo-cold-room-creative.webp','photo-cold-room-modular.webp','photo-cold-room-system.webp','photo-condensing-unit.webp','photo-engineering.webp','photo-fabrication-testing.webp','photo-cold-room-commissioning.webp','photo-cold-room-commissioning-wide.webp','photo-evaporator.webp','photo-exhibition-booth.webp','photo-exhibition-visitors.webp','photo-fountain-cropped.webp','photo-fountain-wall.webp','photo-freezer-single.webp','photo-freezer-three.webp','photo-mortuary-poster.webp','photo-range-banner.webp','photo-range-collage.webp','photo-range-promo.webp','photo-ro-uv-150.webp','photo-ro-uv-40-80.webp','photo-ro-uv-60-80.webp','photo-ro-uv-80-120.webp','photo-ro-uv-internal.webp','photo-visi-multi.webp','photo-visi-retail.webp','photo-visi-single.webp','photo-water-cooler-angle.webp','photo-water-cooler-front.webp','photo-water-cooler-range.webp','photo-water-cooler-ss150.webp','photo-water-dispenser-cabinet.webp'];
    public static function ms(): int { return (int) floor(microtime(true)*1000); }
    public function role(?User $u): ?string {
        if (!$u) return null;
        if ($u->is_owner) return 'admin';
        $r=Member::find(strtolower($u->email))?->role;
        return isset(self::ROLES[$r]) && $r!=='admin' ? $r : null;
    }
    public function requireRole(?User $u, ?array $allowed=null): string {
        abort_unless($u,401,'Please sign in.');
        $role=$this->role($u);
        abort_unless($role && (!$allowed || in_array($role,$allowed,true)),403,'Your account is not authorized for this operation.');
        return $role;
    }
    public function state(): CatalogState {
        $s=CatalogState::find(1);
        if (!$s) {
            $seed=json_decode(file_get_contents(database_path('data/catalog.json')),true,512,JSON_THROW_ON_ERROR);
            DB::table('cms_state')->insertOrIgnore(['id'=>1,'revision'=>1,'data'=>json_encode($seed,JSON_THROW_ON_ERROR),'updated_at'=>self::ms()]);
            $s=CatalogState::findOrFail(1);
        }
        return $s;
    }
    public function publicData(array $d): array {
        $out=[];
        foreach (['products','blogs','gallery','careers'] as $k) $out[$k]=array_values(array_filter($d[$k],fn($x)=>$x['status']==='Published'));
        $refs=array_merge(array_column($out['products'],'mediaId'),array_column($out['blogs'],'image'),array_column($out['gallery'],'image'));
        $out['media']=array_values(array_filter($d['media'],fn($m)=>in_array($m['id'],$refs,true)));
        $out['categories']=$d['categories'];
        $out['seo']=(object)$d['seo'];
        return $out;
    }
    public function leadRow(Enquiry $r): array {
        return ['id'=>$r->id,'name'=>$r->name,'email'=>$r->email,'company'=>$r->company,'phone'=>$r->phone,'city'=>$r->city,'product'=>$r->product,'details'=>$r->details,'status'=>$r->status,'notes'=>$r->notes,'createdAt'=>$r->created_at,'updatedAt'=>$r->updated_at,'revision'=>$r->revision,'sample'=>false];
    }
    public function applicationRow(CareerApplication $r): array {
        return ['id'=>$r->id,'name'=>$r->name,'email'=>$r->email,'phone'=>$r->phone,'roleId'=>$r->role_id,'roleTitle'=>$r->role_title,'experience'=>$r->experience,'message'=>$r->message,'resumeName'=>$r->resume_name,'status'=>$r->status,'notes'=>$r->notes,'createdAt'=>$r->created_at,'updatedAt'=>$r->updated_at,'revision'=>$r->revision];
    }
    public function adminData(User $u): array {
        $role=$this->requireRole($u);$s=$this->state();$d=$s->data;
        $data=$this->publicData($d);
        foreach(self::ROLES[$role] as $k) $data[$k]=$k==='seo'?(object)$d[$k]:$d[$k];
        $data['leads']=in_array($role,['admin','sales'],true)?Enquiry::orderByDesc('created_at')->limit(1000)->get()->map(fn($r)=>$this->leadRow($r))->all():[];
        $data['activity']=AuditEvent::orderByDesc('created_at')->limit(35)->get()->map(fn($r)=>['message'=>$r->message,'role'=>$r->role,'at'=>$r->created_at])->all();
        if($role==='admin'){
            $data['members']=Member::orderByDesc('created_at')->get(['email','role','created_at'])->all();
            $data['applications']=CareerApplication::orderByDesc('created_at')->limit(1000)->get()->map(fn($r)=>$this->applicationRow($r))->all();
        }
        return ['user'=>['email'=>$u->email,'role'=>$role],'revision'=>$s->revision,'updatedAt'=>$s->updated_at,'data'=>$data];
    }
    public function audit(?User $u,string $message): void {
        try { AuditEvent::create(['id'=>(string)Str::uuid(),'actor'=>$u?(string)$u->id:'visitor','role'=>$this->role($u)??'visitor','message'=>mb_substr($message,0,220),'created_at'=>self::ms()]); }
        catch(\Throwable $e){ report($e); }
    }
    public function validateCatalog(array $d): array {
        $status=Rule::in(['Draft','Published']);
        $slug=['required','string','max:160','regex:/^[a-z0-9][a-z0-9-]*$/'];
        $v=Validator::make($d,[
            'categories'=>['required','array','max:100'],'categories.*'=>['required','string','max:65','distinct:ignore_case'],
            'products'=>['present','array','max:200'],'products.*.id'=>[...$slug,'distinct'],'products.*.name'=>'required|string|max:100','products.*.desc'=>'required|string|max:500','products.*.tag'=>'present|nullable|string|max:70','products.*.application'=>['required',Rule::in($d['categories']??[])],'products.*.idx'=>'required|integer|between:0,6','products.*.status'=>['required',$status],'products.*.mediaId'=>'nullable|string|max:100','products.*.features'=>'present|array|max:40','products.*.features.*'=>'string|max:300',
            'blogs'=>['present','array','max:200'],'blogs.*.id'=>[...$slug,'distinct'],'blogs.*.title'=>'required|string|max:160','blogs.*.desc'=>'required|string|max:500','blogs.*.category'=>'required|string|max:80','blogs.*.status'=>['required',$status],'blogs.*.image'=>'present','blogs.*.minutes'=>'required|integer|between:1,250','blogs.*.sections'=>'present|array|max:60','blogs.*.sections.*'=>'array|size:2','blogs.*.sections.*.*'=>'nullable|string|max:15000',
            'gallery'=>['present','array','max:150'],'gallery.*.id'=>[...$slug,'distinct'],'gallery.*.title'=>'required|string|max:100','gallery.*.category'=>'required|string|max:65','gallery.*.caption'=>'required|string|max:500','gallery.*.alt'=>'required|string|max:180','gallery.*.image'=>'required|string|max:100','gallery.*.status'=>['required',$status],'gallery.*.featured'=>'required|boolean',
            'careers'=>['present','array','max:100'],'careers.*.id'=>[...$slug,'distinct'],'careers.*.title'=>'required|string|max:100','careers.*.department'=>'required|string|max:65','careers.*.level'=>'required|string|max:65','careers.*.summary'=>'required|string|max:350','careers.*.description'=>'required|string|max:3000','careers.*.experience'=>'nullable|string|max:80','careers.*.location'=>'nullable|string|max:80','careers.*.type'=>'nullable|string|max:40','careers.*.skills'=>'present|array|max:20','careers.*.skills.*'=>'string|max:200','careers.*.status'=>['required',$status],
            'media'=>['present','array','max:60'],'media.*.id'=>['required','string','regex:/^media-[a-f0-9-]{36}$/','distinct'],'media.*.name'=>'required|string|max:180','media.*.size'=>'required|integer|between:1,819200','media.*.type'=>['required',Rule::in(['image/png','image/jpeg','image/webp'])],
            'seo'=>'present|array|max:500','seo.*.title'=>'required|string|max:100','seo.*.description'=>'required|string|max:300','seo.*.canonical'=>'present|nullable|string|max:500','seo.*.keywords'=>'present|nullable|string|max:1000',
            'settings'=>'required|array','settings.workspaceName'=>'required|string|max:70','settings.siteContact'=>'present|nullable|email|max:254','settings.timezone'=>['required',Rule::in(['Asia/Kolkata','UTC','Asia/Dubai','Europe/London','America/New_York'])]
        ]);
        abort_if($v->fails(),422,$v->errors()->first());
        $mediaIds=array_column($d['media'],'id');
        $ref=fn($x)=>is_string($x)&&($x===''||in_array($x,$mediaIds,true)||(str_starts_with($x,'asset:')&&in_array(substr($x,6),self::BUILTINS,true)));
        foreach($d['products'] as $x) abort_unless($ref($x['mediaId']??''),422,'Invalid product image.');
        foreach($d['blogs'] as $x) abort_unless((is_int($x['image'])&&$x['image']>=0&&$x['image']<=3)||$ref($x['image']),422,'Invalid article image.');
        foreach($d['gallery'] as $x) abort_unless($ref($x['image']),422,'Invalid gallery image.');
        foreach($d['seo'] as $path=>$meta) {
            abort_unless(preg_match('#^/[a-z0-9/-]{0,250}$#D',(string)$path),422,'Invalid SEO path.');
            abort_if(!empty($meta['canonical'])&&!preg_match('#^https://[^\s]+$#D',$meta['canonical']),422,'Canonical URL must use HTTPS.');
        }
        abort_if(strlen(json_encode($d,JSON_THROW_ON_ERROR))>750000,413,'Catalogue data limit reached.');
        // Confirm metadata corresponds to actual private uploads, not arbitrary file paths.
        foreach($d['media'] as $m){
            $record=MediaUpload::find($m['id']);
            abort_unless($record && $record->name===$m['name'] && $record->size===$m['size'] && $record->type===$m['type'] && Storage::disk('local')->exists('cms/'.$m['id']),422,'Uploaded image is missing or invalid.');
        }
        return $d;
    }
}
