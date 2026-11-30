// 作品の一覧。新しい作品は、下の WORKS の中に { ... }, を1つ足すだけで表示される。
// 動画ファイルは portfolio\works フォルダに入れる。
// 実在のお店や会社の動画は、相手から「掲載してよい」と文章で許可をもらってから載せる。
//
// 書き方（例）
// {
//   genre: "salon",                      // 業種（下の GENRES の id）。業種ボタンを押すとこの動画へ移動する
//   title: "髪質改善サロンの紹介動画",   // 作品の名前
//   client: "美容室（新潟市）",           // お店や会社の種類と地域。許可がなければ名前は書かない
//   length: "27秒",                      // 動画の長さ
//   video: "works/ファイル名.mp4",        // 動画の場所
//   poster: "works/ファイル名.jpg",      // 再生前に見せる表紙の画像（省略可）
//   note: "朝の悩みから、お店の強みへつなぐ構成",  // ひと言の説明
// },

const SITE = {
  brand: "maai（間合い）",        // 屋号。ロゴの見た目は index.html の logo の部分
  brandEn: "maai",
  name: "本間 広志朗",            // 「つくる人」に表示する本人の名前
  email: "hksr.creates@gmail.com",
  area: "新潟市",
  // お問い合わせフォームの送信先。Formspree に登録して表示された
  // 「https://formspree.io/f/xxxxxxx」の形のURLを、下の "" の中に貼る。
  // 空のままなら、送信ボタンでメールの作成画面が開く（外部サービスは使わない）。
  formEndpoint: "https://formspree.io/f/xeagbzzp",
};

// 業種ボタン。id はページのURLの末尾（例: …/#salon）にも使われる
const GENRES = [
  { id: "salon", label: "美容室・サロンの紹介" },
  { id: "studio", label: "ジム・スタジオの紹介" },
  { id: "food", label: "飲食店・お店の紹介" },
  { id: "product", label: "商品・サービスの紹介" },
  { id: "company", label: "会社紹介・採用" },
  { id: "event", label: "イベントの告知" },
];

const WORKS = [
  // ここに作品を追加する
  {
    genre: "salon",
    title: "髪質改善サロンの紹介",
    client: "架空のお店の見本",
    length: "23秒",
    video: "works/sample_nagi.mp4",
    poster: "works/sample_nagi.jpg",
    note: "朝の悩みから、髪が整う瞬間、お店の約束までを落ち着いたトーンで",
  },
  {
    genre: "studio",
    title: "ピラティススタジオの紹介",
    client: "架空のお店の見本",
    length: "19秒",
    video: "works/sample_rin.mp4",
    poster: "works/sample_rin.jpg",
    note: "呼吸のリズムに合わせて広がる円で、静かな空気感を表現",
  },
  {
    genre: "studio",
    title: "パーソナルジムの紹介",
    client: "架空のお店の見本",
    length: "17秒",
    video: "works/sample_forma.mp4",
    poster: "works/sample_forma.jpg",
    note: "伸びていくグラフで、続けるほど変わる体を力強く",
  },
  {
    genre: "food",
    title: "カフェの紹介",
    client: "架空のお店の見本",
    length: "17秒",
    video: "works/sample_tsumugi.mp4",
    poster: "works/sample_tsumugi.jpg",
    note: "ゆらぐ湯気と温かい色で、くつろげるお店の時間を",
  },
  {
    genre: "product",
    title: "スキンケア商品の紹介",
    client: "架空の商品の見本",
    length: "17秒",
    video: "works/sample_shizuku.mp4",
    poster: "works/sample_shizuku.jpg",
    note: "ボトルに流れる光で、商品の清潔感と使いやすさを",
  },
  {
    genre: "company",
    title: "建設会社の採用動画",
    client: "架空の会社の見本",
    length: "17秒",
    video: "works/sample_sorai.mp4",
    poster: "works/sample_sorai.jpg",
    note: "図面の線で建物が描かれていく様子に、仕事のやりがいを重ねて",
  },
  {
    genre: "event",
    title: "冬のマーケットの告知",
    client: "架空のイベントの見本",
    length: "16秒",
    video: "works/sample_market.mp4",
    poster: "works/sample_market.jpg",
    note: "またたく灯りで、冬のイベントのわくわく感と日程を",
  },
];
