<?php

namespace App\Http\Controllers;

use App\Jobs\FetchMetaLeadJob;
use App\Models\MetaLeadIntegrationLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class MetaLeadIntegrationController extends Controller
{
    public function summary(): JsonResponse
    {
        $webhookConfigured = !empty(config('services.meta_leads.app_secret'))
            && !empty(config('services.meta_leads.verify_token'))
            && !empty(config('services.meta_leads.page_access_token'));

        $webhookEnabled = (bool) config('services.meta_leads.webhook_enabled', false);
        $sheetsEnabled = (bool) config('services.leads_sheet_import.enabled', false)
            && !empty(config('services.leads_sheet_import.api_key'));

        $lastWebhookReceived = MetaLeadIntegrationLog::where('integration_source', MetaLeadIntegrationLog::SOURCE_META_WEBHOOK)
            ->latest('received_at')
            ->value('received_at');

        $lastSuccessSync = MetaLeadIntegrationLog::where('processing_status', MetaLeadIntegrationLog::STATUS_SUCCESS)
            ->latest('processed_at')
            ->value('processed_at');

        $totalImported = DB::table('crm_leads')
            ->whereIn('integration_source', [
                MetaLeadIntegrationLog::SOURCE_META_WEBHOOK,
                MetaLeadIntegrationLog::SOURCE_GOOGLE_SHEETS,
            ])
            ->count();

        $leadsToday = DB::table('crm_leads')
            ->whereIn('integration_source', [
                MetaLeadIntegrationLog::SOURCE_META_WEBHOOK,
                MetaLeadIntegrationLog::SOURCE_GOOGLE_SHEETS,
            ])
            ->whereDate('created_at', today())
            ->count();

        $duplicatesCount = MetaLeadIntegrationLog::where('processing_status', MetaLeadIntegrationLog::STATUS_DUPLICATE)->count();

        $pendingJobs = Schema::hasTable('jobs') ? DB::table('jobs')->count() : 0;
        $failedJobs = Schema::hasTable('failed_jobs') ? DB::table('failed_jobs')->count() : 0;

        $logs = MetaLeadIntegrationLog::orderByDesc('received_at')
            ->limit(100)
            ->get();

        return response()->json([
            'config' => [
                'meta_app_id' => config('services.meta_leads.app_id'),
                'meta_business_id' => config('services.meta_leads.business_id'),
                'meta_page_id' => config('services.meta_leads.page_id'),
                'graph_api_version' => config('services.meta_leads.graph_api_version'),
                'webhook_enabled' => $webhookEnabled,
                'webhook_configured' => $webhookConfigured,
                'sheets_fallback_enabled' => $sheetsEnabled,
            ],
            'stats' => [
                'last_webhook_received_at' => $lastWebhookReceived,
                'last_success_sync_at' => $lastSuccessSync,
                'total_imported' => $totalImported,
                'leads_today' => $leadsToday,
                'pending_jobs' => $pendingJobs,
                'failed_jobs' => $failedJobs,
                'duplicates_count' => $duplicatesCount,
            ],
            'logs' => $logs,
        ]);
    }

    public function retry(int $logId): JsonResponse
    {
        $log = MetaLeadIntegrationLog::findOrFail($logId);

        if (empty($log->external_lead_id)) {
            return response()->json([
                'message' => 'Log tidak memiliki external_lead_id untuk di-retry.',
            ], 422);
        }

        $log->update([
            'processing_status' => MetaLeadIntegrationLog::STATUS_PENDING_RETRY,
            'error_message' => null,
        ]);

        FetchMetaLeadJob::dispatch(
            leadgenId: $log->external_lead_id,
            pageId: $log->page_id,
            formId: $log->form_id,
            adId: $log->ad_id,
            logId: $log->id
        );

        return response()->json([
            'ok' => true,
            'message' => 'Job retry berhasil dikirim ke antrean.',
        ]);
    }
}
