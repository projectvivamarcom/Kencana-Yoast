/**
 * Google Apps Script — Meta Lead Ads Fallback Sync to Kencana CRM
 *
 * Setup via Apps Script Project Settings -> Script Properties:
 *   API_URL = https://kencanaindonesia.co.id/api/leads/import-sheet
 *   API_KEY = <LEADS_SHEET_IMPORT_API_KEY>
 *   PAGE_ID = 101008674974838
 *   LAST_SYNC_ROW = 1
 */

function syncMetaLeadsToKencana() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    Logger.log('Sync skipped: another execution is running.');
    return;
  }

  try {
    var props = PropertiesService.getScriptProperties();
    var apiUrl = props.getProperty('API_URL');
    var apiKey = props.getProperty('API_KEY');
    var pageId = props.getProperty('PAGE_ID') || '101008674974838';

    if (!apiUrl || !apiKey) {
      throw new Error('API_URL and API_KEY must be configured in Script Properties.');
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var data = sheet.getDataRange().getValues();
    if (data.length < 2) return;

    var headers = data[0].map(function (h) {
      return String(h || '').trim().toLowerCase();
    });

    var lastRow = parseInt(props.getProperty('LAST_SYNC_ROW') || '1', 10);
    var startIndex = Math.max(1, lastRow);

    var successCount = 0;
    var dupCount = 0;
    var failCount = 0;

    for (var i = startIndex; i < data.length; i++) {
      var row = data[i];
      var mapped = mapRowByHeaders_(headers, row, pageId);

      if (!mapped.full_name) {
        continue;
      }

      var ok = sendWithRetry_(apiUrl, apiKey, mapped, 3);
      if (ok === 'created') {
        successCount++;
        props.setProperty('LAST_SYNC_ROW', String(i + 1));
      } else if (ok === 'duplicate') {
        dupCount++;
        props.setProperty('LAST_SYNC_ROW', String(i + 1));
      } else {
        failCount++;
        Logger.log('Row ' + (i + 1) + ' failed after retries; checkpoint stopped.');
        break;
      }
    }

    Logger.log('Sync finished. Created=' + successCount + ', Duplicate=' + dupCount + ', Failed=' + failCount);
  } finally {
    lock.releaseLock();
  }
}

function resetCheckpointForBackfill() {
  PropertiesService.getScriptProperties().setProperty('LAST_SYNC_ROW', '1');
  Logger.log('Checkpoint reset to row 1 for backfill.');
}

function mapRowByHeaders_(headers, row, pageId) {
  var getVal = function (candidates) {
    for (var c = 0; c < candidates.length; c++) {
      var idx = headers.indexOf(candidates[c]);
      if (idx !== -1 && row[idx] !== '' && row[idx] !== null && row[idx] !== undefined) {
        return String(row[idx]).trim();
      }
    }
    return '';
  };

  var platformRaw = getVal(['platform']).toLowerCase();
  var sourceName = platformRaw === 'ig' ? 'Instagram' : (platformRaw === 'fb' ? 'Facebook' : 'Digital Marketing');
  var needRaw = getVal(['produk_baja_ringan_apa_yang_anda_cari?', 'kebutuhan', 'need', 'produk', 'company_name', 'perusahaan']);
  var needClean = needRaw ? needRaw.replace(/_/g, ' ').trim() : null;

  return {
    leadgen_id: getVal(['id', 'lead_id', 'leadgen_id']) || null,
    page_id: pageId,
    form_id: getVal(['form_id']) || null,
    ad_id: getVal(['ad_id']) || null,
    full_name: getVal(['full_name', 'first_name', 'nama', 'name']) || 'Meta Lead',
    phone_number: getVal(['phone_number', 'phone', 'no_hp', 'whatsapp']) || null,
    email: getVal(['email']) || null,
    city: (getVal(['city', 'kota']) || '').substring(0, 120) || null,
    company_name: needClean,
    source_name: sourceName,
    created_time: getVal(['created_time', 'tanggal']) || null
  };
}

function sendWithRetry_(apiUrl, apiKey, payload, maxRetries) {
  for (var attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      var response = UrlFetchApp.fetch(apiUrl, {
        method: 'post',
        contentType: 'application/json',
        headers: {
          Authorization: 'Bearer ' + apiKey
        },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });

      var code = response.getResponseCode();
      var body = {};
      try {
        body = JSON.parse(response.getContentText() || '{}');
      } catch (e) {}

      if (code === 201 || body.status === 'created') return 'created';
      if (code === 200 || body.status === 'duplicate') return 'duplicate';
      if (code >= 400 && code < 500 && code !== 429) {
        Logger.log('Permanent client error (' + code + '): ' + response.getContentText());
        return 'failed';
      }
    } catch (err) {
      Logger.log('Attempt ' + attempt + ' error: ' + err);
    }
    Utilities.sleep(attempt * 2000);
  }
  return 'failed';
}
