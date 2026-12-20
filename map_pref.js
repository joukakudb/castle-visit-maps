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
async function fetchCastles(prefCode) {
const url =
  `${SUPABASE_URL}/rest/v1/vw_castle_search` +
  `?prefecture_id=eq.${prefCode}` +
  `&select=id,name_jp,latitude,longitude`;

  const res = await fetch(url, {
    headers: {
      apikey: API_KEY,
      Authorization: `Bearer ${API_KEY}`

    }
  });

  return await res.json();
}


// ===============================
// 城を全部プロット（MarkerCluster使用）
// ===============================
async function plotCastles() {
  const castles = await fetchCastles(prefCode);

  castles.forEach(c => {
    if (!c.latitude || !c.longitude) return;

    const marker = L.marker([c.latitude, c.longitude])
      .bindPopup(`
        <a href="https://joukakudb-production.weweb.io/castle-detail/${c.id}" 
           target="_blank"
           style="text-decoration: underline; color: #1a73e8; font-weight: bold;">
          ${c.name_jp}
        </a>
      `);

    window.castleLayer.addLayer(marker);
  });

  if (window.castleLayer.getLayers().length > 0) {
    map.fitBounds(window.castleLayer.getBounds(), { padding: [20, 20] });
  }
}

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


// ===============================
// 実行（読み込みを少し遅らせる）
// ===============================
setTimeout(() => {
  plotCastles();
}, 500);
