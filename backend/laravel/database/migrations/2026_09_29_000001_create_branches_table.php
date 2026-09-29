<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->nullable()->index()->comment('Kode cabang/depo untuk ERP atau internal');
            $table->string('name')->index()->comment('Nama kantor cabang / depo / pabrik');
            $table->string('type', 100)->default('Cabang KMB')->comment('Cabang KMB, Depo Distribusi, Pabrik, Kantor Pusat');
            $table->string('region', 100)->index()->comment('Wilayah pulau: Jawa, Sumatera, Kalimantan, Sulawesi, Bali, Nusa Tenggara Barat, dll');
            $table->string('province', 100)->nullable()->index()->comment('Provinsi');
            $table->string('city', 100)->index()->comment('Kota / Kabupaten');
            $table->string('district', 100)->nullable()->comment('Kecamatan');
            $table->string('postal_code', 20)->nullable()->comment('Kode Pos');
            $table->text('address')->comment('Alamat lengkap operasional');
            $table->decimal('latitude', 11, 8)->comment('Koordinat Lintang');
            $table->decimal('longitude', 11, 8)->comment('Koordinat Bujur');
            $table->string('phone', 150)->nullable()->comment('Nomor telepon kantor / fixed line');
            $table->string('whatsapp', 50)->nullable()->comment('Nomor WhatsApp layanan / sales');
            $table->string('email', 150)->nullable()->comment('Email resmi kantor cabang');
            $table->text('google_maps_url')->nullable()->comment('URL Google Maps');
            $table->string('operating_hours', 255)->nullable()->comment('Jam Operasional');
            $table->string('pic_name', 150)->nullable()->comment('Nama Kepala Cabang / PIC');
            $table->string('pic_phone', 50)->nullable()->comment('No. HP Kepala Cabang / PIC');
            $table->json('facilities')->nullable()->comment('Fasilitas: gudang, armada truk, konsultasi teknis');
            $table->boolean('is_active')->default(true)->index()->comment('Status operasional aktif / nonaktif');
            $table->boolean('is_headquarters')->default(false)->comment('Apakah kantor pusat');
            $table->integer('sort_order')->default(0)->index()->comment('Urutan prioritas');
            $table->text('notes')->nullable()->comment('Catatan internal manajemen');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};
