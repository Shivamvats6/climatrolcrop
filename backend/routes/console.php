<?php
use App\Models\{User,Member};
use App\Services\CatalogService;
use Illuminate\Support\Facades\{Artisan,Hash,Storage,Validator};
use Illuminate\Validation\Rules\Password;

Artisan::command('cms:user {email} {--role=admin}', function () {
    $email=strtolower(trim($this->argument('email')));$role=$this->option('role');
    if(!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>254||!in_array($role,['admin','editor','sales','seo'],true)){ $this->error('Enter a valid email and role.');return 1; }
    $password=$this->secret('Set a secure password (minimum 12 characters)');
    $confirm=$this->secret('Confirm password');
    if($password!==$confirm||Validator::make(['password'=>$password],['password'=>['required',Password::min(12)->mixedCase()->numbers()->symbols()]])->fails()){ $this->error('Passwords must match and contain at least 12 characters, mixed case, a number and a symbol.');return 1; }
    $u=User::firstOrNew(['email'=>$email]);$u->name=$u->name?:explode('@',$email)[0];$u->password=Hash::make($password);$u->is_owner=$role==='admin';$u->save();
    if($role!=='admin') Member::updateOrCreate(['email'=>$email],['role'=>$role,'created_at'=>CatalogService::ms()]);
    else Member::where('email',$email)->delete();
    $this->info('Account saved. Sign in at /#/admin/login.');
})->purpose('Create or update an administrator/team account with a secure password');


// Replaces demo content in an existing database with database/data/catalog.json.
// A JSON backup of the current content is written first.
Artisan::command('cms:sync-content {--force}', function (CatalogService $cms) {
    $seed = json_decode(file_get_contents(database_path('data/catalog.json')), true, 512, JSON_THROW_ON_ERROR);
    $state = $cms->state();
    if (!$this->option('force') && !$this->confirm('Replace products, articles, gallery and career entries with the new content? A backup is saved first.')) {
        $this->info('Nothing changed.');
        return 0;
    }
    $backup = 'backups/cms-'.now()->format('Ymd-His').'.json';
    if (!Storage::disk('local')->put($backup, json_encode($state->data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR))) {
        $this->error('Backup could not be written. Nothing changed.');
        return 1;
    }
    $data = $state->data;
    $images = array_column($data['products'], 'mediaId', 'id');
    foreach ($seed['products'] as &$product) {
        if (!empty($images[$product['id']])) $product['mediaId'] = $images[$product['id']];
    }
    unset($product);
    foreach (['products', 'blogs', 'gallery', 'careers'] as $key) $data[$key] = $seed[$key];
    $data['categories'] = array_values(array_unique(array_merge($seed['categories'], $data['categories'] ?? [])));
    $state->data = $data;
    $state->revision = $state->revision + 1;
    $state->updated_at = CatalogService::ms();
    $state->save();
    $this->info('Content updated. Backup: storage/app/private/'.$backup);
})->purpose('Load the approved website content into an existing database (with backup)');
