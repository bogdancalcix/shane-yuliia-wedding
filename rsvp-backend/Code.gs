/**
 * Keller & Julia · 17–18.09.2027 · Villa Cattani Stuart, Pesaro
 * Zero-Supabase RSVP Backend (Google Sheets + Apps Script Web App)
 */

const SHEET_NAME = "RSVPs";

function getSalonPassword_() {
  const prop = PropertiesService.getScriptProperties().getProperty("SALON_PASSWORD");
  return prop || "CHANGE-ME-TO-YOUR-SECRET-PASSWORD";
}

function getNotifyEmail_() {
  return PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") || "";
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      "id",
      "submitted_at",
      "full_name",
      "attending",
      "events",
      "guest_count",
      "guest_names",
      "dietary",
      "transfer",
      "airport",
      "message"
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action || "submit";

    if (action === "list") {
      const provided = String(body.password || "");
      const expected = getSalonPassword_();
      if (!provided || provided !== expected) {
        return jsonOut_({ ok: false, error: "unauthorized" });
      }
      const sheet = getOrCreateSheet_();
      const values = sheet.getDataRange().getValues();
      if (values.length <= 1) return jsonOut_({ ok: true, replies: [] });
      const headers = values[0];
      const replies = values.slice(1).map(function (row) {
        const obj = {};
        headers.forEach(function (h, i) { obj[h] = row[i]; });
        return obj;
      });
      return jsonOut_({ ok: true, replies: replies });
    }

    const fullName = String(body.full_name || "").trim().slice(0, 120);
    if (!fullName || typeof body.attending !== "boolean") {
      return jsonOut_({ ok: false, error: "invalid_payload" });
    }

    const attending = Boolean(body.attending);
    const events = String(body.events || (attending ? "Both days (Sept 17 & 18)" : "Declined")).slice(0, 60);
    const guestCount = attending ? Math.min(10, Math.max(1, Number(body.guest_count) || 1)) : 0;
    const guestNames = attending ? String(body.guest_names || "").trim().slice(0, 600) : "";
    const dietary = attending ? String(body.dietary || "").trim().slice(0, 600) : "";
    const transfer = attending ? Boolean(body.transfer) : false;
    const airport = attending && transfer ? String(body.airport || "").trim().slice(0, 60) : "";
    const message = String(body.message || "").trim().slice(0, 1500);
    const id = String(body.id || "rsvp_" + Date.now());
    const submittedAt = new Date().toISOString();

    const sheet = getOrCreateSheet_();
    sheet.appendRow([
      id,
      submittedAt,
      fullName,
      attending,
      events,
      guestCount,
      guestNames,
      dietary,
      transfer,
      airport,
      message
    ]);

    const notifyEmail = getNotifyEmail_();
    if (notifyEmail) {
      const status = attending ? events + " (" + guestCount + ")" : "Declined";
      MailApp.sendEmail({
        to: notifyEmail,
        subject: "New RSVP (Keller & Julia) — " + fullName + " (" + status + ")",
        body: [
          "Guest: " + fullName,
          "Attendance: " + status,
          attending ? "Companions: " + (guestNames || "—") : "",
          attending ? "Allergies / Dietary: " + (dietary || "—") : "",
          attending ? "Airport Transfer: " + (transfer ? "Yes" + (airport ? " (" + airport + ")" : "") : "No") : "",
          "Note: " + (message || "—")
        ]
          .filter(Boolean)
          .join("\n")
      });
    }

    return jsonOut_({ ok: true, id: id });
  } catch (err) {
    return jsonOut_({ ok: false, error: "server_error" });
  }
}
