'use strict';
/* 失落的少女世界:粉紅色的門打開後的尋人遊戲。買車票(步數)走訪台灣,依來信找到歷史上的女性。
   遊戲邏輯(GirlSim)與畫面分開,方便模擬。需要 el()、show()(game.js)、Escape.ask(escape.js)、Hall(hall.js)。 */
const GR_STEPS = 20, GR_HOPS = 6;
const GR_STARTS = ['台北', '板橋', '桃園', '台中', '台南', '高雄', '花蓮'];   // 六都所在車站(新北為板橋)加花蓮
// 節點座標(示意圖,非實際比例)與標籤位置:r 右、l 左、t 上、b 下
const GR_NODES = {
  基隆: [540, 62, 'r'], 七堵: [505, 94, 'l'], 南港: [466, 82, 't'], 松山: [421, 72, 't'], 台北: [372, 76, 't'], 萬華: [340, 106, 'l'], 板橋: [378, 136, 'r'], 樹林: [345, 166, 'r'],
  桃園: [330, 197, 'r'], 中壢: [302, 224, 'r'], 新竹: [302, 258, 'r'], 竹南: [312, 292, 'r'], 苗栗: [357, 308, 'r'], 豐原: [358, 346, 'r'], 台中: [336, 381, 'r'],
  後龍: [266, 307, 'l'], 大甲: [236, 337, 'l'], 清水: [221, 371, 'l'], 沙鹿: [217, 405, 'l'], 彰化: [276, 421, 'r'], 員林: [280, 456, 'r'], 田中: [291, 491, 'r'], 斗六: [306, 526, 'r'],
  斗南: [264, 546, 'l'], 嘉義: [262, 581, 'r'], 新營: [246, 616, 'r'], 善化: [256, 651, 'r'], 台南: [236, 686, 'r'], 岡山: [247, 721, 'r'], 新左營: [236, 756, 'r'], 高雄: [247, 795, 'l'],
  鳳山: [294, 788, 't'], 屏東: [328, 815, 'r'], 潮州: [321, 851, 'r'], 枋寮: [342, 886, 'l'], 大武: [402, 878, 'r'], 台東: [432, 780, 'l'], 池上: [450, 700, 'l'], 玉里: [466, 620, 'l'],
  光復: [486, 545, 'l'], 花蓮: [506, 470, 'l'], 新城: [521, 420, 'l'], 蘇澳新: [537, 333, 'l'], 羅東: [546, 287, 'l'], 宜蘭: [546, 243, 'l'], 頭城: [551, 198, 'l'], 瑞芳: [548, 125, 'l'],
  金門: [78, 205, 'b'], 澎湖: [90, 575, 'b'], 綠島: [572, 800, 'b'],
};
const GR_RAIL = [
  ['基隆', '七堵', '南港', '松山', '台北', '萬華', '板橋', '樹林', '桃園', '中壢', '新竹', '竹南', '苗栗', '豐原', '台中', '彰化', '員林', '田中', '斗六', '斗南', '嘉義', '新營', '善化', '台南', '岡山', '新左營', '高雄', '鳳山', '屏東', '潮州', '枋寮', '大武', '台東', '池上', '玉里', '光復', '花蓮', '新城', '蘇澳新', '羅東', '宜蘭', '頭城', '瑞芳', '七堵'],
  ['竹南', '後龍', '大甲', '清水', '沙鹿', '彰化'],   // 海線
];
const GR_FERRY = [['澎湖', '高雄'], ['澎湖', '沙鹿'], ['金門', '台北'], ['金門', '基隆'], ['綠島', '台東']];
const GR_PORT = { 沙鹿: '台中港', 高雄: '高雄港', 台北: '大稻埕', 基隆: '基隆港', 蘇澳新: '蘇澳港', 花蓮: '花蓮港', 台東: '富岡漁港' };
const GR_ISLAND = 'M372 42 L470 40 L548 40 L588 72 L594 135 L584 210 L582 285 L566 360 L552 455 L524 565 L500 665 L474 775 L448 855 L432 935 L392 915 L350 928 L305 868 L252 842 L205 782 L196 690 L192 620 L204 560 L222 500 L226 452 L182 405 L186 340 L232 290 L268 240 L292 190 L302 125 L328 70 Z';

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
  for (const [x, y] of GR_FERRY) { const to = x === from ? y : y === from ? x : null; if (to) out.set(to, { by: 'ship', d: 1 }); }
  return out;
}

