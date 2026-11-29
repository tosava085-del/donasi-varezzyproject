// Pemanggil API BuatQris. Hanya jalan di server; kredensial dari environment variable.
const BASE = process.env.BUATQRIS_BASE_URL || "https://api.buatqris.site";

async function callApi(action, params = {}) {
  const body = new URLSearchParams({
    action,
    account_id: process.env.BUATQRIS_ACCOUNT_ID || "",
    secret_token: process.env.BUATQRIS_SECRET || "",
    app_name: "donasi-qris",
    ...params,
  });
  const r = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  let json;
  try { json = await r.json(); }
  catch { json = { success: false, message: "Respons tidak valid dari penyedia QRIS" }; }
  return { status: r.status, json };
}

const configured = () => !!(process.env.BUATQRIS_ACCOUNT_ID && process.env.BUATQRIS_SECRET);
module.exports = { callApi, configured };
