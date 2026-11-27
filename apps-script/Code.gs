/**
 * Briefing de início · Digital Galaxy
 * Recebe as respostas do formulário (aba "Briefings") e os anexos (Google Drive).
 *
 * Como usar: veja "Conectar ao Google Sheets e ao Drive" no README.md.
 * Depois de colar este código: Implantar → Gerenciar implantações → Editar →
 * Nova versão (mantém a mesma URL) e autorize o acesso ao Drive quando pedir.
 *
 * Anexos:
 *  - Cada preenchimento ganha uma pasta própria dentro de "Briefings (anexos)".
 *  - Os arquivos chegam em partes de até 3 MB (o navegador mostra o andamento)
 *    e são montados aqui. Só extensões da lista e até MAX_FILE_MB por arquivo.
 *  - Ao enviar o briefing, a pasta recebe o nome da empresa e o link vai para a planilha.
 *  - Pastas que começam com "_rascunho" são de preenchimentos não enviados (pode apagar).
 */

var SHEET_NAME = 'Briefings';
var ROOT_FOLDER_NAME = 'Briefings (anexos)';

// E-mail(s) para aviso de novo briefing, separados por vírgula. Deixe '' para desativar.
var NOTIFY_EMAIL = '';

var MAX_VALUE_LENGTH = 5000;
var MAX_FILE_MB = 25;
var MAX_CHUNK_CHARS = 4300000;   // ~3 MB em base64 por parte
var ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'heic', 'pdf', 'ai', 'eps', 'psd', 'cdr', 'ttf', 'otf',
                   'zip', 'mp4', 'mov', 'ppt', 'pptx', 'key', 'doc', 'docx', 'xls', 'xlsx', 'txt'];
var ID_RE = /^[a-z0-9-]{16,64}$/i;

function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents;
    var type = (e && e.postData && e.postData.type) || '';
    if (type.indexOf('text/plain') === 0 && body && body.charAt(0) === '{') {
      var msg = JSON.parse(body);
      if (msg.action === 'upload') return json_(upload_(msg));
      if (msg.action === 'discard') return json_(discard_(msg));
      return json_({ ok: false, error: 'ação inválida' });
    }
    return json_(saveBriefing_((e && e.parameter) || {}));
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'erro interno' });
  }
}

// Permite verificar no navegador que a implantação está ativa (e se já aceita anexos)
function doGet() {
  return json_({ ok: true, status: 'online', uploads: true });
}

