// ===============================
// 設定
// ===============================
const SUPABASE_URL = "https://sivzmjozrtbuedjzjxgw.supabase.co";
const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpdnptam96cnRidWVkanpqeGd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjUwMDgsImV4cCI6MjA5NTcwMTAwOH0.Mix2bOL-r8ZhWq88Ai386QAk0oCBOovN-GrlWIu9CGY";


// ===============================
// URLパラメータから都道府県コードを取得
// CS立体図の切り替えにのみ使用
// ===============================
const params = new URLSearchParams(location.search);
const prefCode = params.get("pref");

// ===============================
// Supabaseから訪問済みの城を全件取得
// 500件ずつ分割取得
// ===============================
async function fetchCastles() {
  const allCastles = [];
  const pageSize = 500;

  for (let offset = 0; ; offset += pageSize) {
    const url =
      `${SUPABASE_URL}/rest/v1/vw_castle_search` +
      `?is_visited=eq.true` +
      `&select=id,name_jp,latitude,longitude` +
      `&order=id.asc` +
      `&limit=${pageSize}` +
      `&offset=${offset}`;

    const res = await fetch(url, {
      headers: {
        apikey: API_KEY,
        Authorization: `Bearer ${API_KEY}`
      }
    });

    const data = await res.json();
console.log(
  "Content-Range:",
  res.headers.get("Content-Range")
);
    console.log("取得URL:", url);
    console.log("HTTPステータス:", res.status);

    if (!res.ok) {
      console.error("Supabaseエラー:", data);
      throw new Error(
        `Supabase取得エラー: ${JSON.stringify(data)}`
      );
    }

    if (!Array.isArray(data)) {
      throw new Error("取得データが配列ではありません");
    }

    allCastles.push(...data);

    console.log(`取得中: ${allCastles.length}件`);

    // 最後のページなら終了
    if (data.length < pageSize) {
      break;
    }
  }

  console.log(
    "訪問済みの城の総取得件数:",
    allCastles.length
  );

  return allCastles;
}

// ===============================
// 城を地図に表示（MarkerCluster使用）
// ===============================
async function plotCastles() {
  const castles = await fetchCastles();

  console.log("マーカー作成対象:", castles.length);

  // 重複表示を防止
  window.castleLayer.clearLayers();

  let markerCount = 0;

  castles.forEach(c => {
    const lat = Number(c.latitude);
    const lng = Number(c.longitude);

    // 緯度・経度が不正な場合はスキップ
    if (
      c.latitude == null ||
      c.longitude == null ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      console.warn("座標不正の城:", c);
      return;
    }

    // マーカー作成
    const marker = L.marker([lat, lng]);

    // 城名を常時表示し、クリックで詳細ページを開く
    marker.bindTooltip(`
      <a href="https://myvisitrecord-production.weweb.io/castle_detail/${encodeURIComponent(c.id)}"
         target="_blank"
         rel="noopener noreferrer"
         style="color: #1a73e8; text-decoration: underline; font-weight: bold;">
        ${c.name_jp}
      </a>
    `, {
      permanent: true,
      direction: "top",
      offset: [0, -10],
      opacity: 0.9,
      interactive: true
    });

    window.castleLayer.addLayer(marker);
    markerCount++;
  });

  console.log("マーカー作成件数:", markerCount);

  // 全マーカーが収まるように地図を調整
  if (markerCount > 0) {
    map.fitBounds(window.castleLayer.getBounds(), {
      padding: [20, 20]
    });
  }
}

// ===============================
// 訪問済みの城を地図に表示
// ===============================
plotCastles().catch(error => {
  console.error("マーカー表示エラー:", error);
});

// =============
