<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class MediaUpload extends Model {
    protected $table = 'cms_media_uploads';
    
    public $timestamps = false;
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];
    protected function casts(): array { return ['size'=>'integer','created_at'=>'integer']; }
}