class GirlSim {
  constructor(women, start, rnd) {
    this.women = women; this.at = start; this.steps = GR_STEPS; this.found = []; this.mail = []; this.visited = new Set([start]); this.rnd = rnd || Math.random;
    this.send();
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
const GR_MSG_HEAD = { first: ['她想對世人說的話', '本站依她的生平擬寫,並非本人說過的話。'], third: ['本站想替她記下的事', '本站依公開資料撰寫。'], fiction: ['她想對世人說的話', '虛構角色;這段話由本站依小說主題擬寫。'] };

const Girls = {
  data: null,
  async enter(back) {
    if (!this.data) {
      show(el('p', { class: 'lead' }, '時光機啟動中…'));
      try { const r = await fetch('data/girls.json?v=20261182'); if (!r.ok) throw new Error(r.status); this.data = await r.json(); }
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
        el('li', {}, `你有 ${GR_STEPS} 張車票(步數),找到越多女性越好。`),
        el('li', {}, `每張車票沿鐵路最多走 ${GR_HOPS} 站,或搭一段船。只有下車、下船的那一站能找到人。`),
        el('li', {}, '地圖不會提示哪裡有人。出發前和每次移動後會收到一封信,告訴你某個人在哪裡。'))),
      el('p', { class: 'lead' }, '選擇出發的車站:'), el('div', { class: 'row' }, picks),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => { this.sim = new GirlSim(this.data.women, start); this.board(back); } }, '出發'),
        Hall.on ? el('button', { class: 'btn ghost', type: 'button', onclick: () => Hall.page('girls', () => this.intro(back)) }, '看芳名錄') : null,
        el('button', { class: 'btn ghost', type: 'button', onclick: back }, '回到房間外')));
  },
  svg(reach, pick) {
    const S = (tag, attrs = {}, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); kids.forEach((c) => c !== null && c !== undefined && n.append(c)); return n; };
    const sim = this.sim, P = (n) => GR_NODES[n];
    const svg = S('svg', { viewBox: '0 0 640 960', class: 'grmap', role: 'group', 'aria-label': '台灣鐵路與航線示意圖' },
      S('path', { d: GR_ISLAND, class: 'land' }),
      S('ellipse', { cx: '70', cy: '205', rx: '38', ry: '22', class: 'land' }), S('ellipse', { cx: '86', cy: '572', rx: '26', ry: '34', class: 'land' }), S('ellipse', { cx: '574', cy: '798', rx: '24', ry: '20', class: 'land' }));
    for (const line of GR_RAIL) svg.append(S('polyline', { points: line.map((n) => P(n).slice(0, 2).join(',')).join(' '), class: 'rail' }));
    for (const [x, y] of GR_FERRY) {
      const [ax, ay] = P(x), [bx, by] = P(y);
      const c = x === '金門' ? (y === '基隆' ? [260, -70] : [200, 90]) : x === '澎湖' ? [(ax + bx) / 2 - 40, (ay + by) / 2 + (y === '高雄' ? 60 : -30)] : [(ax + bx) / 2 + 20, (ay + by) / 2 + 50];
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
      latest ? el('div', { class: 'letter' }, el('small', {}, `第 ${sim.mail.length} 封來信`), el('p', {}, grLetter(latest))) : null,
      sim.mail.length > 1 ? el('details', { class: 'sec' }, el('summary', {}, `先前的來信(${sim.mail.length - 1} 封)`),
        el('ul', {}, sim.mail.slice(0, -1).reverse().map((w) => el('li', { class: sim.found.includes(w) ? 'done' : '' }, grLetter(w) + (sim.found.includes(w) ? '(已找到)' : ''))))) : null,
      el('p', { class: 'persona' }, '點地圖上發亮的車站買票;⚓ 是港口。'),
      el('div', { class: 'grwrap' }, this.svg(reach, ticket)),
      el('details', { class: 'sec' }, el('summary', {}, '用清單選目的地'), el('div', { class: 'row' }, [...reach.keys()].map((n) => el('button', { type: 'button', class: 'btn ghost', onclick: () => ticket(n) }, n)))),
      el('div', { class: 'row' },
        sim.found.length ? el('button', { class: 'btn ghost', type: 'button', onclick: () => this.list(() => this.board(back)) }, '已找到的人') : null,
        el('button', { class: 'btn ghost', type: 'button', onclick: () => Escape.ask('要離開嗎?', ['離開會放棄這次旅程,找到的紀錄不會保存。'], '離開', '繼續旅程', back) }, '離開')));
  },
  card(w) {
    const [head, note] = GR_MSG_HEAD[w.kind];
    return el('div', { class: 'card grcard' }, el('h2', {}, `找到少女${w.name}`), w.bio.map((x) => el('p', {}, x)),
      el('div', { class: 'sec' }, el('h3', {}, head), el('p', { class: 'persona' }, note), w.msg.split('\n').map((x) => el('p', { class: 'grmsg' }, x))),
      el('p', { class: 'persona' }, '出處:', w.src.flatMap((s, i) => [i ? ' · ' : '', el('a', { href: s[1], target: '_blank', rel: 'noopener' }, s[0])])));
  },
  reveal(list, i, back) {
    const last = i === list.length - 1;
    show(el('p', { class: 'persona' }, `${this.sim.at} · ${i + 1} / ${list.length}`), this.card(list[i]),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => {
        if (!last) this.reveal(list, i + 1, back); else if (this.sim.over()) this.ending(back); else this.board(back);
      } }, !last ? '下一位' : this.sim.over() ? '看旅程結果' : '繼續旅程')));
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
        el('button', { class: 'btn ghost', type: 'button', onclick: back }, '離開')));
    if (canAsk && !asked) Hall.worthAsking('girls', score).then((ok) => { if (ok && joinB && joinB.isConnected) Escape.ask('要加進芳名錄嗎?', [`這次找到 ${n} 位。要把它加進「少女華麗島」的芳名錄嗎?`], '加進芳名錄', '不加入', join); });
  },
};
