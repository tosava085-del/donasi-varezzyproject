// POST /api/create  {amount, description}  -> buat QRIS V1 (biaya admin dibebankan ke pembeli)
const { callApi, configured } = require("../lib/buatqris");
const MIN = parseInt(process.env.MIN_AMOUNT || "1000", 10);
const MAX = parseInt(process.env.MAX_AMOUNT || "5000000", 10);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ success: false, message: "Gunakan POST" });
  if (!configured()) return res.status(500).json({ success: false, message: "Server belum dikonfigurasi" });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  const amount = Math.round(Number(b.amount));
  if (!Number.isFinite(amount) || amount < MIN || amount > MAX)
    return res.status(400).json({ success: false, message: `Nominal harus antara Rp ${MIN} dan Rp ${MAX}` });

  const params = {
    amount: String(amount),
    description: String(b.description || "Donasi").slice(0, 100),
    fee_by: "buyer", // biaya admin ditambahkan ke tagihan pembeli
  };
  if (process.env.BUATQRIS_METHOD) params.qris_method = process.env.BUATQRIS_METHOD;
  if (process.env.TEST_MODE === "1") params.test = "1";

  try {
    const { json } = await callApi("api_create_qris", params);
    if (!json.success) return res.status(200).json({ success: false, message: json.message || "Gagal membuat QRIS" });
    const d = json.data || {};
    // hanya kirim field yang dibutuhkan browser
    return res.status(200).json({
      success: true,
      data: {
        transaction_id: d.transaction_id,
        amount: d.amount,
        total_amount: d.total_amount,
        amount_uniq: d.amount_uniq,
        admin_fee: d.admin_fee,
        qr: d.qr_url || d.qris_image,
        expired_at: d.expired_at,
        status: d.status,
      },
    });
  } catch (e) {
    return res.status(502).json({ success: false, message: "Penyedia QRIS tidak merespons. Coba lagi." });
  }
};
