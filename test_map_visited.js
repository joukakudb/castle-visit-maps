// ===============================
// 設定（あなたの Supabase プロジェクト URL を入れる）
// ===============================
const SUPABASE_URL = "https://sivzmjozrtbuedjzjxgw.supabase.co";
const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpdnptam96cnRidWVkanpqeGd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjUwMDgsImV4cCI6MjA5NTcwMTAwOH0.Mix2bOL-r8ZhWq88Ai386QAk0oCBOovN-GrlWIu9CGY";


// ===============================
// URLパラメータから都道府県コードを取得
// 例: /map_pref.html?pref=02
// ===============================
const params = new URLSearchParams(location.search);
const prefCode = params.get("pref");  // "01"〜"47"


// ===============================
// Supabase（by_pref）から都道府県内の城を取得
// ===============================
// by_pref のカラム名：
//   - prefecture_id（都道府県コード）
//   - castle_id
//   - name_jp
//   - latitude
//   - longitude
//   - deleteflag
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
console.log("取得URL:", url);
console.log("HTTPステータス:", res.status);
console.log("取得データ:", data);
    if (!res.ok) {
      throw new Error(
        `Supabase取得エラー: ${JSON.stringify(data)}`
      );
    }

    if (!Array.isArray(data)) {
      throw new Error("取得データが配列ではありません");
    }

    allCastles.push(...data);

    console.log(`取得中: ${allCastles.length}件`);

    if (data.length < pageSize) break;
  }

  console.log("訪問済みの城の総取得件数:", allCastles.length);

  return allCastles;
}

// ===============================
// 城を全部プロット（MarkerCluster使用）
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

    if (!res.ok) {
      throw new Error(
        `Supabase取得エラー: ${JSON.stringify(data)}`
      );
    }

    if (!Array.isArray(data)) {
      throw new Error("取得データが配列ではありません");
    }

    allCastles.push(...data);

    console.log(
      `取得中: ${allCastles.length}件`
    );

    if (data.length < pageSize) break;
  }

  console.log(
    "訪問済みの城の総取得件数:",
    allCastles.length
  );

  return allCastles;
}
  castles.forEach(c => {
    if (!c.latitude || !c.longitude) return;

    const marker = L.marker([c.latitude, c.longitude])      
  // 城名を常時表示し、クリックで詳細ページを開く
marker.bindTooltip(`
  <a href="https://myvisitrecord-production.weweb.io/castle_detail/${c.id}"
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
  });

  if (window.castleLayer.getLayers().length > 0) {
    map.fitBounds(window.castleLayer.getBounds(), { padding: [20, 20] });
  }
}
// 訪問済みの城を地図に表示
plotCastles().catch(error => {
  console.error("マーカー表示エラー:", error);
});

fetch('./layers.json')
  .then(response => response.json())
  .then(layers => {

    const layerInfo = layers[prefCode];

    if (!layerInfo) return;

    const csLayer = L.tileLayer(
      layerInfo.url,
      {
        attribution: layerInfo.attribution,
        maxZoom: 18
      }
    );

    window.layerControl.addBaseLayer(
  csLayer,
  layerInfo.name
  );

  map.on('baselayerchange', function (e) {

  // CS立体図が選ばれた時だけ
  if (e.name === layerInfo.name) {

    // Leafletの処理が終わってから実行
    setTimeout(() => {

      // 標準地図を下に追加
      if (!map.hasLayer(std)) {
        map.addLayer(std);
      }

      // CS立体図を上に追加
      if (!map.hasLayer(csLayer)) {
        map.addLayer(csLayer);
      }

    }, 0);
  }
});

  })
  .catch(error => console.error(error));
