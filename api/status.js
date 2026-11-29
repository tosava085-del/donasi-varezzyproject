// GET /api/status?id=TRANSACTION_ID  -> cek status (batas 1x per 20 detik per transaksi)
const { callApi, configured } = require("../lib/buatqris");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!configured()) return res.status(500).json({ success: false, message: "Server belum dikonfigurasi" });
  const id = String((req.query && req.query.id) || "");
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return res.status(400).json({ success: false, message: "ID tidak valid" });

  try {
    const { status, json } = await callApi("api_check_status", { transaction_id: id });
    if (status === 429) return res.status(429).json({ success: false, message: "Terlalu sering", retry_after: json.retry_after || 20 });
    if (!json.success) return res.status(200).json({ success: false, message: json.message || "Gagal cek status" });
    const d = json.data || {};
    return res.status(200).json({ success: true, data: { status: d.status, total_amount: d.total_amount } });
  } catch (e) {
    return res.status(502).json({ success: false, message: "Penyedia QRIS tidak merespons" });
  }
};
