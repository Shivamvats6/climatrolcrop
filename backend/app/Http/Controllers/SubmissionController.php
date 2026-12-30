<?php
namespace App\Http\Controllers;
use App\Models\{Enquiry,CareerApplication};
use App\Services\CatalogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Mail,Storage};
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SubmissionController extends Controller {
    public function __construct(private CatalogService $cms){}
    private function submitter(Request $r): string {
        return $r->user()?'user:'.$r->user()->id:'guest:'.hash('sha256',$r->session()->getId());
    }
    private function notify(string $kind,string $id): void {
        $to=config('climatrol.notify_email');
        if(!$to||!filter_var($to,FILTER_VALIDATE_EMAIL))return;
        // Notification contains reference only, no applicant/enquirer personal data.
        try{Mail::raw('A new '.$kind.' is available in the Climatrol Studio. Reference: '.$id,fn($m)=>$m->to($to)->subject('Climatrol Studio: new '.$kind));}
        catch(\Throwable $e){report($e);}
    }
    public function enquiry(Request $r){
        $d=$r->validate(['name'=>'required|string|max:100','email'=>'required|email|max:254','company'=>'nullable|string|max:150','phone'=>['nullable','string','max:30','regex:/^[0-9+()\-\s]{6,30}$/'],'city'=>'nullable|string|max:100','product'=>'required|string|max:120','details'=>'nullable|string|max:3000']);
        $id=(string)Str::uuid();$at=CatalogService::ms();
        Enquiry::create(['id'=>$id,'name'=>$d['name'],'email'=>$d['email'],'company'=>$d['company']??'','phone'=>$d['phone']??'','city'=>$d['city']??'','product'=>$d['product'],'details'=>$d['details']??'','status'=>'New','notes'=>'','created_at'=>$at,'updated_at'=>$at,'revision'=>1,'submitter'=>$this->submitter($r)]);
        $this->cms->audit($r->user(),'New quotation received.');$this->notify('enquiry',$id);
        return response()->json(['id'=>$id,'createdAt'=>$at],201);
    }
    public function updateEnquiry(Request $r,string $id){
        $this->cms->requireRole($r->user(),['admin','sales']);
        $d=$r->validate(['status'=>['required',Rule::in(['New','Contacted','Qualified','Closed'])],'notes'=>'present|nullable|string|max:3000','revision'=>'required|integer|min:1']);
        $n=Enquiry::whereKey($id)->where('revision',$d['revision'])->update(['status'=>$d['status'],'notes'=>$d['notes']??'','revision'=>$d['revision']+1,'updated_at'=>CatalogService::ms()]);
        abort_unless($n,409,'This enquiry has changed. Refresh before retrying.');
        $this->cms->audit($r->user(),'Enquiry status: '.$d['status'].'.');
        return response()->json($this->cms->adminData($r->user()));
    }
    public function apply(Request $r){
        $d=$r->validate(['name'=>'required|string|max:100','email'=>'required|email|max:254','phone'=>'nullable|string|max:50','roleId'=>'required|string|max:160','experience'=>'nullable|string|max:80','message'=>'nullable|string|max:2000','consent'=>['required',Rule::in(['yes'])],'resume'=>'nullable|file|mimetypes:application/pdf|max:2048']);
        $profile=collect($this->cms->state()->data['careers'])->first(fn($c)=>$c['id']===$d['roleId']&&$c['status']==='Published');
        abort_unless($profile||$d['roleId']==='general',422,'Choose a published career profile.');
        $id=(string)Str::uuid();$at=CatalogService::ms();$name='';
        if($r->hasFile('resume')){
            $f=$r->file('resume');$bytes=file_get_contents($f->getRealPath());
            abort_unless(str_starts_with($bytes,'%PDF-'),422,'Invalid PDF document.');
            $name=mb_substr(preg_replace('/[^a-zA-Z0-9._ -]/','_',$f->getClientOriginalName()),0,140)?:'resume.pdf';
            abort_unless(Storage::disk('local')->put('applications/'.$id,$bytes),500,'Resume could not be stored.');
        }
        try{
            CareerApplication::create(['id'=>$id,'name'=>$d['name'],'email'=>$d['email'],'phone'=>$d['phone']??'','role_id'=>$d['roleId'],'role_title'=>$profile['title']??'General interest','experience'=>$d['experience']??'','message'=>$d['message']??'','resume_name'=>$name,'status'=>'New','notes'=>'','created_at'=>$at,'updated_at'=>$at,'revision'=>1,'submitter'=>$this->submitter($r)]);
        }catch(\Throwable $e){if($name)Storage::disk('local')->delete('applications/'.$id);throw $e;}
        $this->cms->audit($r->user(),'New preview career application received.');$this->notify('career application',$id);
        return response()->json(['id'=>$id,'createdAt'=>$at],201);
    }
    public function updateApplication(Request $r,string $id){
        $this->cms->requireRole($r->user(),['admin']);
        $d=$r->validate(['status'=>['required',Rule::in(['New','Reviewing','Responded','Archived'])],'notes'=>'present|nullable|string|max:3000','revision'=>'required|integer|min:1']);
        $n=CareerApplication::whereKey($id)->where('revision',$d['revision'])->update(['status'=>$d['status'],'notes'=>$d['notes']??'','revision'=>$d['revision']+1,'updated_at'=>CatalogService::ms()]);
        abort_unless($n,409,'Application changed. Refresh before retrying.');
        $this->cms->audit($r->user(),'Application status: '.$d['status'].'.');
        return response()->json($this->cms->adminData($r->user()));
    }
    public function resume(Request $r,string $id){
        $this->cms->requireRole($r->user(),['admin']);
        $a=CareerApplication::findOrFail($id);
        abort_unless($a->resume_name&&Storage::disk('local')->exists('applications/'.$id),404,'Resume not found.');
        return Storage::disk('local')->download('applications/'.$id,$a->resume_name,['Content-Type'=>'application/pdf','Cache-Control'=>'no-store','X-Content-Type-Options'=>'nosniff']);
    }
}
