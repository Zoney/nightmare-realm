const DATA={"wasm":"/puppy2/spill.92ed7c9398.wasm","hopp":"/puppy2/hopp.bb36b0a07d.mp3","sang":"/puppy2/sang.0813ed97cd.mp3","tale":"/puppy2/tale.4dd3494cd9.mp3","bestefar":"/puppy2/bestefar.66b8495d5c.png","talekart":[[0,2.816],[2.966,3.728],[6.844,2.756],[9.75,2.702],[12.602,3.544],[16.297,3.2],[19.647,1.883],[21.68,1.253],[23.083,1.578],[24.811,1.585],[26.546,1.712],[28.408,2.446],[31.004,2.16],[33.314,1.015],[34.479,1.157],[35.786,1.079],[37.014,0.685],[37.85,1.876],[39.875,1.86],[41.885,4.309],[46.343,1.097],[47.591,1.747],[49.487,1.096],[50.734,0.996],[51.879,0.662],[52.691,1.201],[54.042,2.653],[56.845,2.056]]};
// Skallet rundt spillet. All spilleregler, tegning og lydsyntese ligger i Blood (spill/*.blood).
// Her gjøres bare det wasm ikke får til selv: lerret, høyttaler, fingre og lagring.
(async () => {
  "use strict";
  const lerret = document.getElementById("scene");
  const c = lerret.getContext("2d", { alpha: false });
  const bytes = (b64) => Uint8Array.from(atob(b64), (t) => t.charCodeAt(0));
  // I én-fil-utgaven ligger dataene her som base64. I nettutgaven er de adresser («/puppy2/…»).
  const erAdresse = (d) => d.startsWith("/");
  const hent = async (d) => {
    if (!erAdresse(d)) return bytes(d).buffer;
    const svar = await fetch(d);
    if (!svar.ok) throw new Error(`${d}: ${svar.status}`);
    return svar.arrayBuffer();
  };
  const feil = (tekst) => { const p = document.getElementById("feil"); p.textContent = tekst; p.hidden = false; };

  let E;
  try {
    E = (await WebAssembly.instantiate(await hent(DATA.wasm), {})).instance.exports;
    E.__wasm_call_ctors();
  } catch (e) {
    console.error(e);
    return feil("Nettleseren fikk ikke startet spillet. Prøv en nyere utgave av Safari, Chrome eller Firefox.");
  }
  const STR = { spill: E.pj2_storrelse(0) >>> 0, ut: E.pj2_storrelse(1) >>> 0 };
  const G = E.blood_alloc(STR.spill, 16) >>> 0;
  const D = E.blood_alloc(STR.ut, 16) >>> 0;
  let u32, f32, u8;
  const vis = () => {
    if (u8 && u8.buffer === E.memory.buffer) return;
    u32 = new Uint32Array(E.memory.buffer); f32 = new Float32Array(E.memory.buffer); u8 = new Uint8Array(E.memory.buffer);
  };
  // Plassene i `Ut` og `Game` (spill/typer.blood).
  const UT = { lyd: 8, txt: 224, buf: 6624 };
  const hentRekord = () => { try { return +localStorage.getItem("pj2-rekord") || 0; } catch { return 0; } };
  const lagreRekord = (r) => { try { localStorage.setItem("pj2-rekord", r); } catch { /* privat modus */ } };
  // På claude.ai kan siden bli byttet ut mens noen spiller. Da tar vi med runden over, på pause.
  const hot = window.claude?.hot;
  const fraFoer = (hot?.ready ? await new Promise((r) => { hot.ready(r); setTimeout(r, 1500); }) : hot?.data) ?? {};
  let rekord = Math.max(hentRekord(), +fraFoer.rekord || 0);
  const start = () => {
    vis();
    u8.fill(0, G, G + STR.spill);
    E.pj2_start(G, (Math.random() * 0xffffffff) >>> 0, rekord);
  };
  start();
  if (typeof fraFoer.spill === "string") {
    const gammelt = bytes(fraFoer.spill);
    if (gammelt.length === STR.spill) {
      u8.set(gammelt, G);
      if (u32[(G >> 2) + 1] === 2) u32[(G >> 2) + 7] = 1;
    }
  }
  hot?.snapshot?.(() => { vis(); return { rekord, spill: btoa(String.fromCharCode(...u8.subarray(G, G + STR.spill))) }; });

  // --- Skjermen ---------------------------------------------------------------------------
  const W = 540;
  let H = 960, skala = 1;
  function maal() {
    const vb = innerWidth, vh = innerHeight, onsket = (vh / vb) * W;
    H = onsket >= 880 ? Math.min(onsket, 1240) : onsket > 660 ? 880 : 960;
    const bred = onsket < 880, luft = bred ? 44 : 0;
    const s = Math.min(vb / W, (vh - luft) / H);
    const tett = Math.min(devicePixelRatio || 1, 1290 / (W * s), 3);
    document.body.classList.toggle("bred", bred);
    lerret.style.width = W * s + "px";
    lerret.style.height = H * s + "px";
    lerret.width = Math.round(W * s * tett);
    lerret.height = Math.round(H * s * tett);
    skala = lerret.width / W;
  }
  addEventListener("resize", maal);
  maal();

  const bilder = [new Image()];
  bilder[0].src = erAdresse(DATA.bestefar) ? DATA.bestefar : "data:image/png;base64," + DATA.bestefar;
  const farger = new Map();
  const farge = (tall, alfa) => {
    const n = tall * 256 + Math.round(alfa * 255);
    let s = farger.get(n);
    if (!s) {
      s = alfa >= 1 ? "#" + tall.toString(16).padStart(6, "0") : `rgb(${tall >> 16} ${(tall >> 8) & 255} ${tall & 255} / ${alfa.toFixed(3)})`;
      if (farger.size > 4000) farger.clear();
      farger.set(n, s);
    }
    return s;
  };
  const FONT = ["Titan", "Baloo"];
  const SIDE = { "-1": "left", 0: "center", 1: "right" };
  const leser = new TextDecoder();
  const mal = (hva) => { if (hva & 1) c.fill(); if (hva & 2) c.stroke(); };

  function tegn() {
    const n = u32[D >> 2], tekst = D + UT.txt, b = (D + UT.buf) >> 2;
    c.setTransform(skala, 0, 0, skala, 0, 0);
    c.lineJoin = c.lineCap = "round";
    c.textBaseline = "middle";
    let i = b;
    const slutt = b + n;
    while (i < slutt) {
      const kode = f32[i++];
      switch (kode) {
        case 1: c.fillStyle = farge(f32[i], f32[i + 1]); i += 2; break;
        case 2: c.strokeStyle = farge(f32[i], f32[i + 1]); c.lineWidth = f32[i + 2]; i += 3; break;
        case 3: c.beginPath(); c.ellipse(f32[i], f32[i + 1], f32[i + 2], f32[i + 3], f32[i + 4], 0, 6.2832); mal(f32[i + 5]); i += 6; break;
        case 4: {
          const bb = f32[i + 2], hh = f32[i + 3], r = Math.max(0, Math.min(f32[i + 4], bb / 2, hh / 2));
          c.beginPath();
          if (r) c.roundRect(f32[i], f32[i + 1], bb, hh, r); else c.rect(f32[i], f32[i + 1], bb, hh);
          mal(f32[i + 5]); i += 6; break;
        }
        case 5: c.beginPath(); c.moveTo(f32[i], f32[i + 1]); i += 2; break;
        case 6: c.lineTo(f32[i], f32[i + 1]); i += 2; break;
        case 7: c.quadraticCurveTo(f32[i], f32[i + 1], f32[i + 2], f32[i + 3]); i += 4; break;
        case 8: c.closePath(); break;
        case 9: mal(f32[i++]); break;
        case 10: c.save(); break;
        case 11: c.restore(); break;
        case 12: c.translate(f32[i], f32[i + 1]); i += 2; break;
        case 13: c.rotate(f32[i++]); break;
        case 14: c.scale(f32[i] || 1e-4, f32[i + 1] || 1e-4); i += 2; break;
        case 15: {
          const g = c.createLinearGradient(0, f32[i + 1], 0, f32[i + 1] + f32[i + 3]);
          g.addColorStop(0, farge(f32[i + 4], 1)); g.addColorStop(1, farge(f32[i + 5], 1));
          c.fillStyle = g; c.fillRect(f32[i], f32[i + 1], f32[i + 2], f32[i + 3]); i += 6; break;
        }
        case 16: {
          const x = f32[i], y = f32[i + 1], r = f32[i + 2], g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, farge(f32[i + 3], f32[i + 4])); g.addColorStop(1, farge(f32[i + 3], 0));
          c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); i += 5; break;
        }
        case 17: { const m = bilder[f32[i]]; if (m?.complete && m.naturalWidth) c.drawImage(m, f32[i + 1], f32[i + 2], f32[i + 3], f32[i + 4]); i += 5; break; }
        case 18: c.beginPath(); c.arc(f32[i], f32[i + 1], f32[i + 2], f32[i + 3], f32[i + 4]); if (f32[i + 5] & 1) c.closePath(); mal(f32[i + 5]); i += 6; break;
        case 19: c.beginPath(); c.rect(-10, -10, W + 20, H + 20); c.arc(f32[i], f32[i + 1], f32[i + 2], 0, 6.2832); c.fillStyle = "#14080c"; c.fill("evenodd"); i += 3; break;
        case 20: {
          const s = leser.decode(u8.subarray(tekst + f32[i], tekst + f32[i] + f32[i + 1])), hva = f32[i + 6], stor = f32[i + 4];
          if (stor > 0.5) {
            c.font = `${stor.toFixed(1)}px ${FONT[f32[i + 7]]}, "Arial Rounded MT Bold", system-ui, sans-serif`;
            c.textAlign = SIDE[f32[i + 5]];
            // Kanten først, så bokstaven ligger øverst.
            if (hva & 2) c.strokeText(s, f32[i + 2], f32[i + 3]);
            if (hva & 1) c.fillText(s, f32[i + 2], f32[i + 3]);
          }
          i += 8; break;
        }
        default: throw new Error("ukjent ordre " + kode + " ved " + (i - b - 1));
      }
    }
  }

  // --- Lyden ------------------------------------------------------------------------------
  const RATE = 24000;
  let L = null;
  function lagLyd(ctx, hva) {
    const n = E.pj2_lydlengde(hva, RATE) >>> 0, p = E.blood_alloc(n * 4, 16) >>> 0;
    vis(); u8.fill(0, p, p + n * 4);
    E.pj2_lyd(hva, RATE, p, n);
    vis();
    const buf = ctx.createBuffer(1, n, RATE);
    buf.copyToChannel(f32.slice(p >> 2, (p >> 2) + n), 0);
    E.blood_free(p, n * 4);
    return buf;
  }
  function lydPaa() {
    if (L) { if (L.ctx.state !== "running" && !document.hidden) L.ctx.resume().catch(() => {}); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx({ latencyHint: "interactive" });
    const ut = ctx.createDynamicsCompressor();
    const gain = (v, til) => { const g = ctx.createGain(); g.gain.value = v; g.connect(til); return g; };
    const hoved = gain(1, ctx.destination);
    ut.threshold.value = -14; ut.ratio.value = 6; ut.connect(hoved);
    L = { ctx, ut: hoved, hoved, effekt: gain(0.85, ut), musikk: gain(0, ut), stemme: gain(1.15, ut), buf: [], sang: [null, null], spor: -1, kilde: null, drone: null, tale: [], replikk: null, venter: null, sagt: {}, stille: -99, sted: -2 };
    ctx.resume().catch(() => {});
    for (let i = 1; i <= 18; i++) L.buf[i] = lagLyd(ctx, i);
    const g = gain(0, ut), s = ctx.createBufferSource();
    s.buffer = L.buf[18]; s.loop = true; s.connect(g); s.start();
    L.drone = { g, s };
    const last = async (d) => ctx.decodeAudioData(await hent(d));
    last(DATA.hopp).then((b) => { L.buf[0] = b; }).catch(console.warn);
    last(DATA.tale).then((b) => { L.tale = DATA.talekart.map((k) => klipp(ctx, b, ...k)); }).catch(console.warn);
    last(DATA.sang).then((b) => { L.sang[0] = b; }).catch(console.warn);
    setTimeout(() => { L.sang[1] = lagLyd(ctx, 100); }, 350);
  }
  // --- Fortelleren ---
  // Én stemme, én replikk om gangen, og aldri den samme to ganger på rad:
  //  - Historien (start, steder, månen, tap) blir alltid sagt, men venter til den forrige er ferdig.
  //  - Alt annet sies bare når det har vært stille en stund. Ellers droppes det, det legges aldri i kø.
  //  - Ingen replikk gjentas før det har gått en stund, heller ikke i en ny runde.
  //  - Musikk og effekter går ned mens noen snakker.
  const HISTORIE = new Set([2, 3, 4, 5, 6, 7, 8, 20, 25, 26, 27]), LUFT = 7, HISTORIELUFT = 1.5, VENTETID = 5, GJENTAS = 150;
  /** Hver replikk får sitt eget klipp, så ingenting annet i lydfila kan bli med. */
  function klipp(ctx, b, fra, lengde) {
    const n = Math.min(Math.ceil((lengde + 0.06) * b.sampleRate), b.length - Math.floor(fra * b.sampleRate)), ut = ctx.createBuffer(1, n, b.sampleRate);
    ut.copyToChannel(b.getChannelData(0).slice(Math.floor(fra * b.sampleRate), Math.floor(fra * b.sampleRate) + n), 0);
    return ut;
  }
  function ti() {
    L.venter = null;
    if (!L.replikk) return;
    const naa = L.ctx.currentTime;
    L.replikk.g.gain.setTargetAtTime(0, naa, 0.03);
    L.replikk.s.stop(naa + 0.15);
    L.replikk = null; L.stille = naa + 0.15;
  }
  function snakk(nr, naa) {
    const s = L.ctx.createBufferSource(), g = L.ctx.createGain();
    s.buffer = L.tale[nr - 1]; s.replikk = nr;
    s.connect(g).connect(L.stemme); s.start(naa);
    L.replikk = { s, g }; L.stille = naa + s.buffer.duration; L.sagt[nr] = naa; L.venter = null;
  }
  function si(nr, naa) {
    if (L.replikk && naa >= L.stille) L.replikk = null;
    if (nr && L.tale[nr - 1] && !(naa - L.sagt[nr] < GJENTAS)) {
      if (HISTORIE.has(nr)) L.venter = { nr, til: naa + VENTETID };
      else if (!L.replikk && !L.venter && naa - L.stille >= LUFT) snakk(nr, naa);
    }
    if (L.venter && naa > L.venter.til) L.venter = null;
    if (L.venter && !L.replikk && naa - L.stille >= HISTORIELUFT) snakk(L.venter.nr, naa);
  }
  function lyd() {
    if (!L || L.ctx.state !== "running") return;
    const naa = L.ctx.currentTime, d = D >> 2, spor = u32[d + 3], fart = f32[d + 4];
    L.hoved.gain.setTargetAtTime(u32[(G >> 2) + 8] ? 0 : 1, naa, 0.03);
    // En ny runde, menyen eller pause: fortelleren tier.
    const scene = u32[(G >> 2) + 1], sted = u32[(G >> 2) + 7] ? -1 : scene === 1 ? 1 : scene === 0 ? 0 : 2;
    if (sted !== L.sted) { if (sted !== 2) ti(); L.sted = sted; }
    si(u32[d + 6], naa);
    const demp = L.replikk ? 1 : 0;
    L.effekt.gain.setTargetAtTime(demp ? 0.4 : 0.85, naa, 0.07);
    let drone = 0, dronefart = 1;
    for (let k = 0; k < u32[d + 2]; k++) {
      const p = d + UT.lyd + k * 3, hva = f32[p], rate = f32[p + 1], v = f32[p + 2];
      if (hva === 18) { drone = v; dronefart = rate; continue; }
      if (!L.buf[hva] || v <= 0) continue;
      const s = L.ctx.createBufferSource(), g = L.ctx.createGain();
      s.buffer = L.buf[hva]; s.playbackRate.value = rate; g.gain.value = v;
      s.connect(g).connect(L.effekt); s.start();
    }
    L.drone.g.gain.setTargetAtTime(drone * (demp ? 0.4 : 1), naa, 0.06);
    L.drone.s.playbackRate.setTargetAtTime(dronefart, naa, 0.1);
    if (L.sang[spor] && L.spor !== spor) {
      L.kilde?.stop(naa + 0.12);
      const s = L.kilde = L.ctx.createBufferSource();
      s.buffer = L.sang[spor]; s.loop = true;
      // MP3 legger litt stillhet i endene.
      if (spor === 0) { s.loopStart = 0.05; s.loopEnd = s.buffer.duration - 0.05; }
      s.connect(L.musikk); s.start(naa + 0.05, spor === 0 ? 0.05 : 0);
      L.spor = spor;
    }
    L.kilde?.playbackRate.setTargetAtTime(fart, naa, 0.08);
    L.musikk.gain.setTargetAtTime(f32[d + 5] * (demp ? 0.12 : 1), naa, demp ? 0.06 : 0.3);
  }

  // --- Fingre, mus og taster ----------------------------------------------------------------
  const inn = { x: 270, y: 0, holdt: false, trykk: false, promp: false, tilbake: false, mus: false };
  const taster = new Set();
  const pek = (e) => {
    const r = lerret.getBoundingClientRect();
    inn.x = Math.max(-40, Math.min(W + 40, ((e.clientX - r.left) / r.width) * W));
    inn.y = ((e.clientY - r.top) / r.height) * H;
  };
  let finger = null;
  addEventListener("pointerdown", (e) => {
    if (e.button > 0 || e.target.closest?.("a")) return;
    e.preventDefault();
    lerret.focus({ preventScroll: true });
    // Ny finger mens den første styrer: bare promp.
    if (finger !== null && finger !== e.pointerId) { inn.promp = true; return lydPaa(); }
    finger = e.pointerId; pek(e);
    inn.mus = e.pointerType === "mouse"; inn.holdt = inn.trykk = true;
    lydPaa();
  }, { passive: false });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && finger === null) { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) { pek(e); inn.mus = true; } return; }
    if (e.pointerId === finger) pek(e);
  });
  const slipp = (e) => { if (e.pointerId === finger) { finger = null; inn.holdt = false; lydPaa(); } };
  addEventListener("pointerup", slipp);
  addEventListener("pointercancel", slipp);
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("a")) return;
    const k = e.code;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
    if (e.repeat) return;
    taster.add(k); lydPaa();
    if (/^(Arrow|Key[AD]$)/.test(k)) inn.mus = false;
    if (["Space", "Enter", "ArrowUp", "KeyW"].includes(k)) inn.promp = true;
    if (k === "Escape" || k === "KeyP") inn.tilbake = true;
  });
  addEventListener("keyup", (e) => taster.delete(e.code));
  addEventListener("blur", () => { taster.clear(); finger = null; inn.holdt = false; });
  const iSpill = () => { vis(); return u32[(G >> 2) + 1] === 2 && u32[(G >> 2) + 7] === 0; };
  let gjemt = false;
  document.addEventListener("visibilitychange", () => {
    gjemt = document.hidden;
    if (gjemt) { if (iSpill()) steg(0, 32); L?.ctx.suspend().catch(() => {}); } else { sist = 0; L?.ctx.resume().catch(() => {}); }
  });

  // --- Løkka --------------------------------------------------------------------------------
  let sist = 0;
  function steg(dt, ekstra = 0) {
    const v = taster.has("ArrowLeft") || taster.has("KeyA"), h = taster.has("ArrowRight") || taster.has("KeyD");
    const musstyring = inn.mus && !v && !h && iSpill();
    const knapper = (inn.holdt || musstyring ? 1 : 0) | (inn.trykk ? 2 : 0) | (v ? 4 : 0) | (h ? 8 : 0) | (inn.promp ? 16 : 0) | (inn.tilbake ? 32 : 0) | ekstra;
    inn.trykk = inn.promp = inn.tilbake = false;
    E.pj2_bilde(G, D, dt, H, inn.x, inn.y, knapper);
    vis();
  }
  function etterpaa() {
    lyd();
    const vib = u32[(D >> 2) + 7];
    if (vib && navigator.vibrate) navigator.vibrate(vib);
    const r = E.pj2_rekord(G) >>> 0;
    if (r > rekord) { rekord = r; lagreRekord(r); }
  }
  // Lenka hjem (bare i nettutgaven) vises når ingen spiller: i menyen, på pause og etter tap.
  const hjem = document.getElementById("hjem");
  function visHjem() {
    const g = G >> 2, scene = u32[g + 1], vises = scene === 0 || scene === 3 || (scene === 2 && u32[g + 7] === 1);
    if (hjem.hidden === vises) hjem.hidden = !vises;
  }
  let krasj = 0;
  function ramme(t) {
    requestAnimationFrame(ramme);
    if (gjemt || window.PJ2?.stopp) return;
    const dt = sist ? Math.min((t - sist) / 1000, 0.05) : 0.016;
    sist = t;
    try { steg(dt); tegn(); etterpaa(); if (hjem) visHjem(); } catch (e) {
      // Skulle noe gå galt i Blood, begynner vi på nytt i stua.
      console.error("spillet stoppet", e, E.__blood_last_trap_ptr?.());
      if (++krasj > 3) { window.PJ2.stopp = true; return feil("Valpen har gått seg vill. Last siden på nytt."); }
      start();
    }
  }
  // Til utvikling og skjermbilder: hopp til et sted, eller spol bilde for bilde.
  window.PJ2 = {
    E, G, D, inn, taster, stopp: false,
    jukse: (meter, hendelse = 0, polser = 10) => E.pj2_jukse(G, meter, hendelse, polser),
    spol: (sek, dt = 1 / 60) => { for (let i = 0; i < sek / dt; i++) steg(dt); tegn(); },
    tilstand: () => { vis(); const g = G >> 2; return { scene: u32[g + 1], st: f32[g + 4], cam: f32[g + 6], pause: u32[g + 7], px: f32[g + 9], py: f32[g + 10], n: u32[D >> 2], tn: u32[(D >> 2) + 1] }; },
    slukt: () => { vis(); return f32[(G >> 2) + 2630] > 0; },
    lyd: () => L,
  };
  await Promise.race([document.fonts.load("40px Titan").then(() => document.fonts.load("20px Baloo")), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  requestAnimationFrame(ramme);
})();
