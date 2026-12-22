"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bakende, Hode, Lampe, Lille, Oyne, Skygge, Snor } from "./tegninger";

const I_MORKET = [
  "Bø.",
  "Nei, vent. Den var dårlig. En gang til.",
  "BØ!",
  "Var det skummelt? Litt?",
  "Valpene bare slikket meg i ansiktet.",
  "Jeg søkte jobb i et spøkelseshus. De ringte aldri tilbake.",
  "Ok da. Dra i snora, så får du se meg.",
];
const I_LYSET = [
  "Å. Hei.",
  "Kan du slå av lyset? Jeg er på jobb.",
  "Ja, jeg er liten. Men skyggen er kjempestor.",
  "Tøflene har jeg lånt av Mormor.",
  "Ikke si det til noen.",
];

/** Små lyder, laget på stedet, og bare når noen trykker. */
function useLyd() {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback((hva: "klikk" | "bo") => {
    try {
      const c = (ctx.current ??= new AudioContext());
      void c.resume();
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      const [form, fra, til, tid, styrke] =
        hva === "klikk" ? (["square", 1500, 180, 0.05, 0.1] as const) : (["sawtooth", 92, 520, 0.42, 0.09] as const);
      o.type = form;
      o.frequency.setValueAtTime(fra, t);
      if (hva === "bo") o.frequency.setValueAtTime(fra * 0.8, t + 0.2);
      o.frequency.exponentialRampToValueAtTime(til, t + tid);
      g.gain.setValueAtTime(styrke, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + tid);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + tid);
    } catch {
      // Uten lyd går det også fint.
    }
  }, []);
}

/** Viser ekte spill på skjermen, men bare når den er synlig og bevegelse er greit. */
function Skjermopptak() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  // The file needs its (silent) audio track: without one, Safari hangs when the video arrives gradually.
  return <video ref={ref} src="/hall/puppy2-v2.mp4" poster="/hall/puppy2.webp" muted loop playsInline preload="metadata" tabIndex={-1} aria-hidden="true" />;
}

