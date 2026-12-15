/**
 * Google Apps Script cho tính năng "Treo lời chúc lên cây thông Libreria Mùa 8"
 * Cách dùng:
 * 1. Tạo Google Sheet với trang tính tên "Wishes" và hàng tiêu đề:
 *    id | name | group | message | color | createdAt | approved
 * 2. Vào Extensions -> Apps Script, dán code này vào Code.gs.
 * 3. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 4. Copy URL /exec dán vào biến môi trường VITE_WISHES_API_URL trong .env.
 */

const SHEET_NAME = 'Wishes';

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ wishes: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const values = sheet.getDataRange().getValues();
  const wishes = [];
  for (let i = 1; i < values.length; i++) {
    const [id, name, group, message, color, createdAt, approved] = values[i];
    if (approved === true || String(approved).toUpperCase() === 'TRUE') {
      wishes.push({
        id: String(id || 'row-' + i),
        name: String(name || 'Ẩn danh'),
        group: String(group || 'Bạn đọc'),
        message: String(message || ''),
        color: String(color || '#e8b86d'),
        createdAt: String(createdAt || ''),
      });
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ wishes: wishes.reverse().slice(0, 60) }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || !e || !e.postData || !e.postData.contents) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const payload = JSON.parse(e.postData.contents);
  const name = String(payload.name || '').trim().slice(0, 50);
  const group = String(payload.group || 'Khách ghé thăm').trim().slice(0, 40);
  const message = String(payload.message || '').trim().slice(0, 260);
  const color = String(payload.color || '#e8b86d').trim();

  if (!name || !message) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Missing fields' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  sheet.appendRow([
    String(payload.id || Utilities.getUuid()),
    name,
    group,
    message,
    color,
    String(payload.createdAt || new Date().toISOString().slice(0, 10)),
    true, // Đổi thành false nếu BTC muốn duyệt tay trước khi hiện lên cây
  ]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
