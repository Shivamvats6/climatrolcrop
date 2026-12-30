<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CatalogState extends Model {
    protected $table = 'cms_state';
    
    public $timestamps = false;
    public $incrementing = false;
    protected $keyType = 'int';
    protected $guarded = [];
    protected function casts(): array { return ['data'=>'array','revision'=>'integer','updated_at'=>'integer']; }
}
