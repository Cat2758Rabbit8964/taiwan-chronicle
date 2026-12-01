'use strict';
/* 失落的少女世界:粉紅色的門打開後的尋人遊戲。買車票(步數)走訪台灣,依來信找到歷史上的女性。
   遊戲邏輯(GirlSim)與畫面分開,方便模擬。需要 el()、show()(game.js)、Escape.ask(escape.js)、Hall(hall.js)。 */
const GR_STEPS = 20, GR_HOPS = 6;
const GR_STARTS = ['台北', '板橋', '桃園', '台中', '台南', '高雄', '花蓮'];   // 六都所在車站(新北為板橋)加花蓮
// 節點座標:依實際經緯度投影(太近的點推開幾個像素);大台北另開放大框,金門在插圖框內。標籤位置 r 右、l 左、t 上、b 下
const GR_NODES = {
  基隆: [304, 58, 'l'],
  七堵: [284, 93, 'r'],
  南港: [198, 129, 'b'],
  松山: [174, 131, 't'],
  台北: [125, 132, 't'],
  萬華: [112, 146, 'b'],
  板橋: [83, 162, 't'],
  樹林: [51, 182, 'b'],
  桃園: [513, 112, 't'],
  中壢: [492, 121, 'l'],
  新竹: [432, 160, 'l'],
  竹南: [410, 190, 'l'],
  苗栗: [397, 221, 'r'],
  豐原: [373, 303, 'r'],
  台中: [364, 333, 'r'],
  後龍: [387, 208, 'l'],
  大甲: [350, 279, 'l'],
  沙鹿: [332, 311, 'l'],
  彰化: [329, 347, 'l'],
  員林: [336, 379, 'r'],
  田中: [341, 406, 'r'],
  斗六: [329, 444, 'r'],
  斗南: [315, 454, 'l'],
  嘉義: [305, 504, 'l'],
  新營: [277, 549, 'l'],
  善化: [273, 594, 'r'],
  台南: [251, 630, 'l'],
  岡山: [272, 683, 'r'],
  新左營: [274, 708, 'l'],
  高雄: [271, 724, 'l'],
  鳳山: [287, 725, 'b'],
  屏東: [316, 715, 'r'],
  潮州: [328, 746, 'r'],
  枋寮: [342, 793, 'l'],
  大武: [415, 794, 'r'],
  台東: [468, 683, 'l'],
  池上: [491, 596, 'l'],
  玉里: [513, 543, 'l'],
  光復: [539, 455, 'l'],
  花蓮: [582, 371, 'l'],
  新城: [591, 336, 'l'],
  蘇澳新: [635, 210, 'l'],
  羅東: [623, 193, 'l'],
  宜蘭: [619, 172, 'l'],
  頭城: [634, 145, 'l'],
  瑞芳: [630, 80, 'l'],
  澎湖: [100, 481, 'b'],
  綠島: [555, 717, 'b'],
  金門: [85, 310, 'b'],
};
const GR_VIEW = [710, 940];
const GR_BOXES = { tpe: [8, 8, 344, 204], kin: [8, 236, 160, 112] };
const GR_INSET = ["基隆", "七堵", "南港", "松山", "台北", "萬華", "板橋", "樹林"];
const GR_REAL = {"基隆": [614, 74], "七堵": [609, 85], "南港": [583, 95], "松山": [576, 96], "台北": [562, 96], "萬華": [558, 100], "板橋": [549, 105], "樹林": [540, 111]};   // 放大框內各站在主圖上的實際位置
// 海岸線:Natural Earth 10m(公共領域)
const GR_LAND = 'M654.2 121.8L637.3 142.2L634.6 146.5L632.5 152.5L631.1 159.5L630.6 166.3L630.8 173.0L633.8 186.9L633.7 190.4L632.4 194.0L632.5 201.3L635.6 206.9L641.5 210.5L648.5 211.8L648.5 213.4L645.5 213.1L642.7 213.4L640.4 214.1L638.7 215.3L641.1 219.8L642.3 225.7L641.6 230.7L636.2 233.8L635.7 236.0L636.4 238.7L638.0 241.1L638.5 243.6L636.2 245.8L630.6 249.0L624.2 256.3L624.0 259.1L624.4 265.4L623.4 267.8L622.2 269.9L621.5 272.8L621.0 278.5L620.5 280.0L619.6 281.2L619.1 282.4L620.1 283.9L620.3 284.1L620.9 284.8L621.7 286.1L622.3 287.4L622.5 288.4L621.2 290.6L616.0 295.7L610.3 303.5L606.1 306.8L604.8 308.6L605.4 310.5L604.6 311.9L598.6 316.4L596.3 318.6L593.8 324.0L591.2 335.0L584.5 344.9L583.1 348.8L583.3 353.1L584.9 357.8L586.3 359.8L587.5 360.8L588.3 362.0L588.3 364.9L587.3 368.2L584.0 373.4L583.3 376.5L583.0 382.3L580.1 397.0L574.3 412.5L567.0 448.7L562.7 457.5L552.7 515.6L548.6 539.6L546.5 544.0L540.1 552.6L537.7 557.0L535.9 562.6L534.6 573.0L534.7 582.2L533.8 591.0L529.4 600.0L527.5 602.0L523.2 605.1L521.2 607.1L520.3 609.2L518.8 614.5L514.4 622.2L511.8 634.1L509.8 639.4L500.6 652.9L499.4 655.4L486.8 666.1L483.8 669.6L483.4 672.0L484.0 677.7L483.8 680.2L482.7 683.2L480.8 686.4L476.5 691.9L472.2 695.9L457.6 705.7L447.8 716.6L445.4 717.8L443.5 720.3L438.8 732.6L436.4 737.2L429.2 746.4L426.2 751.8L424.5 763.1L420.2 778.4L411.5 793.7L410.3 798.9L408.8 813.6L409.0 827.0L409.8 874.3L408.4 881.0L406.1 886.5L403.0 888.7L399.4 892.1L399.5 899.8L400.8 908.2L400.5 913.6L396.4 907.4L390.3 902.6L383.2 899.4L376.0 897.6L375.7 903.7L373.6 905.8L370.5 905.1L367.2 902.2L367.0 900.1L368.1 893.6L363.1 885.2L362.7 882.9L362.8 881.1L363.1 878.1L363.1 868.2L363.7 865.4L365.9 862.1L366.4 859.4L348.4 812.1L346.9 809.5L341.9 803.2L337.9 794.2L336.1 791.6L328.7 785.7L325.8 784.0L324.8 783.7L323.8 783.0L322.9 779.6L322.3 778.4L318.4 775.8L309.3 771.4L305.2 768.5L300.9 764.7L298.8 763.4L296.2 762.2L294.7 762.3L293.1 762.9L291.1 763.0L279.3 753.7L268.3 738.0L279.9 752.1L278.5 745.4L276.6 741.7L275.1 738.8L270.3 733.2L262.1 725.6L259.0 721.7L257.5 717.4L259.5 713.2L260.5 709.5L259.1 704.2L256.7 699.0L252.2 692.0L248.1 682.8L247.1 678.6L247.2 676.0L248.6 672.7L248.9 670.5L248.4 669.3L247.2 668.5L246.0 667.3L245.5 665.2L242.9 660.7L242.3 658.9L240.3 646.5L239.5 640.8L237.8 637.5L234.3 633.9L238.6 630.8L241.0 625.3L240.0 620.6L234.3 619.7L233.2 621.4L232.2 624.5L230.6 626.9L227.6 626.8L226.4 624.8L226.9 618.4L226.2 616.2L222.5 614.6L220.4 616.4L218.7 619.1L216.2 619.7L213.6 617.4L212.9 614.3L213.5 611.2L214.6 609.1L217.3 607.7L220.6 607.2L223.4 606.3L224.4 603.6L223.1 602.2L214.6 600.0L214.6 598.3L221.7 598.2L221.0 595.8L217.1 592.5L214.6 589.5L215.2 585.9L217.5 584.6L220.0 583.8L221.2 581.5L220.4 577.9L219.2 575.0L220.0 572.3L221.3 568.9L223.3 566.5L222.9 564.4L223.3 562.4L226.4 554.3L227.8 552.7L230.1 552.1L226.8 549.8L228.2 546.1L231.7 545.9L234.6 544.6L235.9 545.0L235.2 542.1L233.2 543.6L231.5 543.2L229.3 543.1L229.2 540.1L231.4 535.0L234.8 534.7L239.6 534.8L236.3 525.3L232.5 518.0L234.3 514.7L234.3 512.9L231.5 511.5L231.9 510.0L233.5 508.1L234.3 505.8L238.0 501.0L230.2 501.5L230.0 493.6L234.2 488.9L234.0 474.0L234.6 462.9L237.2 454.0L241.1 447.1L242.3 438.0L244.4 430.1L245.5 427.4L251.1 420.0L252.0 417.5L252.7 416.1L257.8 412.3L259.2 409.5L260.7 403.1L261.8 400.4L268.2 394.3L270.0 391.7L272.5 384.7L276.2 377.7L281.4 363.1L283.9 358.9L286.6 356.2L288.8 354.7L290.8 353.7L292.2 352.4L292.8 349.7L293.9 347.2L298.5 343.6L299.6 340.9L300.1 331.7L300.9 329.2L303.4 326.9L313.6 315.0L314.2 314.3L314.9 311.3L317.9 308.8L319.9 303.1L322.3 292.0L330.8 277.4L333.3 268.5L336.4 263.5L348.4 250.2L355.0 243.0L356.6 239.4L357.4 233.4L359.4 228.4L364.8 219.0L366.2 213.4L367.6 211.0L373.7 209.2L375.5 207.3L376.5 204.9L377.7 202.7L381.5 198.8L385.7 195.7L390.8 194.4L397.3 195.6L396.4 190.7L398.9 187.4L402.2 184.0L403.9 178.8L404.6 177.2L407.9 175.6L409.2 170.7L414.3 160.5L416.3 157.8L416.9 156.4L416.9 154.9L416.3 153.2L415.3 151.2L416.6 148.6L418.2 146.9L418.3 146.8L419.6 144.8L420.2 141.4L420.9 138.8L422.8 136.2L425.2 134.3L427.5 133.5L427.3 132.4L427.9 129.8L429.9 124.3L431.8 121.3L439.8 108.6L446.1 101.2L452.7 95.7L469.3 90.3L473.2 87.9L476.6 85.0L480.7 82.8L488.8 79.9L507.0 76.6L517.2 74.8L521.5 73.2L527.0 68.6L528.7 67.7L530.8 67.4L533.5 67.3L536.7 68.4L538.4 70.7L539.5 73.2L540.9 74.6L544.0 73.3L540.8 68.2L535.5 63.0L532.8 61.3L533.5 58.8L535.2 57.5L536.9 56.7L537.6 55.9L539.5 51.3L542.4 46.0L548.3 40.7L557.0 36.3L567.0 34.1L576.8 35.2L580.9 38.2L589.9 50.9L593.2 57.6L594.3 57.1L596.7 56.4L599.5 56.1L601.5 56.7L601.4 57.5L600.4 58.6L599.5 60.2L599.6 62.2L600.5 63.3L603.9 65.6L604.6 66.5L606.1 68.0L609.6 69.3L651.1 79.2L654.0 81.1L652.5 84.4L652.1 87.0L652.8 91.6L655.0 99.4L657.4 103.1L659.3 103.9L665.6 103.0L668.9 103.3L672.7 104.3L676.1 106.0L677.9 108.3L659.2 117.5L654.2 121.8ZM572.7 877.2L576.9 880.4L578.7 882.7L578.4 885.2L573.5 886.8L566.8 884.1L560.7 879.7L557.2 876.3L558.2 873.8L558.2 871.5L557.3 869.4L555.7 867.4L573.4 867.4L573.4 869.0L573.0 870.0L572.2 872.2L571.9 874.9L572.7 877.2ZM116.6 471.9L120.9 479.7L122.1 483.4L121.5 486.1L119.8 484.3L117.5 482.8L114.9 482.3L111.3 484.3L108.8 484.6L107.5 485.3L106.8 486.6L105.9 490.3L105.3 491.4L101.0 493.9L96.7 494.5L92.3 492.8L87.9 488.4L89.0 486.1L91.5 489.0L95.1 489.8L99.0 488.7L102.2 486.1L100.0 485.3L98.2 484.2L96.8 482.8L95.5 480.8L95.0 481.6L95.0 481.9L94.9 482.1L93.9 482.6L93.7 478.9L93.9 475.3L95.5 475.3L97.4 475.8L104.2 471.6L108.4 470.1L107.2 474.1L106.7 475.3L110.4 474.2L113.2 474.5L115.2 474.3L116.6 471.9ZM76.0 471.9L78.9 462.5L81.7 459.7L85.6 463.0L83.3 464.4L81.7 467.6L79.2 475.3L79.1 477.4L79.7 479.1L79.4 480.3L76.7 480.8L74.7 480.9L73.3 481.1L72.2 481.6L71.1 482.6L67.7 482.6L68.3 480.7L69.4 479.5L71.1 479.0L73.4 478.8L75.3 478.1L75.9 476.2L76.0 471.9ZM98.7 465.6L97.9 462.5L96.1 459.8L92.2 455.9L97.2 452.2L100.2 453.8L103.1 456.3L104.3 459.0L102.1 461.1L103.0 464.3L101.7 466.4L99.7 466.9L98.7 465.6ZM548.2 717.5L547.0 713.6L547.5 713.1L556.6 712.4L557.6 713.0L558.2 714.7L557.5 718.3L556.7 719.8L556.4 721.3L556.7 722.8L556.6 723.8L555.9 723.6L554.4 723.6L553.6 723.4L553.2 722.9L550.8 721.9L548.2 717.5ZM205.7 511.4L218.3 498.6L227.9 486.3L230.2 485.7L222.0 499.0L217.9 503.0L215.3 506.3L211.9 509.7L209.2 511.6L205.1 514.8L202.3 516.3L205.7 511.4Z';
const GR_KINMEN = 'M99.3 263.9L115.9 260.5L131.7 274.9L142.1 302.8L139.8 322.2L131.2 332.5L116.1 323.0L104.8 319.4L86.7 321.2L70.9 331.1L62.2 344.7L54.7 348.5L45.9 344.3L39.9 343.9L34.6 341.6L32.1 337.0L33.0 335.3L37.8 329.2L39.4 326.4L39.8 321.9L39.6 316.4L37.9 306.8L34.1 297.6L33.5 292.9L36.9 290.9L53.8 282.7L76.2 297.2L91.8 295.4L94.1 276.0L99.3 263.9Z';
const GR_RAIL = [
  ['基隆', '七堵', '南港', '松山', '台北', '萬華', '板橋', '樹林', '桃園', '中壢', '新竹', '竹南', '苗栗', '豐原', '台中', '彰化', '員林', '田中', '斗六', '斗南', '嘉義', '新營', '善化', '台南', '岡山', '新左營', '高雄', '鳳山', '屏東', '潮州', '枋寮', '大武', '台東', '池上', '玉里', '光復', '花蓮', '新城', '蘇澳新', '羅東', '宜蘭', '頭城', '瑞芳', '七堵'],
  ['竹南', '後龍', '大甲', '沙鹿', '彰化'],   // 海線
];
// 本島港口依海岸順序排成一圈;沿圈相隔兩港以內可以一步抵達
const GR_LOOP = ['基隆', '蘇澳新', '花蓮', '台東', '高雄', '台南', '沙鹿', '台北'];
// 地圖上沿海航線經過的海面轉折點(依序對應 GR_LOOP 的每一段)
const GR_SEA = [[[643, 52], [696, 96], [677, 161], [672, 208]], [[669, 260], [636, 330]], [[617, 434], [596, 538], [558, 629], [510, 691]], [[458, 772], [443, 889], [403, 933], [348, 902], [308, 816], [243, 754]], [[220, 676]], [[196, 590], [184, 499], [200, 421], [260, 348]], [[308, 252], [372, 156], [434, 88], [505, 57], [539, 57]], [[553, 39], [586, 20], [615, 44]]];
const GR_ISLES = [['澎湖', '高雄'], ['澎湖', '沙鹿'], ['金門', '台北'], ['金門', '基隆'], ['金門', '沙鹿'], ['綠島', '台東']];
const GR_FERRY = [...GR_ISLES, ...GR_LOOP.flatMap((a, i) => [1, 2].map((k) => [a, GR_LOOP[(i + k) % GR_LOOP.length]]))];
const GR_PORT = { 沙鹿: '台中港', 台南: '安平港', 高雄: '高雄港', 台北: '大稻埕', 基隆: '基隆港', 蘇澳新: '蘇澳港', 花蓮: '花蓮港', 台東: '富岡漁港' };