export function Spillehall() {
  const [lys, settLys] = useState(false);
  const [bo, settBo] = useState(-1);
  const [hei, settHei] = useState(0);
  const [rekord, settRekord] = useState(0);
  const [bredde, settBredde] = useState(0);
  const [voff, settVoff] = useState(0);
  const rom = useRef<HTMLDivElement>(null);
  const lyd = useLyd();

  useEffect(() => {
    document.documentElement.dataset.lys = lys ? "paa" : "av";
    return () => void delete document.documentElement.dataset.lys;
  }, [lys]);

  useEffect(() => {
    try {
      settRekord(Math.floor(Number(localStorage.getItem("pj2-rekord")) || 0));
    } catch {
      // Privat modus.
    }
    const maal = () => settBredde(document.documentElement.clientWidth);
    maal();
    addEventListener("resize", maal);
    return () => removeEventListener("resize", maal);
  }, []);

  // Øynene følger pekeren, og lommelykta også.
  useEffect(() => {
    const el = rom.current;
    if (!el) return;
    const iriser = [...el.querySelectorAll<SVGGElement>(".iris")];
    const lykt = el.querySelector<HTMLElement>(".lykt");
    let venter = 0;
    const flytt = (e: PointerEvent) => {
      if (venter) return;
      venter = requestAnimationFrame(() => {
        venter = 0;
        el.dataset.ser = "ja";
        for (const i of iriser) {
          const r = i.ownerSVGElement!.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const l = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, l / 160);
          i.style.setProperty("--ox", ((dx / l) * k).toFixed(3));
          i.style.setProperty("--oy", ((dy / l) * k).toFixed(3));
        }
        const r = el.getBoundingClientRect();
        lykt?.style.setProperty("transform", `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`);
      });
    };
    addEventListener("pointermove", flytt, { passive: true });
    addEventListener("pointerdown", flytt, { passive: true });
    return () => {
      cancelAnimationFrame(venter);
      removeEventListener("pointermove", flytt);
      removeEventListener("pointerdown", flytt);
    };
  }, []);

  const draI = () => {
    lyd("klikk");
    if (!lys) settHei((n) => (n === 0 ? 1 : n));
    settBo(-1);
    settLys(!lys);
  };
  const ikkeTrykk = () => {
    if (lys) return settHei((n) => (n % I_LYSET.length) + 1);
    lyd("bo");
    settBo((n) => (n + 1) % I_MORKET.length);
  };
  const kosPaaValpen = () => {
    settVoff((n) => n + 1);
    void new Audio("/jump.m4a").play().catch(() => {});
  };

  return (
    <div ref={rom} className="rom">
      <div className="lykt" aria-hidden="true" />

      <header className="topp">
        <Skygge />
        <span className="sjefen" aria-hidden="true"><img src="/puppy1.webp" alt="" /></span>
        <h1 className="navn">
          <svg viewBox="0 0 1000 170" role="img" aria-label="Nightmare Realm">
            <text x="500" y="132" textAnchor="middle">Nightmare Realm</text>
          </svg>
        </h1>
        <p className="ingress">Det skulle bli skummelt her. Så flyttet det inn valper.</p>
      </header>

      <div className="lampe">
        <Lampe />
        <button type="button" className="snor" onClick={draI} aria-pressed={lys} aria-label="Lys">
          <Snor />
          <span className="lapp">{lys ? "Mørkt igjen, takk" : "Ikke dra i snora"}</span>
        </button>
      </div>

      <ul className="automater">
        <li className="etasje etasje-1">
          <a className="automat a-puppy" href="/puppy">
            <span className="skilt"><b>Puppy Jump</b></span>
            <span className="skjerm">
              <img src="/hall/park.webp" alt="" className="park" />
              <img src="/puppy2.webp" alt="" className="hopper" />
            </span>
            <span className="panel"><i className="spak" /><i className="knott" /><i className="knott" /></span>
            <span className="mage">
              <span className="tekst">Én valp. Én knapp. Den hopper. Det holder lenge.</span>
              <span className="knapp">Spill</span>
            </span>
            <span className="fot" />
          </a>
        </li>

        <li className="etasje etasje-2">
          <a className="automat a-puppy2" href="/puppy2">
            <span className="nytt" aria-hidden="true">Nytt!</span>
            <span className="skilt"><b><i>P</i><i>u</i><i>p</i><i>p</i><i>y</i> Jump <em>2</em></b></span>
            <span className="skjerm"><Skjermopptak /></span>
            <span className="panel"><i className="spak" /><i className="knott" /><i className="knott" /><i className="knott" /></span>
            <span className="mage">
              <span className="tekst">Valpen rømmer fra støvsugeren, helt til månen. Hver pølse gjør den lengre.</span>
              <span className="knapp">Spill</span>
              {rekord > 0 && <span className="rekord">Rekorden din: {rekord} m</span>}
            </span>
            <span className="fot" />
          </a>
        </li>

        <li className="etasje etasje-3">
          <button type="button" className={`automat a-skummel${bo >= 0 ? " rister" : ""}`} key={lys ? "lys" : `bo${bo}`} onClick={ikkeTrykk}>
            <span className="skilt"><b>Det skumle</b></span>
            <span className="skjerm">
              <Oyne />
              <span className="ute-av-drift">{lys ? "Tilbake om 5 min" : "Ute av drift"}</span>
            </span>
            <span className="panel"><i className="spak" /><i className="knott" /></span>
            <span className="mage">
              <span className="tekst">Det skumle spillet. Det tør ikke komme ut.</span>
              <span className="knapp">Ikke trykk</span>
            </span>
            <span className="fot" />
          </button>
          <p className="boble boble-mork" role="status">{!lys && bo >= 0 ? I_MORKET[bo] : ""}</p>
          <div className="lille" aria-hidden={!lys}>
            <p className="boble boble-lys" role="status">{lys ? I_LYSET[Math.max(0, hei - 1)] : ""}</p>
            <button type="button" onClick={ikkeTrykk} tabIndex={lys ? 0 : -1} aria-label="Snakk med det skumle">
              <Lille />
            </button>
          </div>
        </li>
      </ul>

      <footer className="bunn">
        <button type="button" className="valp" onClick={kosPaaValpen} aria-label="Klapp valpen">
          <span className={voff ? (voff % 2 ? "sprett-a" : "sprett-b") : ""}>
            <Bakende />
            <span className="valp-kropp" />
            <Hode />
          </span>
          {voff > 0 && <span className="boble voff" key={voff} aria-hidden="true">Voff!</span>}
        </button>
        <p className="lengde">
          Denne valpen er akkurat så lang som skjermen din{bredde ? <>: <b>{bredde.toLocaleString("nb-NO")} piksler</b></> : null}.
          <span className="snu"> Snu telefonen, så vokser den.</span>
        </p>
        <a href="/personvern">Personvern</a>
      </footer>
    </div>
  );
}