/* ------------------------------------------------------------------ */
/* Respostas                                                           */
/* ------------------------------------------------------------------ */
function saveBriefing_(p) {
  // Honeypot: robôs preenchem o campo oculto. Fingimos sucesso e descartamos.
  if (p._hp) return { ok: true };
  var fields = String(p._fields || '').split(',')
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return /^[\w-]{1,64}$/.test(s); });
  if (!fields.length) return { ok: false, error: 'payload inválido' };
  var id = String(p._id || '');
  if (!ID_RE.test(id)) return { ok: false, error: 'envio sem identificação' };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_();
    var headers = ensureHeaders_(sheet, ['data_hora', 'id_envio', 'pasta_anexos'].concat(fields));

    // Envio repetido (clique duplo, internet caindo e voltando): não duplica a linha
    var idCol = headers.indexOf('id_envio') + 1;
    var last = sheet.getLastRow();
    if (last > 1) {
      var found = sheet.getRange(2, idCol, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
      if (found) return { ok: true, duplicate: true };
    }

    var folderUrl = '';
    var session = String(p._session || '');
    if (ID_RE.test(session)) {
      var folder = findSessionFolder_(session);
      if (folder) {
        var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Sao_Paulo', 'yyyy-MM-dd');
        folder.setName(String(p.empresa || 'Cliente').slice(0, 80) + ' · ' + stamp);
        folder.setDescription('briefing:' + session);
        folderUrl = folder.getUrl();
      }
    }

    var row = headers.map(function (h) {
      if (h === 'data_hora') return new Date();
      if (h === 'id_envio') return id;
      if (h === 'pasta_anexos') return folderUrl;
      return sanitize_(p[h]);
    });
    sheet.appendRow(row);
    if (NOTIFY_EMAIL) notify_(headers, row);
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* Anexos (Google Drive)                                               */
/* ------------------------------------------------------------------ */
function upload_(m) {
  if (!ID_RE.test(String(m.session || '')) || !ID_RE.test(String(m.uploadId || ''))) return { ok: false, error: 'envio inválido' };
  var name = cleanName_(m.name);
  var ext = (name.split('.').pop() || '').toLowerCase();
  if (ALLOWED_EXT.indexOf(ext) === -1) return { ok: false, error: 'tipo de arquivo não aceito' };
  var index = Number(m.index), total = Number(m.total);
  if (!(index >= 0 && total >= 1 && index < total && total <= Math.ceil(MAX_FILE_MB / 3) + 1)) return { ok: false, error: 'partes inválidas' };
  var data = String(m.data || '');
  if (!data || data.length > MAX_CHUNK_CHARS || !/^[A-Za-z0-9+/=]+$/.test(data)) return { ok: false, error: 'parte inválida' };

  var folder = sessionFolder_(m.session);
  var partName = '.parte-' + m.uploadId + '-' + index;
  if (total === 1) return saveFile_(folder, name, m.mime, [data]);

  // Guarda a parte; na última, monta o arquivo e apaga as partes
  folder.createFile(partName, data, MimeType.PLAIN_TEXT);
  if (index < total - 1) return { ok: true, done: false };
  var parts = [];
  for (var i = 0; i < total; i++) {
    var it = folder.getFilesByName('.parte-' + m.uploadId + '-' + i);
    if (!it.hasNext()) return { ok: false, error: 'parte ' + (i + 1) + ' não chegou' };
    var f = it.next();
    parts.push(f.getBlob().getDataAsString());
    f.setTrashed(true);
  }
  return saveFile_(folder, name, m.mime, parts);
}

function saveFile_(folder, name, mime, parts) {
  var bytes = Utilities.base64Decode(parts.join(''));
  if (bytes.length > MAX_FILE_MB * 1024 * 1024) return { ok: false, error: 'arquivo acima de ' + MAX_FILE_MB + ' MB' };
  var blob = Utilities.newBlob(bytes, safeMime_(mime), name);
  var file = folder.createFile(blob);
  return { ok: true, done: true, id: file.getId(), url: file.getUrl(), name: file.getName(), size: bytes.length };
}

// Remove um anexo antes do envio: só arquivos da própria pasta do preenchimento
function discard_(m) {
  if (!ID_RE.test(String(m.session || '')) || !/^[\w-]{10,100}$/.test(String(m.fileId || ''))) return { ok: false, error: 'inválido' };
  var folder = findSessionFolder_(m.session);
  if (!folder) return { ok: true };
  try {
    var file = DriveApp.getFileById(m.fileId);
    var parents = file.getParents();
    while (parents.hasNext()) {
      if (parents.next().getId() === folder.getId()) { file.setTrashed(true); return { ok: true }; }
    }
  } catch (_) {}
  return { ok: true };
}

function rootFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ROOT_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (_) {} }
  var folder = DriveApp.createFolder(ROOT_FOLDER_NAME);
  props.setProperty('ROOT_FOLDER_ID', folder.getId());
  return folder;
}

function findSessionFolder_(session) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('S_' + session);
  if (id) { try { return DriveApp.getFolderById(id); } catch (_) {} }
  return null;
}

function sessionFolder_(session) {
  var existing = findSessionFolder_(session);
  if (existing) return existing;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    existing = findSessionFolder_(session);
    if (existing) return existing;
    var folder = rootFolder_().createFolder('_rascunho ' + session.slice(0, 8));
    PropertiesService.getScriptProperties().setProperty('S_' + session, folder.getId());
    return folder;
  } finally {
    lock.releaseLock();
  }
}

function cleanName_(name) {
  var s = String(name || 'arquivo').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim();
  return (s || 'arquivo').slice(0, 150);
}

function safeMime_(mime) {
  return /^[\w.+-]+\/[\w.+-]+$/.test(String(mime || '')) ? String(mime) : 'application/octet-stream';
}

/* ------------------------------------------------------------------ */
/* Planilha                                                            */
/* ------------------------------------------------------------------ */
function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Garante que todas as colunas existam; novas colunas entram no final
// para não bagunçar dados antigos quando você altera as perguntas.
function ensureHeaders_(sheet, wanted) {
  var lastCol = sheet.getLastColumn();
  var headers = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  var missing = wanted.filter(function (h) { return headers.indexOf(h) === -1; });
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    headers = headers.concat(missing);
  }
  return headers;
}

// Evita injeção de fórmulas (=, +, -, @) e limita o tamanho dos valores
function sanitize_(v) {
  if (v === undefined || v === null) return '';
  var s = String(v).slice(0, MAX_VALUE_LENGTH);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function notify_(headers, row) {
  var lines = headers.map(function (h, i) { return row[i] === '' ? null : h + ': ' + row[i]; }).filter(Boolean);
  var empresa = row[headers.indexOf('empresa')] || 'sem nome';
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: 'Novo briefing: ' + empresa,
    body: lines.join('\n') + '\n\nPlanilha: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
