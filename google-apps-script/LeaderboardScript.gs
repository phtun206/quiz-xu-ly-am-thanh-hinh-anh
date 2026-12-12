/**
 * QuizPTIT — Google Apps Script Backend cho Bảng Xếp Hạng Công Khai Đa Thiết Bị (Miễn phí 100%)
 *
 * HƯỚNG DẪN TRIỂN KHAI TRONG 60 GIÂY:
 * 1. Mở https://sheets.new để tạo 1 Google Sheet mới (đặt tên ví dụ: "BangXepHang_QuizPTIT").
 * 2. Trên thanh menu, chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa hết code mẫu trong trình soạn thảo, dán TOÀN BỘ file này vào và bấm Lưu (Ctrl+S).
 * 4. Bấm nút "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment).
 * 5. Chọn loại: "Ứng dụng web" (Web app):
 *      - Thực thi dưới dạng (Execute as): Tôi (Me)
 *      - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Bấm "Triển khai" -> cấp quyền -> Sao chép "URL ứng dụng web" (dạng https://script.google.com/macros/s/.../exec).
 * 7. Dán URL đó vào biến PUBLIC_API_URL ở đầu file js/leaderboard.js và push lên GitHub!
 */

const SHEET_NAME = 'Leaderboard';
const HEADERS = [
  'id', 'name', 'classCode', 'avatar', 'mode', 'scope',
  'score', 'correct', 'total', 'pct', 'scale10', 'bestStreak', 'createdAt'
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// GET: Trả về toàn bộ danh sách thành tích công khai
function doGet() {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse({ ok: true, entries: [] });
    }
    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    const entries = values
      .filter(row => String(row[1] || '').trim() !== '')
      .map(row => ({
        id: String(row[0] || ''),
        name: String(row[1] || '').slice(0, 40),
        classCode: String(row[2] || '').slice(0, 24),
        avatar: String(row[3] || '🦊'),
        mode: String(row[4] || 'game'),
        scope: String(row[5] || 'all'),
        score: Number(row[6]) || 0,
        correct: Number(row[7]) || 0,
        total: Number(row[8]) || 1,
        pct: Number(row[9]) || 0,
        scale10: Number(row[10]) || 0,
        bestStreak: Number(row[11]) || 0,
        createdAt: String(row[12] || '')
      }));

    return jsonResponse({ ok: true, entries: entries });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

// POST: Nhận và lưu thành tích mới từ người chơi
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (name.length < 2) {
      return jsonResponse({ ok: false, error: 'Tên không hợp lệ' });
    }

    const total = Math.max(1, Math.min(139, Number(body.total) || 1));
    const correct = Math.max(0, Math.min(total, Number(body.correct) || 0));
    const pct = Math.round((correct / total) * 100);
    const scale10 = Number(((correct / total) * 10).toFixed(1));
    const score = Math.max(0, Math.min(300000, Math.round(Number(body.score) || 0)));
    const bestStreak = Math.max(0, Math.min(139, Math.round(Number(body.bestStreak) || 0)));
    const mode = ['game', 'study', 'exam'].indexOf(body.mode) >= 0 ? body.mode : 'game';

    const row = [
      String(body.id || Utilities.getUuid()),
      name,
      String(body.classCode || '').replace(/\s+/g, ' ').trim().slice(0, 24),
      String(body.avatar || '🦊').slice(0, 4),
      mode,
      String(body.scope || 'all').slice(0, 24),
      score,
      correct,
      total,
      pct,
      scale10,
      bestStreak,
      new Date().toISOString()
    ];

    const sheet = getOrCreateSheet();
    sheet.appendRow(row);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
