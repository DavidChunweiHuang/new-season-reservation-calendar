/**
 * 進櫃預約月曆：回傳某一天已被預約的時段。
 *
 * Ragic 金鑰只放在 Vercel 環境變數 RAGIC_API_KEY（服務帳戶的金鑰，只能檢視預約表），
 * 不會進到前端，也只回傳時段，不把整筆預約資料送到瀏覽器。
 *
 * GET /api/taken?date=2026/12/29 -> { "taken": ["12:00", "15:30"] }
 */
const SHEET_URL = "https://ap11.ragic.com/thesunalley/product-management/3";
const DATE_FIELD = "1000456";
const TIME_FIELD = "時段選擇";

module.exports = async function handler(req, res) {
  const key = process.env.RAGIC_API_KEY;
  if (!key) return res.status(500).json({ error: "RAGIC_API_KEY is not set" });

  const date = String((req.query && req.query.date) || "");
  if (!/^\d{4}\/\d{2}\/\d{2}$/.test(date)) {
    return res.status(400).json({ error: "date must be YYYY/MM/DD" });
  }

  try {
    const url = `${SHEET_URL}?api&where=${DATE_FIELD},eq,${encodeURIComponent(date)}`;
    const response = await fetch(url, { headers: { Authorization: `Basic ${key}` } });
    const result = await response.json();

    // Ragic 認證或權限失敗時也可能回 HTTP 200，只在內容裡寫 status: "ERROR"
    if (!response.ok || result.status === "ERROR") {
      console.error("Ragic error", response.status, result.code, result.msg);
      return res.status(502).json({ error: "Ragic request failed" });
    }

    const taken = Object.values(result)
      .map((item) => item && item[TIME_FIELD])
      .filter(Boolean);

    res.setHeader("Cache-Control", "s-maxage=10");
    return res.status(200).json({ taken });
  } catch (error) {
    console.error("Ragic fetch failed", error.message);
    return res.status(502).json({ error: "Ragic request failed" });
  }
};