const GR_ADJ = (() => {
  const a = {}; for (const n of Object.keys(GR_NODES)) a[n] = new Set();
  for (const line of GR_RAIL) for (let i = 1; i < line.length; i++) { a[line[i - 1]].add(line[i]); a[line[i]].add(line[i - 1]); }
  return a;
})();
// 一步能到的地方:沿鐵路最多 GR_HOPS 站,或搭一段船
function grReach(from) {
  const out = new Map(); let front = [from]; const seen = new Set([from]);
  for (let d = 1; d <= GR_HOPS; d++) {
    const next = [];
    for (const n of front) for (const m of GR_ADJ[n]) if (!seen.has(m)) { seen.add(m); next.push(m); out.set(m, { by: 'rail', d }); }
    front = next;
  }
  for (const [x, y] of GR_FERRY) { const to = x === from ? y : y === from ? x : null; if (to && !out.has(to)) out.set(to, { by: 'ship', d: 1 }); }
  return out;
}

class GirlSim {
  constructor(women, start, rnd) {
    this.women = women; this.at = start; this.steps = GR_STEPS; this.found = []; this.mail = []; this.visited = new Set([start]); this.rnd = rnd || Math.random;   // 出發前沒有信,第一步之後才開始收信
  }
  // 寄一封信:優先挑還沒找到、也還沒寄過信的人
  send() {
    const left = this.women.filter((w) => !this.found.includes(w));
    if (!left.length) return null;
    const fresh = left.filter((w) => !this.mail.includes(w));
    const pool = fresh.length ? fresh : left;
    const w = pool[Math.floor(this.rnd() * pool.length)];
    this.mail.push(w); return w;
  }
  over() { return this.steps <= 0 || this.found.length === this.women.length; }
  move(to) {
    if (this.over() || !grReach(this.at).has(to)) return null;
    this.steps--; this.at = to; this.visited.add(to);
    const here = this.women.filter((w) => w.node === to && !this.found.includes(w));
    this.found.push(...here);
    if (!this.over()) this.send();
    return here;
  }
  score() { return this.found.length ? this.found.length * 100 + this.steps : 0; }   // 先比人數,同人數比剩下的步數
}

