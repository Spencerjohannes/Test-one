import React, { useState, useEffect, useRef, useCallback } from "react";

const SHADES = [
  { id:"s0", bg:"#FFFFFF", tx:"#1C1C1E" }, { id:"s1", bg:"#EFEFEF", tx:"#1C1C1E" },
  { id:"s2", bg:"#DCDCDC", tx:"#1C1C1E" }, { id:"s3", bg:"#C6C6C6", tx:"#1C1C1E" },
  { id:"s4", bg:"#ABABAB", tx:"#1C1C1E" }, { id:"s5", bg:"#868686", tx:"#FFFFFF" },
  { id:"s6", bg:"#575757", tx:"#FFFFFF" }, { id:"s7", bg:"#2C2C2C", tx:"#FFFFFF" },
];
const PENS = [
  { id:"fine",   name:"Fine",   base:0.8, pm:0.15, op:1.0,  cap:"round"  },
  { id:"pen",    name:"Pen",    base:2,   pm:1.2,  op:1.0,  cap:"round"  },
  { id:"brush",  name:"Brush",  base:5,   pm:3.0,  op:0.88, cap:"round"  },
  { id:"marker", name:"Marker", base:10,  pm:0.0,  op:0.5,  cap:"square" },
  { id:"pencil", name:"Pencil", base:1.5, pm:0.5,  op:0.65, cap:"round"  },
];
const SIZES   = [1, 2, 3, 5, 8];
const MONTHS  = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS3 = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAYS1   = ["S","M","T","W","T","F","S"];
const DAYS3   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DAYFUL  = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const WKEND   = [0, 6];

