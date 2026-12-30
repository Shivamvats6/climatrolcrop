<?php
namespace Tests\Feature;

use App\Models\{User,Member,Enquiry,CareerApplication};
use App\Services\CatalogService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\{Storage,Hash};
use Tests\TestCase;

class CmsTest extends TestCase {
    use RefreshDatabase;
    private function owner(): User {
        $u=User::factory()->create(['email'=>'owner@example.test','password'=>Hash::make('ExampleSecure123!')]);
        $u->is_owner=true;$u->save();return $u;
    }
    public function test_public_catalog_and_authentication(): void {
        $this->getJson('/api/catalog')->assertOk()->assertJsonStructure(['products','blogs','categories','media','seo','gallery','careers']);
        $this->getJson('/api/admin/state')->assertUnauthorized();
        $owner=$this->owner();
        $this->postJson('/api/login',['email'=>$owner->email,'password'=>'wrong'])->assertUnprocessable();
        $this->postJson('/api/login',['email'=>$owner->email,'password'=>'ExampleSecure123!'])->assertOk()->assertJsonPath('user.role','admin');
        $this->getJson('/api/admin/state')->assertOk()->assertJsonPath('user.role','admin');
        $this->postJson('/api/logout')->assertOk();
        $this->getJson('/api/admin/state')->assertUnauthorized();
    }
    public function test_catalog_update_conflict_and_draft_visibility(): void {
        $this->actingAs($this->owner());
        $state=$this->getJson('/api/admin/state')->assertOk()->json();
        $gallery=$state['data']['gallery'];$gallery[0]['status']='Draft';$gallery[0]['title']='Private draft';
        $this->patchJson('/api/admin/state',['revision'=>$state['revision'],'patch'=>['gallery'=>$gallery]])->assertOk()->assertJsonPath('data.gallery.0.title','Private draft');
        $this->getJson('/api/catalog')->assertOk()->assertJsonMissing(['title'=>'Private draft']);
        $this->patchJson('/api/admin/state',['revision'=>$state['revision'],'patch'=>['gallery'=>$gallery]])->assertConflict();
        $state=$this->getJson('/api/admin/state')->json();$gallery=$state['data']['gallery'];$gallery[0]['status']='Published';
        $this->patchJson('/api/admin/state',['revision'=>$state['revision'],'patch'=>['gallery'=>$gallery]])->assertOk();
        $this->getJson('/api/catalog')->assertJsonFragment(['title'=>'Private draft']);
    }
    public function test_role_access_and_revoke(): void {
        $owner=$this->owner();$user=User::factory()->create();
        $this->actingAs($owner)->postJson('/api/admin/members',['email'=>$user->email,'role'=>'editor'])->assertOk();
        $this->actingAs($user)->getJson('/api/admin/state')->assertOk()->assertJsonPath('user.role','editor');
        $this->patchJson('/api/admin/state',['revision'=>1,'patch'=>['settings'=>['workspaceName'=>'No']]])->assertForbidden();
        $this->getJson('/api/admin/state')->assertJsonMissingPath('data.applications');
        $this->actingAs($owner)->postJson('/api/admin/members',['email'=>$user->email,'role'=>'remove'])->assertOk();
        $this->actingAs($user)->getJson('/api/admin/state')->assertForbidden();
    }
    public function test_enquiry_application_pdf_and_private_access(): void {
        Storage::fake('local');
        $id=$this->postJson('/api/enquiries',['name'=>'Example visitor','email'=>'visitor@example.test','company'=>'Demo','product'=>'Cold rooms','details'=>'Fictional'])->assertCreated()->json('id');
        $this->assertDatabaseHas('cms_leads',['id'=>$id,'status'=>'New']);
        $pdf=UploadedFile::fake()->createWithContent('sample.pdf',"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF");
        $application=$this->post('/api/career/applications',['name'=>'Example applicant','email'=>'applicant@example.test','roleId'=>'general','consent'=>'yes','resume'=>$pdf],['Accept'=>'application/json'])->assertCreated()->json('id');
        Storage::disk('local')->assertExists('applications/'.$application);
        $this->getJson('/api/admin/applications/'.$application.'/resume')->assertUnauthorized();
        $owner=$this->owner();$this->actingAs($owner);
        $this->patchJson('/api/admin/leads/'.$id,['status'=>'Qualified','revision'=>1,'notes'=>'Demo note'])->assertOk();
        $this->assertDatabaseHas('cms_leads',['id'=>$id,'status'=>'Qualified','revision'=>2]);
        $this->patchJson('/api/admin/applications/'.$application,['status'=>'Reviewing','revision'=>1,'notes'=>'Review'])->assertOk();
        $this->get('/api/admin/applications/'.$application.'/resume')->assertOk()->assertDownload('sample.pdf');
        $editor=User::factory()->create();Member::create(['email'=>$editor->email,'role'=>'editor','created_at'=>CatalogService::ms()]);
        $this->actingAs($editor)->getJson('/api/admin/applications/'.$application.'/resume')->assertForbidden();
    }
    public function test_media_upload_and_seo(): void {
        Storage::fake('local');
        $this->actingAs($this->owner());
        $content=base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM7gAAAAASUVORK5CYII=');
        $r=$this->call('POST','/api/admin/media',[],[],[],['CONTENT_TYPE'=>'image/png','HTTP_X_FILE_NAME'=>'pixel.png','HTTP_ACCEPT'=>'application/json'],$content)->assertCreated();
        $image=$r->json();$state=$this->getJson('/api/admin/state')->json();$gallery=$state['data']['gallery'];$gallery[0]['image']=$image['id'];
        $this->patchJson('/api/admin/state',['revision'=>$state['revision'],'patch'=>['gallery'=>$gallery,'media'=>[$image],'seo'=>['/gallery'=>['title'=>'Gallery — Climatrol','description'=>'Preview images','canonical'=>'','keywords'=>'cooling']]]])->assertOk();
        $this->get('/media/'.$image['id'])->assertOk();
        $this->getJson('/api/catalog')->assertJsonPath('seo./gallery.title','Gallery — Climatrol');
    }
    public function test_enquiry_stores_phone_and_city(): void {
        $this->postJson('/api/enquiries',['name'=>'Example visitor','email'=>'visitor@example.test','phone'=>'+91 90000 00000','city'=>'Noida','product'=>'Cold Rooms'])->assertCreated();
        $this->assertDatabaseHas('cms_leads',['phone'=>'+91 90000 00000','city'=>'Noida']);
        $this->postJson('/api/enquiries',['name'=>'Example visitor','email'=>'visitor@example.test','phone'=>'not a phone','product'=>'Cold Rooms'])->assertUnprocessable();
    }
    public function test_seed_content_is_valid_and_sync_keeps_a_backup(): void {
        Storage::fake('local');
        $cms=app(CatalogService::class);
        $state=$cms->state();
        $cms->validateCatalog($state->data);
        $data=$state->data;$data['products'][0]['name']='Old name';$state->data=$data;$state->save();
        $this->artisan('cms:sync-content',['--force'=>true])->assertSuccessful();
        $fresh=$cms->state()->fresh();
        $this->assertSame('Water Coolers',$fresh->data['products'][0]['name']);
        $this->assertSame(2,$fresh->revision);
        $this->assertCount(1,Storage::disk('local')->files('backups'));
        $cms->validateCatalog($fresh->data);
    }
}
