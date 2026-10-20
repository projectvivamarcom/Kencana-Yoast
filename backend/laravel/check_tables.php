<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    $dbs = Illuminate\Support\Facades\DB::select("SHOW DATABASES");
    echo "=== DATABASES ===\n";
    foreach ($dbs as $d) {
        foreach ((array)$d as $name) {
            echo $name . "\n";
        }
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
