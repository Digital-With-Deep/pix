import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono } from "../../internal/basics.jsx";

const CSS = `.pix-vp input[type=range]{-webkit-appearance:none;appearance:none;height:16px;margin:0;background:transparent;cursor:pointer}
.pix-vp input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:var(--radius-sm,2px);background:linear-gradient(to right,var(--pix-vp-ink,#fff) var(--p,0%),rgba(255,255,255,.35) var(--p,0%))}
.pix-vp input[type=range]::-moz-range-track{height:4px;border-radius:var(--radius-sm,2px);background:linear-gradient(to right,var(--pix-vp-ink,#fff) var(--p,0%),rgba(255,255,255,.35) var(--p,0%))}
.pix-vp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:50%;background:var(--pix-vp-ink,#fff)}
.pix-vp input[type=range]::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:var(--pix-vp-ink,#fff)}
.pix-vp-bar :focus-visible,.pix-vp-big:focus-visible{outline:2px solid var(--pix-vp-ink,#fff);outline-offset:2px}
.pix-vp-ch:not([aria-current]):hover{background:var(--bg-subtle,#fafafa)!important}`;
const time = (s) => { const n = Math.max(0, Math.floor(s || 0)), h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), r = String(n % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`; };
const I = ({ d, fill }) => <svg viewBox="0 0 24 24" width="18" height="18" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={fill ? 0 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;
const RATES = [1, 1.5, 2, 0.5];

/** A video with its own controls, captions and a chapter list, for walkthroughs and recorded agent runs. Nothing downloads until play unless `preload` says so. */
export function VideoPlayer({ src, sources, poster, title, captions = [], chapters = [], aspect = "16 / 9", preload = "none", duration: known, onTimeUpdate, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-vp-css", CSS); }, []);
  const box = React.useRef(null), video = React.useRef(null);
  const [playing, setPlaying] = React.useState(false);
  const [started, setStarted] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const [length, setLength] = React.useState(known || 0);
  const [muted, setMuted] = React.useState(false);
  const [cc, setCc] = React.useState(false);
  const [rate, setRate] = React.useState(1);
  const [failed, setFailed] = React.useState(false);
  if (loading) return <Skeleton label="Loading video" style={{ aspectRatio: aspect, height: "auto", width: "100%", borderRadius: "var(--radius-xl, 8px)", ...style }} />;
  const v = () => video.current;
  const play = () => { const p = v() && v().play(); if (p && p.catch) p.catch(() => setPlaying(false)); };
  const toggle = () => { if (!v()) return; if (v().paused) play(); else v().pause(); };
  const seek = (s, go) => { if (!v()) return; setStarted(true); v().currentTime = s; setAt(s); if (go) play(); };
  const caption = () => { const on = !cc; setCc(on); if (v()) Array.from(v().textTracks).forEach((t, i) => { t.mode = on && i === 0 ? "showing" : "disabled"; }); };
  const btn = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 30, minWidth: 30, padding: "0 6px", border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "inherit", font: `600 12px/1 ${pixMono}`, cursor: "pointer" };
  const now = chapters.reduce((a, c, i) => (at >= c.at ? i : a), -1);
  return (
    <div className="pix-vp" style={{ fontFamily: pixSans, ...style }}>
      <div ref={box} role="region" aria-label={title ? `Video: ${title}` : "Video"} style={{ position: "relative", aspectRatio: aspect, width: "100%", borderRadius: "var(--radius-xl, 8px)", overflow: "hidden", background: "var(--pix-vp-paper, #09090b)", color: "var(--pix-vp-ink, #ffffff)" }}>
        <video ref={video} src={src} poster={poster} preload={preload} playsInline muted={muted} onClick={toggle}
          onPlay={() => { setPlaying(true); setStarted(true); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setFailed(true)}
          onLoadedMetadata={(e) => { if (Number.isFinite(e.target.duration)) setLength(e.target.duration); }} onTimeUpdate={(e) => { setAt(e.target.currentTime); if (onTimeUpdate) onTimeUpdate(e.target.currentTime); }}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", display: "block" }}>
          {(sources || []).map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          {captions.map((c, i) => <track key={c.src} kind="captions" src={c.src} srcLang={c.lang} label={c.label} default={i === 0 && cc} />)}
        </video>
        {!started ? (
          <button type="button" className="pix-vp-big" onClick={play} aria-label={title ? `Play ${title}` : "Play video"}
            style={{ position: "absolute", inset: 0, margin: "auto", width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", border: 0, borderRadius: 999, background: "rgba(9,9,11,0.72)", color: "inherit", cursor: "pointer" }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" /></svg>
          </button>
        ) : null}
        {failed ? <div role="alert" style={{ position: "absolute", left: 0, right: 0, top: 0, padding: "10px 14px", background: "rgba(9,9,11,0.8)", font: `500 13px/1.4 ${pixSans}` }}>This video can't be played here.</div> : null}
        {started ? (
          <div className="pix-vp-bar" style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", gap: 6, padding: "18px 10px 8px", background: "linear-gradient(transparent, rgba(9,9,11,0.85))" }}>
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} style={btn}><I fill d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5.5v13l11-6.5z"} /></button>
            <input type="range" min={0} max={length || 0} step="0.1" value={Math.min(at, length || 0)} onChange={(e) => seek(Number(e.target.value))} aria-label="Seek" aria-valuetext={`${time(at)} of ${time(length)}`} style={{ flex: 1, minWidth: 40, "--p": `${length ? (at / length) * 100 : 0}%` }} />
            <span style={{ font: `500 12px/1 ${pixMono}`, whiteSpace: "nowrap" }}>{time(at)} / {time(length)}</span>
            <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label="Mute" style={btn}><I d={muted ? "M11 5L6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6" : "M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"} /></button>
            {captions.length ? <button type="button" onClick={caption} aria-pressed={cc} aria-label="Captions" style={{ ...btn, textDecoration: cc ? "underline" : "none", textUnderlineOffset: 4 }}>CC</button> : null}
            <button type="button" onClick={() => { const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; setRate(r); if (v()) v().playbackRate = r; }} aria-label={`Speed: ${rate} times`} style={btn}>{rate}x</button>
            <button type="button" onClick={() => { if (typeof document === "undefined") return; if (document.fullscreenElement) document.exitFullscreen(); else if (box.current && box.current.requestFullscreen) box.current.requestFullscreen(); }} aria-label="Full screen" style={btn}><I d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></button>
          </div>
        ) : null}
      </div>
      {chapters.length ? (
        <ol aria-label="Chapters" style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gap: 2 }}>
          {chapters.map((c, i) => (
            <li key={c.at}>
              <button type="button" onClick={() => seek(c.at, true)} aria-current={i === now && started ? "true" : undefined} className="pix-vp-ch pix-o-focus"
                style={{ display: "flex", alignItems: "baseline", gap: 12, width: "100%", padding: "7px 10px", border: 0, borderRadius: "var(--radius-md, 4px)", textAlign: "left", background: i === now && started ? "var(--bg-muted, #f4f4f5)" : "transparent", color: "var(--fg1, #18181b)", cursor: "pointer" }}>
                <span style={{ font: `500 12px/1.5 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{time(c.at)}</span>
                <span style={{ minWidth: 0 }}><span style={{ font: `500 13px/1.5 ${pixSans}` }}>{c.label}</span>{c.description ? <span style={{ display: "block", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{c.description}</span> : null}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