const grLetter = (w) => `${w.who}從${w.node}寄出的${w.item}`;
const GR_MSG_NOTE = { first: '本站依她的生平擬寫,並非本人說過的話。', third: '本站依公開資料撰寫,並非本人說過的話。', fiction: '虛構角色;本站依小說主題擬寫。' };

const Girls = {
  data: null,
  async enter(back) {
    if (!this.data) {
      show(el('p', { class: 'lead' }, '時光機啟動中…'));
      try { const r = await fetch('data/girls.json?v=20261186'); if (!r.ok) throw new Error(r.status); this.data = await r.json(); }
      catch (e) { return show(el('p', { class: 'err', role: 'alert' }, '資料載入失敗,請稍後再試。'), el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: back }, '返回'))); }
    }
    this.intro(back);
  },
  intro(back) {
    let start = GR_STARTS[0];
    const picks = GR_STARTS.map((n) => el('button', { type: 'button', class: `btn ghost grstart${n === start ? ' on' : ''}`, 'aria-pressed': String(n === start), onclick: (e) => {
      start = n; picks.forEach((b) => { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    } }, n));
    show(el('p', { class: 'persona' }, '粉紅色的門'), el('h2', {}, '失落的少女世界'),
      el('p', { class: 'scene' }, '在歷史的洪流中,曾有少女們對社會的想望被塵封在那個時代,留待後人們訴說給世人。'),
      el('p', { class: 'scene' }, '敬請踏上時光機,尋找及證明她們的存在……'),
      el('div', { class: 'card' }, el('h3', {}, '遊戲規則'), el('ul', { class: 'grrules' },
        el('li', {}, `你有 ${GR_STEPS} 張車票(步數)。`),
        el('li', {}, '遊戲目的:找到盡可能多的女性歷史人物。'),
        el('li', {}, `每張車票沿鐵路最多走 ${GR_HOPS} 站,或搭一段船。本島港口(⚓)沿海岸相隔兩港以內可直達,例如基隆可到台北、台中、蘇澳、花蓮。只有下車、下船的那一站能找到人。`),
        el('li', {}, '地圖不會提示哪裡有人。每次移動後會收到一封信,告訴你某個人在哪裡。')),
        el('h3', {}, '遊戲攻略'), el('ul', { class: 'grrules' },
        el('li', {}, '大城市比較會有人。'),
        el('li', {}, '有某個離島有很多人。'))),
      el('p', { class: 'lead' }, '選擇出發的車站:'), el('div', { class: 'row' }, picks),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => { this.sim = new GirlSim(this.data.women, start); this.board(back); } }, '出發'),
        Hall.on ? el('button', { class: 'btn ghost', type: 'button', onclick: () => Hall.page('girls', () => this.intro(back)) }, '看芳名錄') : null,
        el('button', { class: 'btn ghost', type: 'button', onclick: back }, '回到房間外')));
  },
  svg(reach, pick) {
    const S = (tag, attrs = {}, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); kids.forEach((c) => c !== null && c !== undefined && n.append(c)); return n; };
    const sim = this.sim, P = (n) => GR_NODES[n];
    const svg = S('svg', { viewBox: `0 0 ${GR_VIEW[0]} ${GR_VIEW[1]}`, class: 'grmap', role: 'group', 'aria-label': '台灣鐵路與航線地圖' },
      S('path', { d: GR_LAND, class: 'land' }));
    const line = (names, at) => S('polyline', { points: names.map((n) => at(n).slice(0, 2).join(',')).join(' '), class: 'rail' });
    const real = (n) => GR_REAL[n] || P(n);   // 主圖上用實際位置
    for (const l of GR_RAIL) svg.append(line(l, real));
    for (const n of GR_INSET) svg.append(S('circle', { cx: GR_REAL[n][0], cy: GR_REAL[n][1], r: '2.5', class: 'mini' }));
    // 大台北放大框與金門插圖框
    const [tx, ty, tw, th] = GR_BOXES.tpe, [kx, ky, kw, kh] = GR_BOXES.kin;
    const xs = GR_INSET.map((n) => GR_REAL[n][0]), ys = GR_INSET.map((n) => GR_REAL[n][1]);
    const area = [Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) - Math.min(...xs) + 12, Math.max(...ys) - Math.min(...ys) + 12];
    svg.append(S('rect', { x: area[0], y: area[1], width: area[2], height: area[3], class: 'area' }),
      S('line', { x1: tx + tw, y1: ty + 30, x2: area[0], y2: area[1], class: 'area' }),
      S('rect', { x: tx, y: ty, width: tw, height: th, rx: '8', class: 'box' }), S('text', { x: tx + 10, y: ty + 20, class: 'boxname' }, '大台北(放大)'),
      S('rect', { x: kx, y: ky, width: kw, height: kh, rx: '8', class: 'box' }), S('text', { x: kx + 10, y: ky + 20, class: 'boxname' }, '金門(位置示意)'),
      S('path', { d: GR_KINMEN, class: 'land' }),
      line(GR_INSET, P),
      S('line', { x1: P('樹林')[0], y1: P('樹林')[1], x2: tx + 4, y2: P('樹林')[1] + 22, class: 'rail' }),
      S('line', { x1: P('七堵')[0], y1: P('七堵')[1], x2: tx + tw - 4, y2: P('七堵')[1] + 12, class: 'rail' }));
    // 本島沿海航線:只畫相鄰港口,相隔兩港同樣可直達
    GR_LOOP.forEach((x, i) => {
      const y = GR_LOOP[(i + 1) % GR_LOOP.length], pts = [real(x), ...GR_SEA[i], real(y)];
      let d = `M${pts[0][0]},${pts[0][1]}`;   // 以轉折點之間的中點串成平滑曲線
      for (let k = 1; k < pts.length - 1; k++) {
        const end = k === pts.length - 2 ? pts[k + 1] : [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2];
        d += ` Q${pts[k][0]},${pts[k][1]} ${end[0]},${end[1]}`;
      }
      svg.append(S('path', { d, class: 'ferry coast' }));
    });
    for (const [x, y] of GR_ISLES) {
      const [ax, ay] = P(x), [bx0, by0] = P(y);
      const [bx, by] = x === '金門' && y === '沙鹿' ? real(y) : [bx0, by0];
      const c = x === '金門' ? [(ax + bx) / 2 - 30, (ay + by) / 2] : x === '澎湖' ? [(ax + bx) / 2 - 20, (ay + by) / 2 + (y === '高雄' ? 50 : -30)] : [(ax + bx) / 2 + 10, (ay + by) / 2 + 36];
      svg.append(S('path', { d: `M${ax},${ay} Q${c[0]},${c[1]} ${bx},${by}`, class: 'ferry' }));
    }
    for (const [n, [x, y, side]] of Object.entries(GR_NODES)) {
      const r = reach.has(n), here = n === sim.at;
      const lx = side === 'r' ? x + 11 : side === 'l' ? x - 11 : x, ly = side === 't' ? y - 12 : side === 'b' ? y + 24 : y + 5;
      const g = S('g', { class: `node${here ? ' here' : ''}${r ? ' can' : ''}${sim.visited.has(n) ? ' been' : ''}`, 'data-n': n, ...(r ? { tabindex: '0', role: 'button', 'aria-label': `前往${n}` } : {}) },
        S('circle', { cx: x, cy: y, r: '14', class: 'hit' }), S('circle', { cx: x, cy: y, r: here ? '9' : '6', class: 'dot' }),
        S('text', { x: lx, y: ly, 'text-anchor': side === 'r' ? 'start' : side === 'l' ? 'end' : 'middle' }, n + (GR_PORT[n] ? '⚓' : '')));
      svg.append(g);
    }
    const go = (e) => { const g = e.target.closest && e.target.closest('.node.can'); if (g) { e.preventDefault(); pick(g.getAttribute('data-n')); } };
    svg.addEventListener('click', go);
    svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') go(e); });
    return svg;
  },
  board(back, note) {
    const sim = this.sim, reach = grReach(sim.at);
    const ticket = (n) => {
      const v = reach.get(n), ship = v.by === 'ship';
      const port = ship ? `(${[GR_PORT[sim.at], GR_PORT[n]].filter(Boolean).join(' → ')}航線)` : `(鐵路 ${v.d} 站)`;
      Escape.ask('購買車票', [`從${sim.at}前往${n}${port},用掉 1 步。`], '出發', '再想想', () => {
        const here = sim.move(n);
        if (here && here.length) this.reveal(here, 0, back);
        else if (sim.over()) this.ending(back);
        else this.board(back, here && this.data.women.some((w) => w.node === n) ? `${n}:這裡的蹤跡你已經找到了。` : `${n}:這裡暫時沒有找到她們的蹤跡。`);
      });
    };
    const latest = sim.mail[sim.mail.length - 1];
    show(el('p', { class: 'persona' }, '失落的少女世界'),
      el('p', { class: 'grstat', role: 'status' }, el('b', {}, `目前位置:${sim.at}`), el('span', {}, `剩餘 ${sim.steps} 步`), el('span', {}, `已找到 ${sim.found.length} 位`)),
      note ? el('p', { class: 'lead' }, note) : null,
      latest ? el('div', { class: 'letter' }, el('small', {}, `第 ${sim.mail.length} 封來信`), el('p', {}, grLetter(latest))) : el('p', { class: 'persona' }, '還沒有來信。先買一張車票出發吧。'),
      sim.mail.length > 1 ? el('details', { class: 'sec' }, el('summary', {}, `先前的來信(${sim.mail.length - 1} 封)`),
        el('ul', {}, sim.mail.slice(0, -1).reverse().map((w) => el('li', { class: sim.found.includes(w) ? 'done' : '' }, grLetter(w) + (sim.found.includes(w) ? '(已找到)' : ''))))) : null,
      el('p', { class: 'persona' }, '點地圖上發亮的車站買票;⚓ 是港口,虛線是航線(本島沿海相隔兩港以內可直達)。'),
      el('div', { class: 'grwrap' }, this.svg(reach, ticket)),
      el('details', { class: 'sec' }, el('summary', {}, '用清單選目的地'), el('div', { class: 'row' }, [...reach.keys()].map((n) => el('button', { type: 'button', class: 'btn ghost', onclick: () => ticket(n) }, n)))),
      el('div', { class: 'row' },
        sim.found.length ? el('button', { class: 'btn ghost', type: 'button', onclick: () => this.list(() => this.board(back)) }, '已找到的人') : null,
        el('button', { class: 'btn ghost', type: 'button', onclick: () => Escape.ask('回到遊戲介紹?', ['回去後,這次旅程找到的紀錄會消失。'], '確定回去', '繼續旅程', () => this.intro(back)) }, '回到遊戲介紹'),
        el('button', { class: 'btn ghost', type: 'button', onclick: () => Escape.ask('要離開嗎?', ['離開會放棄這次旅程,找到的紀錄不會保存。'], '離開', '繼續旅程', back) }, '離開')));
  },
  // 傳給世人的話收在按鈕後面,點了才跳出對話內容;onRead 在關掉對話後呼叫
  say(w, onRead) {
    modal('她想對您說...', [...w.msg.split('\n').map((x) => el('p', { class: 'grmsg' }, x)), el('p', { class: 'persona' }, GR_MSG_NOTE[w.kind])], onRead);
  },
  card(w, onRead) {
    return el('div', { class: 'card grcard' }, el('h2', {}, `找到少女${w.name}`), w.bio.map((x) => el('p', {}, x)),
      el('div', { class: 'row' }, el('button', { class: 'btn grsay', type: 'button', onclick: () => this.say(w, onRead) }, '她想對您說...')),
      el('p', { class: 'persona' }, '出處:', w.src.flatMap((s, i) => [i ? ' · ' : '', el('a', { href: s[1], target: '_blank', rel: 'noopener' }, s[0])])));
  },
  reveal(list, i, back) {
    const last = i === list.length - 1;
    const go = el('button', { class: 'btn', type: 'button', onclick: () => {
      if (go.disabled) return;
      if (!last) this.reveal(list, i + 1, back); else if (this.sim.over()) this.ending(back); else this.board(back);
    } }, !last ? '下一位' : this.sim.over() ? '看旅程結果' : '繼續旅程');
    go.disabled = true;
    const hint = el('p', { class: 'persona' }, '先聽聽她想對您說的話,才能繼續旅程。');
    show(el('p', { class: 'persona' }, `${this.sim.at} · ${i + 1} / ${list.length}`), this.card(list[i], () => { go.disabled = false; hint.hidden = true; }), hint, el('div', { class: 'row' }, go));
  },
  list(back) {
    show(el('h2', {}, `已找到 ${this.sim.found.length} 位`),
      el('ul', { class: 'grfound' }, this.sim.found.map((w) => el('li', {}, el('b', {}, w.name), `(${w.node})`,
        el('button', { type: 'button', class: 'btn ghost', onclick: () => show(this.card(w), el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => this.list(back) }, '返回'))) }, '查看')))),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: back }, '返回')));
  },
  ending(back, asked) {
    const sim = this.sim, n = sim.found.length, left = this.data.women.length - n, score = sim.score();
    const here = () => this.ending(back, true);
    const join = () => Hall.offer('girls', score, here, true);
    const canAsk = Hall.on && score > 0;
    let joinB = null;
    show(el('p', { class: 'persona' }, '失落的少女世界'), el('h2', {}, left ? '車票用完了' : '你找到了每一位'),
      el('p', { class: 'lead' }, left ? `你找到了 ${n} 位女性。還有 ${left} 位的蹤跡,等待下一趟旅程。` : `你找到了全部 ${n} 位女性,還剩 ${sim.steps} 步。`),
      n ? el('ul', { class: 'grfound' }, sim.found.map((w) => el('li', {}, el('b', {}, w.name), `(${w.node})`,
        el('button', { type: 'button', class: 'btn ghost', onclick: () => show(this.card(w), el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: here }, '返回'))) }, '查看')))) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => this.intro(back) }, '再走一趟'),
        canAsk ? (joinB = Hall.joinBtn('girls', score, '', join)) : null,
        Hall.on ? el('button', { class: 'btn ghost', type: 'button', onclick: () => Hall.page('girls', here) }, '看芳名錄') : null,
        el('button', { class: 'btn ghost', type: 'button', onclick: back }, '繼續主線故事')));
    if (canAsk && !asked) Hall.worthAsking('girls', score).then((ok) => { if (ok && joinB && joinB.isConnected) Escape.ask('要加進芳名錄嗎?', [`這次找到 ${n} 位。要把它加進「少女華麗島」的芳名錄嗎?`], '加進芳名錄', '不加入', join); });
  },
};