const NOW      = new Date();
const toKey    = (y, m, d) => `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
const todayKey = toKey(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
let   _id      = Date.now();
const mkEvt    = (title, time) => ({ id: String(_id++), title: title || "", time: time || "" });

// Tokens
const BL  = "#007AFF";
const RED = "#FF3B30";
const BG  = "#F2F2F7";
const WH  = "#FFFFFF";
const INK = "#1C1C1E";
const I2  = "rgba(60,60,67,0.6)";
const SEP = "rgba(60,60,67,0.12)";
const FN  = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif";

function paintRuled(ctx, w, h) {
  ctx.fillStyle = "#FEFEFE";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(60,60,67,0.1)";
  ctx.lineWidth = 0.8;
  for (let y = 40; y < h; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,59,48,0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(54, 0); ctx.lineTo(54, h); ctx.stroke();
}

export default function App() {
  const [year,    setYear]    = useState(NOW.getFullYear());
  const [month,   setMonth]   = useState(NOW.getMonth());
  const [view,    setView]    = useState("month");
  const [sel,     setSel]     = useState(null);
  const [modal,   setModal]   = useState(false);
  const [shades,  setShades]  = useState({});
  const [legend,  setLegend]  = useState({});
  const [evts,    setEvts]    = useState({});
  const [gcEvts,  setGcEvts]  = useState({});
  const [query,   setQuery]   = useState("");
  const [ready,   setReady]   = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [penType, setPenType] = useState("pen");
  const [penSize, setPenSize] = useState(2);
  const [tool,    setTool]    = useState("pen");
  const [showSh,  setShowSh]  = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [qDate,   setQDate]   = useState("");
  const [qTitle,  setQTitle]  = useState("");
  const [qTime,   setQTime]   = useState("");
  const [wkAnch,  setWkAnch]  = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d;
  });

  const cvRef    = useRef(null);
  const painting = useRef(false);
  const lastPt   = useRef(null);
  const dsRef    = useRef({ tool: "pen", penType: "pen", penSize: 2 });

  useEffect(() => { dsRef.current = { tool, penType, penSize }; }, [tool, penType, penSize]);

  // Storage
  useEffect(() => {
    (async () => {
      try {
        const r1 = await window.storage.get("bxv5-shades"); if (r1) setShades(JSON.parse(r1.value));
        const r2 = await window.storage.get("bxv5-legend"); if (r2) setLegend(JSON.parse(r2.value));
        const r3 = await window.storage.get("bxv5-evts");   if (r3) setEvts(JSON.parse(r3.value));
      } catch (e) {}
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (ready) window.storage.set("bxv5-shades", JSON.stringify(shades)).catch(() => {}); }, [shades, ready]);
  useEffect(() => { if (ready) window.storage.set("bxv5-legend", JSON.stringify(legend)).catch(() => {}); }, [legend, ready]);
  useEffect(() => { if (ready) window.storage.set("bxv5-evts",   JSON.stringify(evts)  ).catch(() => {}); }, [evts,   ready]);

  // Canvas load
  useEffect(() => {
    if (view !== "detail" || !sel) return;
    const t = setTimeout(() => {
      const cv = cvRef.current; if (!cv) return;
      paintRuled(cv.getContext("2d"), cv.width, cv.height);
      window.storage.get("bxv5-draw-" + sel).then(r => {
        if (!r || !r.value) return;
        const img = new Image();
        img.src = r.value;
        img.onload = () => { const c = cvRef.current; if (c) c.getContext("2d").drawImage(img, 0, 0); };
      }).catch(() => {});
    }, 80);
    return () => clearTimeout(t);
  }, [view, sel]);

  const saveDraw = useCallback(() => {
    const cv = cvRef.current; if (!cv || !sel) return;
    window.storage.set("bxv5-draw-" + sel, cv.toDataURL("image/png")).catch(() => {});
  }, [sel]);

  const getPos = (e) => {
    const cv = cvRef.current; if (!cv) return null;
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height), p: e.pressure != null ? e.pressure : 0.5 };
  };

  const applyStroke = (ctx, x1, y1, x2, y2, p, ds) => {
    if (ds.tool === "eraser") {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = "#FEFEFE"; ctx.lineWidth = 40; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
      return;
    }
    const pen = PENS.find(x => x.id === ds.penType) || PENS[1];
    const lw = Math.max(0.5, (pen.base + ds.penSize - 2) * (1 + pen.pm * (p - 0.5)));
    ctx.globalAlpha = pen.op;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineCap = pen.cap; ctx.lineJoin = "round"; ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const onDown = useCallback((e) => {
    e.preventDefault();
    const cv = cvRef.current; if (!cv) return;
    cv.setPointerCapture(e.pointerId);
    painting.current = true;
    const pt = getPos(e); if (!pt) return;
    lastPt.current = pt;
    applyStroke(cv.getContext("2d"), pt.x, pt.y, pt.x + 0.1, pt.y + 0.1, pt.p, dsRef.current);
  }, []);

  const onMove = useCallback((e) => {
    if (!painting.current) return;
    e.preventDefault();
    const cv = cvRef.current; if (!cv) return;
    const pt = getPos(e); const lp = lastPt.current;
    if (!pt || !lp) return;
    applyStroke(cv.getContext("2d"), lp.x, lp.y, pt.x, pt.y, pt.p, dsRef.current);
    lastPt.current = pt;
  }, []);

  const onUp = useCallback(() => {
    if (!painting.current) return;
    painting.current = false; lastPt.current = null; saveDraw();
  }, [saveDraw]);

  const clearCanvas = () => {
    const cv = cvRef.current; if (!cv) return;
    paintRuled(cv.getContext("2d"), cv.width, cv.height); saveDraw();
  };

  // Events CRUD
  const getDE = (k) => evts[k] || [];
  const setDE = (k, v) => setEvts(p => ({ ...p, [k]: v }));
  const addEvt = (k, t, tm) => setDE(k, [...getDE(k), mkEvt(t, tm)]);
  const delEvt = (k, id) => setDE(k, getDE(k).filter(e => e.id !== id));
  const updEvt = (k, id, f, v) => setDE(k, getDE(k).map(e => e.id === id ? Object.assign({}, e, { [f]: v }) : e));

  // GCal
  const syncGCal = useCallback(async () => {
    setSyncing(true); setSyncMsg("Syncing…");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 2000,
          messages: [{ role: "user", content: "Fetch all events from my Google Calendar for " + MONTHS[month] + " " + year + ". Respond ONLY with a raw JSON array, no markdown, no backticks. Each item: {\"date\":\"YYYY-MM-DD\",\"title\":\"string\",\"time\":\"HH:MM or null\"}. If none return []." }],
          mcp_servers: [{ type: "url", url: "https://calendarmcp.googleapis.com/mcp/v1", name: "gcal" }]
        })
      });
      const data = await res.json();
      let arr = [];
      for (let i = 0; i < data.content.length; i++) {
        const b = data.content[i];
        if (b.type === "text") {
          try { const p = JSON.parse(b.text.replace(/```[a-z]*\n?|```/g, "").trim()); if (Array.isArray(p)) { arr = p; break; } } catch (e) {}
        }
        if (b.type === "mcp_tool_result") {
          try { const t = b.content && b.content[0] ? b.content[0].text : ""; const p = JSON.parse(t); if (Array.isArray(p)) { arr = p; break; } } catch (e) {}
        }
      }
      const grp = {};
      for (let i = 0; i < arr.length; i++) {
        const e = arr[i];
        if (!grp[e.date]) grp[e.date] = [];
        grp[e.date].push({ title: e.title, time: e.time });
      }
      setGcEvts(grp);
      setSyncMsg(arr.length + " event" + (arr.length !== 1 ? "s" : "") + " synced");
    } catch (e) { setSyncMsg("Sync failed"); }
    setSyncing(false);
  }, [month, year]);

  useEffect(() => { syncGCal(); }, [month, year]);

  // Calendar math
  const dIM = new Date(year, month + 1, 0).getDate();
  const fD  = new Date(year, month, 1).getDay();
  const cells = [];
  for (let i = 0; i < fD; i++) cells.push(null);
  for (let d = 1; d <= dIM; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  const wkDays = [];
  for (let i = 0; i < 7; i++) { const d = new Date(wkAnch); d.setDate(d.getDate() + i); wkDays.push(d); }

  const prevM = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextM = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };
  const prevW = () => { const d = new Date(wkAnch); d.setDate(d.getDate() - 7); setWkAnch(d); };
  const nextW = () => { const d = new Date(wkAnch); d.setDate(d.getDate() + 7); setWkAnch(d); };
  const goToday = () => { setYear(NOW.getFullYear()); setMonth(NOW.getMonth()); setView("month"); };

  // Search
  const results = [];
  if (query.trim()) {
    const q = query.toLowerCase();
    const eKeys = Object.keys(evts);
    for (let i = 0; i < eKeys.length; i++) {
      const k = eKeys[i];
      const arr = evts[k] || [];
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].title.toLowerCase().indexOf(q) !== -1) results.push({ key: k, e: arr[j], gc: false });
      }
    }
    const gKeys = Object.keys(gcEvts);
    for (let i = 0; i < gKeys.length; i++) {
      const k = gKeys[i];
      const arr = gcEvts[k] || [];
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].title.toLowerCase().indexOf(q) !== -1) results.push({ key: k, e: arr[j], gc: true });
      }
    }
  }

  // Print
  const printMonth = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    let h = "<html><head><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;vertical-align:top}th{background:#f5f5f7;font-size:12px}.ev{font-size:11px;margin:2px 0;padding:2px 6px;background:#007AFF;color:#fff;border-radius:4px;display:block}.gc{background:#E3F0FF;color:#007AFF}</style></head><body>";
    h += "<h2>" + MONTHS[month] + " " + year + "</h2><table><tr>" + DAYS3.map(function(d) { return "<th>" + d + "</th>"; }).join("") + "</tr>";
    for (let ri = 0; ri < rows.length; ri++) {
      h += "<tr>";
      for (let ci = 0; ci < rows[ri].length; ci++) {
        const d = rows[ri][ci];
        if (!d) { h += "<td style='background:#fafafa'></td>"; continue; }
        const k = toKey(year, month, d);
        const de = getDE(k); const ge = gcEvts[k] || [];
        h += "<td><b>" + d + "</b>";
        for (let i = 0; i < de.length; i++) h += "<span class='ev'>" + (de[i].time ? de[i].time + " " : "") + (de[i].title || "–") + "</span>";
        for (let i = 0; i < ge.length; i++) h += "<span class='ev gc'>" + (ge[i].time ? ge[i].time + " " : "") + ge[i].title + "</span>";
        h += "</td>";
      }
      h += "</tr>";
    }
    h += "</table></body></html>";
    w.document.write(h); w.document.close(); w.print();
  };

  // Tab bar helper
  const tabBar = (
    <div style={{ background: "rgba(248,248,250,0.96)", borderTop: "0.5px solid " + SEP, display: "flex", padding: "8px 0 28px", position: "sticky", bottom: 0, zIndex: 10 }}>
      {[{ id: "month", icon: "▦", lbl: "Month" }, { id: "week", icon: "▤", lbl: "Week" }, { id: "search", icon: "⌕", lbl: "Search" }].map(t => (
        <button key={t.id} onClick={() => setView(t.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "2px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <span style={{ fontSize: 22, color: view === t.id ? BL : I2 }}>{t.icon}</span>
          <span style={{ fontFamily: FN, fontSize: 10, color: view === t.id ? BL : I2, fontWeight: view === t.id ? "600" : "400" }}>{t.lbl}</span>
        </button>
      ))}
      <button onClick={goToday} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "2px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: BL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FN, fontSize: 13, fontWeight: "700", color: WH }}>{NOW.getDate()}</div>
        <span style={{ fontFamily: FN, fontSize: 10, color: BL }}>Today</span>
      </button>
    </div>
  );

  // ── DETAIL VIEW ─────────────────────────────────────────────────────────────
  if (view === "detail" && sel) {
    const parts = sel.split("-").map(Number);
    const sy = parts[0]; const sm = parts[1]; const sd = parts[2];
    const dayName = DAYFUL[new Date(sy, sm - 1, sd).getDay()];
    const shade = shades[sel] || "s0";
    const s = SHADES.find(x => x.id === shade) || SHADES[0];
    const dayEvts = getDE(sel);
    const gcD = gcEvts[sel] || [];

    return (
      <div style={{ fontFamily: FN, minHeight: "100vh", background: BG, color: INK, display: "flex", flexDirection: "column" }}>
        {/* Nav */}
        <div style={{ background: "rgba(248,248,250,0.94)", borderBottom: "0.5px solid " + SEP, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, position: "sticky", top: 0, zIndex: 10 }}>
          <button onClick={() => { saveDraw(); setView("month"); }} style={{ fontFamily: FN, fontSize: 17, color: BL, background: "none", border: "none", cursor: "pointer", padding: 0, whiteSpace: "nowrap" }}>
            ‹ {MONTHS3[sm - 1]}
          </button>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 17, fontWeight: "600" }}>{dayName}</div>
            <div style={{ fontSize: 13, color: I2 }}>{MONTHS[sm - 1]} {sd}, {sy}</div>
          </div>
          <div onClick={() => setShowSh(!showSh)} style={{ width: 30, height: 30, borderRadius: 8, background: s.bg, border: "1.5px solid " + SEP, cursor: "pointer", flexShrink: 0 }} />
        </div>

        {/* Shade picker */}
        {showSh && (
          <div style={{ background: WH, padding: "12px 16px", borderBottom: "0.5px solid " + SEP, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {SHADES.map(sh => (
              <div key={sh.id} onClick={() => { setShades(p => Object.assign({}, p, { [sel]: sh.id })); setShowSh(false); }}
                style={{ width: 36, height: 36, borderRadius: 10, background: sh.bg, cursor: "pointer", border: shade === sh.id ? "2.5px solid " + BL : "1px solid " + SEP }} />
            ))}
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 16px" }}>
          {/* Events */}
          <div style={{ fontFamily: FN, fontSize: 13, fontWeight: "600", color: I2, letterSpacing: 0.3, padding: "20px 0 6px", textTransform: "uppercase" }}>My events</div>
          <div style={{ background: WH, borderRadius: 16, overflow: "hidden" }}>
            {dayEvts.map((e, i) => (
              <div key={e.id} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: i === dayEvts.length - 1 ? "none" : "0.5px solid " + SEP }}>
                <div style={{ flex: 1 }}>
                  <input value={e.title} onChange={ev => updEvt(sel, e.id, "title", ev.target.value)} placeholder="Event title"
                    style={{ fontFamily: FN, fontSize: 16, color: INK, border: "none", background: "transparent", outline: "none", width: "100%", marginBottom: 3, display: "block" }} />
                  <input value={e.time} onChange={ev => updEvt(sel, e.id, "time", ev.target.value)} placeholder="Time"
                    style={{ fontFamily: FN, fontSize: 13, color: I2, border: "none", background: "transparent", outline: "none", width: "100%", display: "block" }} />
                </div>
                <button onClick={() => delEvt(sel, e.id)} style={{ background: "none", border: "none", color: RED, fontSize: 22, cursor: "pointer", padding: "0 0 0 10px", lineHeight: 1 }}>−</button>
              </div>
            ))}
            <div onClick={() => addEvt(sel, "", "")} style={{ display: "flex", alignItems: "center", padding: "12px 16px", cursor: "pointer" }}>
              <span style={{ color: BL, fontSize: 20, marginRight: 10, lineHeight: 1 }}>＋</span>
              <span style={{ fontFamily: FN, fontSize: 16, color: BL }}>Add event</span>
            </div>
          </div>

          {/* GCal */}
          {gcD.length > 0 && (
            <div>
              <div style={{ fontFamily: FN, fontSize: 13, fontWeight: "600", color: I2, letterSpacing: 0.3, padding: "20px 0 6px", textTransform: "uppercase" }}>Google Calendar</div>
              <div style={{ background: WH, borderRadius: 16, overflow: "hidden" }}>
                {gcD.map((e, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: i === gcD.length - 1 ? "none" : "0.5px solid " + SEP }}>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: BL, marginRight: 12, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 16, color: INK }}>{e.title}</div>
                      {e.time && <div style={{ fontSize: 13, color: I2 }}>{e.time}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div style={{ fontFamily: FN, fontSize: 13, fontWeight: "600", color: I2, letterSpacing: 0.3, padding: "20px 0 6px", textTransform: "uppercase" }}>Notes</div>
          <div style={{ borderRadius: 16, overflow: "hidden", background: WH, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 16 }}>
            <canvas ref={cvRef} width={1200} height={1400}
              style={{ width: "100%", display: "block", touchAction: "none", cursor: tool === "eraser" ? "cell" : "crosshair", minHeight: 260 }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onPointerCancel={onUp} />
          </div>
        </div>

        {/* Drawing toolbar */}
        <div style={{ background: "rgba(248,248,250,0.96)", borderTop: "0.5px solid " + SEP, padding: "10px 16px 28px" }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 10, overflowX: "auto", paddingBottom: 2 }}>
            {PENS.map(p => (
              <button key={p.id} onClick={() => { setPenType(p.id); setTool("pen"); }}
                style={{ fontFamily: FN, fontSize: 14, fontWeight: "500", padding: "8px 16px", borderRadius: 20, border: "none", cursor: "pointer", whiteSpace: "nowrap", background: tool === "pen" && penType === p.id ? BL : "rgba(120,120,128,0.12)", color: tool === "pen" && penType === p.id ? WH : INK }}>
                {p.name}
              </button>
            ))}
            <button onClick={() => setTool("eraser")}
              style={{ fontFamily: FN, fontSize: 14, fontWeight: "500", padding: "8px 16px", borderRadius: 20, border: "none", cursor: "pointer", background: tool === "eraser" ? BL : "rgba(120,120,128,0.12)", color: tool === "eraser" ? WH : INK }}>
              Eraser
            </button>
            <button onClick={clearCanvas}
              style={{ fontFamily: FN, fontSize: 14, padding: "8px 16px", borderRadius: 20, border: "none", cursor: "pointer", background: "rgba(255,59,48,0.1)", color: RED, whiteSpace: "nowrap" }}>
              Clear
            </button>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontFamily: FN, fontSize: 12, color: I2 }}>Size</span>
            {SIZES.map(sz => {
              const on = penSize === sz && tool === "pen";
              const d = Math.min(sz * 3 + 6, 26);
              return (
                <button key={sz} onClick={() => { setPenSize(sz); setTool("pen"); }}
                  style={{ width: d + 12, height: d + 12, borderRadius: "50%", border: "none", cursor: "pointer", background: on ? BL : "rgba(120,120,128,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <div style={{ width: d * 0.45, height: d * 0.45, borderRadius: "50%", background: on ? WH : "rgba(60,60,67,0.4)" }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── WEEK VIEW ────────────────────────────────────────────────────────────────
  if (view === "week") {
    const d0 = wkDays[0]; const d6 = wkDays[6];
    const wl = MONTHS3[d0.getMonth()] + " " + d0.getDate() + " – " + MONTHS3[d6.getMonth()] + " " + d6.getDate() + ", " + d6.getFullYear();
    return (
      <div style={{ fontFamily: FN, minHeight: "100vh", background: BG, color: INK, display: "flex", flexDirection: "column" }}>
        <div style={{ background: "rgba(248,248,250,0.94)", borderBottom: "0.5px solid " + SEP, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, position: "sticky", top: 0, zIndex: 10 }}>
          <button onClick={prevW} style={{ background: "none", border: "none", color: BL, fontSize: 22, cursor: "pointer" }}>‹</button>
          <div style={{ flex: 1, textAlign: "center", fontSize: 17, fontWeight: "600" }}>{wl}</div>
          <button onClick={nextW} style={{ background: "none", border: "none", color: BL, fontSize: 22, cursor: "pointer" }}>›</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", background: WH, borderBottom: "0.5px solid " + SEP }}>
          {wkDays.map((d, i) => {
            const k = toKey(d.getFullYear(), d.getMonth(), d.getDate());
            const isT = k === todayKey;
            return (
              <div key={i} style={{ textAlign: "center", padding: "8px 2px", borderRight: i < 6 ? "0.5px solid " + SEP : "none" }}>
                <div style={{ fontSize: 11, fontWeight: "600", color: isT ? BL : I2, letterSpacing: 0.5 }}>{DAYS3[i]}</div>
                <div onClick={() => { setSel(k); setView("detail"); }}
                  style={{ width: 32, height: 32, borderRadius: "50%", margin: "4px auto 0", background: isT ? BL : "transparent", color: isT ? WH : INK, fontSize: 17, fontWeight: "600", lineHeight: "32px", cursor: "pointer" }}>{d.getDate()}</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", flex: 1 }}>
          {wkDays.map((d, i) => {
            const k = toKey(d.getFullYear(), d.getMonth(), d.getDate());
            const de = getDE(k); const ge = gcEvts[k] || [];
            const sh = SHADES.find(x => x.id === (shades[k] || "s0")) || SHADES[0];
            return (
              <div key={i} onClick={() => { setSel(k); setView("detail"); }}
                style={{ borderRight: i < 6 ? "0.5px solid " + SEP : "none", borderTop: "0.5px solid " + SEP, padding: 6, cursor: "pointer", background: sh.bg, minHeight: 120 }}>
                {de.map(e => (
                  <div key={e.id} style={{ background: BL, color: WH, borderRadius: 6, padding: "3px 6px", fontSize: 10, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.time ? e.time + " " : ""}{e.title || "–"}
                  </div>
                ))}
                {ge.map((e, j) => (
                  <div key={j} style={{ background: "rgba(0,122,255,0.1)", color: BL, borderRadius: 6, padding: "3px 6px", fontSize: 10, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.time ? e.time + " " : ""}{e.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        {tabBar}
      </div>
    );
  }

  // ── SEARCH VIEW ──────────────────────────────────────────────────────────────
  if (view === "search") {
    return (
      <div style={{ fontFamily: FN, minHeight: "100vh", background: BG, color: INK, display: "flex", flexDirection: "column" }}>
        <div style={{ background: "rgba(248,248,250,0.94)", borderBottom: "0.5px solid " + SEP, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10, position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ fontSize: 22, fontWeight: "700" }}>Search</div>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search events…"
            style={{ fontFamily: FN, fontSize: 17, width: "100%", boxSizing: "border-box", padding: "10px 14px", borderRadius: 12, border: "none", background: "rgba(120,120,128,0.12)", color: INK, outline: "none" }} />
        </div>
        <div style={{ flex: 1, padding: "8px 16px", overflowY: "auto" }}>
          {!query.trim()
            ? <div style={{ textAlign: "center", color: I2, padding: "48px 0", fontSize: 16 }}>Search across all your events</div>
            : results.length === 0
              ? <div style={{ textAlign: "center", color: I2, padding: "48px 0", fontSize: 16 }}>No results for "{query}"</div>
              : (
                <div style={{ background: WH, borderRadius: 16, overflow: "hidden" }}>
                  {results.map(({ key, e, gc }, i) => {
                    const p = key.split("-").map(Number);
                    return (
                      <div key={key + i} onClick={() => { setSel(key); setView("detail"); }}
                        style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: i === results.length - 1 ? "none" : "0.5px solid " + SEP, cursor: "pointer" }}>
                        <div style={{ width: 8, height: 8, borderRadius: 4, background: gc ? "rgba(0,122,255,0.4)" : BL, marginRight: 12, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 16, color: INK }}>{e.title}</div>
                          <div style={{ fontSize: 13, color: I2 }}>{MONTHS3[p[1] - 1]} {p[2]}, {p[0]}{e.time ? " · " + e.time : ""}</div>
                        </div>
                        <span style={{ color: "rgba(60,60,67,0.3)", fontSize: 18 }}>›</span>
                      </div>
                    );
                  })}
                </div>
              )
          }
        </div>
        {tabBar}
      </div>
    );
  }

  // ── MONTH VIEW ───────────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily: FN, minHeight: "100vh", background: BG, color: INK, display: "flex", flexDirection: "column" }}>
      {/* Nav */}
      <div style={{ background: "rgba(248,248,250,0.94)", borderBottom: "0.5px solid " + SEP, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={prevM} style={{ background: "none", border: "none", color: BL, fontSize: 24, cursor: "pointer", lineHeight: 1 }}>‹</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 24, fontWeight: "700", lineHeight: 1 }}>{MONTHS[month]}</div>
          <div style={{ fontSize: 13, color: I2, marginTop: 2 }}>{year}</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          {syncMsg && <span style={{ fontSize: 11, color: I2 }}>{syncMsg}</span>}
          <button onClick={syncGCal} disabled={syncing} style={{ fontFamily: FN, fontSize: 13, fontWeight: "500", padding: "8px 14px", borderRadius: 20, border: "none", cursor: syncing ? "default" : "pointer", background: syncing ? "rgba(120,120,128,0.12)" : BL, color: syncing ? I2 : WH }}>
            {syncing ? "Syncing…" : "Sync"}
          </button>
          <button onClick={() => setShowKey(!showKey)} style={{ fontFamily: FN, fontSize: 13, fontWeight: "500", padding: "8px 14px", borderRadius: 20, border: "none", cursor: "pointer", background: showKey ? BL : "rgba(120,120,128,0.12)", color: showKey ? WH : INK }}>Key</button>
          <button onClick={printMonth} style={{ fontFamily: FN, fontSize: 13, fontWeight: "500", padding: "8px 14px", borderRadius: 20, border: "none", cursor: "pointer", background: "rgba(120,120,128,0.12)", color: INK }}>Export</button>
          <button onClick={nextM} style={{ background: "none", border: "none", color: BL, fontSize: 24, cursor: "pointer", lineHeight: 1 }}>›</button>
        </div>
      </div>

      {/* Legend */}
      {showKey && (
        <div style={{ background: WH, padding: "12px 16px", borderBottom: "0.5px solid " + SEP }}>
          <div style={{ fontSize: 12, fontWeight: "600", color: I2, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.4 }}>Shade key</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SHADES.map(s => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: s.bg, border: "1px solid " + SEP, flexShrink: 0 }} />
                <input value={legend[s.id] || ""} onChange={e => setLegend(p => Object.assign({}, p, { [s.id]: e.target.value }))} placeholder="Label…"
                  style={{ fontFamily: FN, fontSize: 13, border: "none", background: "rgba(120,120,128,0.08)", padding: "4px 8px", borderRadius: 8, width: 90, color: INK, outline: "none" }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Day headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", background: WH, borderBottom: "0.5px solid " + SEP }}>
        {DAYS1.map((d, i) => (
          <div key={i} style={{ textAlign: "center", padding: "6px 0", fontSize: 11, fontWeight: "600", letterSpacing: 0.5, color: WKEND.includes(i) ? I2 : "rgba(60,60,67,0.3)" }}>{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {rows.map((row, ri) => (
          <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", flex: 1, borderBottom: "0.5px solid " + SEP }}>
            {row.map((d, ci) => {
              if (!d) return <div key={"e" + ri + ci} style={{ borderRight: ci < 6 ? "0.5px solid " + SEP : "none", background: "rgba(242,242,247,0.7)", minHeight: 88 }} />;
              const k = toKey(year, month, d);
              const s = SHADES.find(x => x.id === (shades[k] || "s0")) || SHADES[0];
              const de = getDE(k);
              const ge = gcEvts[k] || [];
              const isT = k === todayKey;
              const isWE = WKEND.includes(ci);
              const total = de.length + ge.length;
              return (
                <div key={k} onClick={() => { setSel(k); setView("detail"); }}
                  style={{ background: s.bg, borderRight: ci < 6 ? "0.5px solid " + SEP : "none", padding: 5, cursor: "pointer", minHeight: 88, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 2 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: isT ? BL : "transparent", color: isT ? WH : isWE ? I2 : s.tx, fontSize: 14, fontWeight: isT ? "700" : "400", display: "flex", alignItems: "center", justifyContent: "center" }}>{d}</div>
                    {total > 0 && <span style={{ fontSize: 9, color: s.tx, opacity: 0.4, paddingTop: 6 }}>{total}</span>}
                  </div>
                  {de.slice(0, 2).map(e => (
                    <div key={e.id} style={{ background: BL, color: WH, borderRadius: 5, padding: "2px 5px", fontSize: 10, marginBottom: 2, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {e.time ? e.time + " " : ""}{e.title || "–"}
                    </div>
                  ))}
                  {de.length > 2 && <div style={{ fontSize: 9, color: s.tx, opacity: 0.45 }}>+{de.length - 2} more</div>}
                  {de.length < 2 && ge.slice(0, 2 - de.length).map((e, j) => (
                    <div key={j} style={{ background: "rgba(0,122,255,0.1)", color: BL, borderRadius: 5, padding: "2px 5px", fontSize: 10, marginBottom: 2, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {e.time ? e.time + " " : ""}{e.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Floating + */}
      <button onClick={() => { setQDate(todayKey); setModal(true); }}
        style={{ position: "fixed", right: 20, bottom: 96, width: 56, height: 56, borderRadius: 28, background: BL, border: "none", color: WH, fontSize: 30, cursor: "pointer", zIndex: 50, boxShadow: "0 4px 20px rgba(0,122,255,0.45)", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>＋</button>

      {tabBar}

      {/* Quick-add modal */}
      {modal && (
        <div onClick={e => { if (e.target === e.currentTarget) setModal(false); }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "flex-end" }}>
          <div style={{ background: WH, borderRadius: "24px 24px 0 0", padding: "20px 20px 44px", width: "100%", boxSizing: "border-box" }}>
            <div style={{ width: 36, height: 4, background: SEP, borderRadius: 2, margin: "0 auto 20px" }} />
            <div style={{ fontSize: 20, fontWeight: "700", marginBottom: 16 }}>Add event</div>
            <input type="date" value={qDate} onChange={e => setQDate(e.target.value)}
              style={{ fontFamily: FN, fontSize: 15, width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 12, border: "1px solid " + SEP, color: BL, marginBottom: 10, outline: "none", background: BG }} />
            <input value={qTitle} onChange={e => setQTitle(e.target.value)} placeholder="Event title"
              style={{ fontFamily: FN, fontSize: 17, width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 12, border: "none", background: BG, color: INK, marginBottom: 10, outline: "none" }} />
            <input value={qTime} onChange={e => setQTime(e.target.value)} placeholder="Time  (e.g. 3:00 PM)"
              style={{ fontFamily: FN, fontSize: 15, width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 12, border: "none", background: BG, color: INK, marginBottom: 20, outline: "none" }} />
            <button onClick={() => {
              if (qDate && qTitle.trim()) addEvt(qDate, qTitle.trim(), qTime.trim());
              setModal(false); setQTitle(""); setQTime(""); setQDate("");
            }} style={{ width: "100%", padding: 16, borderRadius: 14, border: "none", background: BL, color: WH, fontFamily: FN, fontSize: 17, fontWeight: "600", cursor: "pointer" }}>
              Add event
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
