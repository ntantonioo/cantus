/* =====================================================
   Diagramas de acordes (violão)
   Cordas da mais grave (6ª) para a mais aguda (1ª).
   Cada posição é uma lista de 6 números: -1 = corda não
   tocada, 0 = solta, 1+ = casa pressionada.
   ===================================================== */
const NPC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const STR = [4, 9, 2, 7, 11, 4];   /* notas das cordas soltas: E A D G B E */

const QI = {
  maj: [0,4,7], m: [0,3,7], "7": [0,4,7,10], m7: [0,3,7,10], maj7: [0,4,7,11],
  sus4: [0,5,7], sus2: [0,2,7], dim: [0,3,6], dim7: [0,3,6,9], m7b5: [0,3,6,10],
  aug: [0,4,8], "6": [0,4,7,9], m6: [0,3,7,9], add9: [0,4,7,2], "9": [0,4,7,10,2],
  m9: [0,3,7,10,2], "5": [0,7], "7sus4": [0,5,7,10]
};

function normQ(q) {
  q = q.replace(/\s/g, "");
  const t = { "": "maj", maj: "maj", M: "maj", m: "m", min: "m", "-": "m", "7": "7", m7: "m7", min7: "m7",
    "7M": "maj7", maj7: "maj7", M7: "maj7", Maj7: "maj7", sus: "sus4", sus4: "sus4", "4": "sus4", sus2: "sus2", "2": "sus2",
    dim: "dim", "°": "dim", dim7: "dim7", "m7(b5)": "m7b5", m7b5: "m7b5", "ø": "m7b5", aug: "aug", "+": "aug",
    "6": "6", m6: "m6", add9: "add9", "(add9)": "add9", "9": "9", m9: "m9", "5": "5", "7sus4": "7sus4", "7(4)": "7sus4", "7sus": "7sus4" };
  if (q in t) return t[q];
  if (/^m(?!aj)/.test(q)) return /7/.test(q) ? "m7" : "m";
  if (/^[79]/.test(q)) return "7";
  return "maj";
}
function parseChord(n) {
  const m = n.match(/^([A-G])([#b]?)(.*?)(?:\/([A-G])([#b]?))?$/);
  if (!m) return null;
  const pc = (l, a) => (NPC[l] + (a === "#" ? 1 : a === "b" ? -1 : 0) + 12) % 12;
  return { root: pc(m[1], m[2]), q: normQ(m[3]), bass: m[4] ? pc(m[4], m[5]) : -1 };
}

/* posições com a "cara" tradicional (acordes abertos e com baixo trocado) */
const OPEN_LIST = {
  "C": [-1,3,2,0,1,0], "D": [-1,-1,0,2,3,2], "E": [0,2,2,1,0,0], "F": [1,3,3,2,1,1], "G": [3,2,0,0,0,3], "A": [-1,0,2,2,2,0],
  "Am": [-1,0,2,2,1,0], "Dm": [-1,-1,0,2,3,1], "Em": [0,2,2,0,0,0],
  "A7": [-1,0,2,0,2,0], "B7": [-1,2,1,2,0,2], "C7": [-1,3,2,3,1,0], "D7": [-1,-1,0,2,1,2], "E7": [0,2,0,1,0,0], "G7": [3,2,0,0,0,1],
  "Am7": [-1,0,2,0,1,0], "Dm7": [-1,-1,0,2,1,1], "Em7": [0,2,0,0,0,0],
  "Cmaj7": [-1,3,2,0,0,0], "Dmaj7": [-1,-1,0,2,2,2], "Emaj7": [0,2,1,1,0,0], "Fmaj7": [-1,-1,3,2,1,0], "Gmaj7": [3,2,0,0,0,2], "Amaj7": [-1,0,2,1,2,0],
  "Asus4": [-1,0,2,2,3,0], "Asus2": [-1,0,2,2,0,0], "Dsus4": [-1,-1,0,2,3,3], "Dsus2": [-1,-1,0,2,3,0], "Esus4": [0,2,2,2,0,0],
  "Cadd9": [-1,3,2,0,3,0],
  "D/F#": [2,-1,0,2,3,2], "C/E": [0,3,2,0,1,0], "G/B": [-1,2,0,0,3,3], "A/C#": [-1,4,2,2,2,0], "C/G": [3,3,2,0,1,0],
  "D/A": [-1,0,0,2,3,2], "G/F#": [2,2,0,0,0,3], "Am/G": [3,0,2,2,1,0], "E/G#": [4,2,2,1,0,0], "Em/G": [3,2,0,0,0,0], "F/A": [-1,0,3,2,1,1]
};
const OPENV = {};
Object.keys(OPEN_LIST).forEach(k => { const p = parseChord(k); OPENV[p.root + "|" + p.q + "|" + p.bass] = OPEN_LIST[k]; });

/* formas móveis (pestana): valores relativos à casa da nota fundamental */
const EF = { maj: [0,2,2,1,0,0], m: [0,2,2,0,0,0], "7": [0,2,0,1,0,0], m7: [0,2,0,0,0,0], maj7: [0,2,1,1,0,0], sus4: [0,2,2,2,0,0] };
const AF = { maj: [null,0,2,2,2,0], m: [null,0,2,2,1,0], "7": [null,0,2,0,2,0], m7: [null,0,2,0,1,0], maj7: [null,0,2,1,2,0],
  sus4: [null,0,2,2,3,0], sus2: [null,0,2,2,0,0], "6": [null,0,2,2,2,2], m6: [null,0,2,2,1,2], add9: [null,0,2,4,2,0],
  dim: [null,0,1,2,1,null], m7b5: [null,0,1,0,1,null] };

/* busca automática para o que não tem forma pronta */
function searchV(root, q, bass) {
  const tones = new Set((QI[q] || QI.maj).map(i => (root + i) % 12)), want = bass < 0 ? root : bass, found = [];
  for (let base = 0; base <= 9; base++) {
    const opts = [];
    for (let s = 0; s < 6; s++) {
      const o = [-1];
      if (tones.has(STR[s])) o.push(0);
      for (let f = Math.max(base, 1); f <= base + 3; f++) if (tones.has((STR[s] + f) % 12)) o.push(f);
      opts.push(o);
    }
    const v = [];
    (function rec(s) {
      if (s === 6) {
        const on = v.map((f, i) => f >= 0 ? i : -1).filter(i => i >= 0);
        if (on.length < Math.min(4, tones.size + 1)) return;
        if (on[on.length - 1] - on[0] + 1 !== on.length) return;
        if ((STR[on[0]] + v[on[0]]) % 12 !== want) return;
        if (new Set(on.map(i => (STR[i] + v[i]) % 12)).size !== tones.size) return;
        if (v.filter(f => f > 0).length > 4) return;
        const muted = 6 - on.length, opens = v.filter(f => f === 0).length;
        found.push({ v: v.slice(), sc: muted * 1.2 + base * .35 - opens * .4 });
        return;
      }
      for (const f of opts[s]) { v[s] = f; rec(s + 1); }
    })(0);
  }
  found.sort((a, b) => a.sc - b.sc);
  const out = [];
  found.forEach(x => { if (out.length < 4 && !out.some(o => o.join() === x.v.join())) out.push(x.v); });
  return out;
}

const VCACHE = {};
function chordVoicings(name) {
  if (VCACHE[name]) return VCACHE[name];
  const p = parseChord(name); if (!p) return (VCACHE[name] = []);
  if (p.bass === p.root) p.bass = -1;
  const out = [], add = v => { if (v && !out.some(o => o.join() === v.join())) out.push(v); };
  add(OPENV[p.root + "|" + p.q + "|" + p.bass]);
  if (p.bass < 0) {
    const forms = [];
    if (EF[p.q]) { const b = (p.root - 4 + 12) % 12; forms.push({ b, v: EF[p.q].map(x => x + b) }); }
    if (AF[p.q]) { const b = (p.root - 9 + 12) % 12; forms.push({ b, v: AF[p.q].map(x => x === null ? -1 : x + b) }); }
    forms.sort((a, b) => a.b - b.b).forEach(f => add(f.v));
  }
  if (out.length < 2) searchV(p.root, p.q, p.bass).forEach(add);
  out.sort((x, y) => Math.max(...x) - Math.max(...y));
  return (VCACHE[name] = out.slice(0, 5));
}

/* dedos: pestana quando há mais de 4 notas pressionadas */
function fingerMap(v) {
  const pr = []; v.forEach((f, i) => { if (f > 0) pr.push({ f, i }); });
  const fin = Array(6).fill(0); let barre = null;
  if (!pr.length) return { fin, barre };
  const m = Math.min(...pr.map(x => x.f)); let rest = pr;
  if (pr.length > 4) {
    const at = pr.filter(x => x.f === m), first = Math.min(...at.map(x => x.i)), last = Math.max(...at.map(x => x.i));
    barre = { f: m, from: first, to: last };
    rest = pr.filter(x => x.f > m || x.i < first || x.i > last);
  }
  rest.sort((a, b) => a.f - b.f || a.i - b.i);
  let n = barre ? 2 : 1;
  rest.forEach(x => { fin[x.i] = Math.min(n++, 4); });
  return { fin, barre };
}

function chordSVG(v, size) {
  const pr = v.filter(f => f > 0), mx = pr.length ? Math.max(...pr) : 0, mn = pr.length ? Math.min(...pr) : 1;
  const base = mx <= 5 ? 1 : mn, x0 = 26, dx = 12.4, y0 = 28, dy = 17;
  const X = i => x0 + i * dx, Y = r => y0 + r * dy, { fin, barre } = fingerMap(v);
  let s = '<svg class="dg" viewBox="0 0 100 118" width="' + size + '" role="img" aria-label="Diagrama do acorde">';
  for (let r = 0; r <= 5; r++) s += '<line class="ln' + (r === 0 && base === 1 ? " nut" : "") + '" x1="' + X(0) + '" x2="' + X(5) + '" y1="' + Y(r) + '" y2="' + Y(r) + '"/>';
  for (let i = 0; i < 6; i++) s += '<line class="ln" x1="' + X(i) + '" x2="' + X(i) + '" y1="' + Y(0) + '" y2="' + Y(5) + '"/>';
  if (base > 1) s += '<text class="bf" x="' + (X(0) - 8) + '" y="' + (Y(0) + dy * .62) + '" text-anchor="end">' + base + 'ª</text>';
  v.forEach((f, i) => {
    if (f < 0) s += '<text class="mk" x="' + X(i) + '" y="' + (y0 - 8) + '" text-anchor="middle">×</text>';
    else if (f === 0) s += '<circle class="op" cx="' + X(i) + '" cy="' + (y0 - 11) + '" r="3.2"/>';
  });
  if (barre) {
    const cy = Y(barre.f - base + .5);
    s += '<rect class="dot" x="' + (X(barre.from) - 5.8) + '" y="' + (cy - 5.8) + '" width="' + (X(barre.to) - X(barre.from) + 11.6) + '" height="11.6" rx="5.8"/>' +
      '<text class="fn" x="' + X(barre.from) + '" y="' + cy + '" text-anchor="middle" dominant-baseline="central">1</text>';
  }
  v.forEach((f, i) => {
    if (f > 0 && !(barre && f === barre.f && i >= barre.from && i <= barre.to)) {
      const cy = Y(f - base + .5);
      s += '<circle class="dot" cx="' + X(i) + '" cy="' + cy + '" r="5.8"/>' +
        '<text class="fn" x="' + X(i) + '" y="' + cy + '" text-anchor="middle" dominant-baseline="central">' + (fin[i] || "") + "</text>";
    }
  });
  return s + "</svg>";
}