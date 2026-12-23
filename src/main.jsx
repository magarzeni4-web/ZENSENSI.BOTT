import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Device } from "@capacitor/device";
import "./style.css";

const STORAGE_KEY = "zensensi.presets.v2";
const defaults = { General: 170, "Red Dot": 155, "2X Scope": 135, "4X Scope": 125, Sniper: 105, "Free Look": 150 };

function makeCalibration(form) {
  // Transparent baseline heuristic. Refine using the user's training feedback.
  const style = form.style === "Aggressive" ? 8 : form.style === "Precision" ? -7 : 0;
  const fingers = form.fingers === "4" ? 3 : form.fingers === "2" ? -3 : 0;
  const gyro = form.gyro === "Yes" ? -7 : 0;
  const refresh = form.refresh === "120 Hz" ? 2 : form.refresh === "90 Hz" ? 1 : 0;
  const density = form.density === "High" ? -2 : form.density === "Low" ? 2 : 0;
  const base = style + fingers + gyro + refresh + density;
  const clamp = (v, lo=0, hi=200) => Math.max(lo, Math.min(hi, Math.round(v)));
  return {
    General: clamp(162 + base), "Red Dot": clamp(150 + base),
    "2X Scope": clamp(132 + base), "4X Scope": clamp(119 + base),
    Sniper: clamp(98 + base, 0, 150), "Free Look": clamp(145 + base)
  };
}
function readPresets() {
  try { const x = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(x) ? x : []; }
  catch { return []; }
}
function App() {
  const [page,setPage] = useState("Home");
  const [form,setForm] = useState({ device:"", style:"Aggressive", fingers:"3", gyro:"No", refresh:"120 Hz", density:"Default" });
  const [values,setValues] = useState(defaults);
  const [presets,setPresets] = useState(readPresets);
  const [presetName,setPresetName] = useState("My Headshot Profile");
  const [deviceInfo,setDeviceInfo] = useState(null);
  const [diagError,setDiagError] = useState("");
  const [feedback,setFeedback] = useState("steady");
  const [message,setMessage] = useState("");
  const [ramAdvice,setRamAdvice] = useState(true);
  const [fpsAdvice,setFpsAdvice] = useState(true);
  const [thermalAdvice,setThermalAdvice] = useState(true);

  useEffect(()=>{ localStorage.setItem(STORAGE_KEY, JSON.stringify(presets)); },[presets]);
  useEffect(()=>{ scanDevice(); },[]);
  const update = (k,v) => setForm(old=>({...old,[k]:v}));
  const generated = useMemo(()=>makeCalibration(form),[form]);

  async function scanDevice() {
    setDiagError("");
    try {
      const info = await Device.getInfo();
      const id = await Device.getId();
      setDeviceInfo({...info, uuid:id.identifier});
      setForm(old=>({...old,device:old.device || [info.manufacturer,info.model].filter(Boolean).join(" ") || "Android device"}));
    } catch (e) {
      setDiagError("Native device details are unavailable in this browser preview. Install the Capacitor app to read supported device information.");
    }
  }
  function generate() { setValues(generated); setMessage("Calibration baseline generated. Test it in Training Ground."); }
  function savePreset() {
    const name = presetName.trim();
    if (!name) return setMessage("Enter a preset name first.");
    const item = { id: Date.now().toString(), name, values, form, updatedAt: new Date().toISOString() };
    setPresets(old=>[item,...old.filter(p=>p.name.toLowerCase()!==name.toLowerCase())]);
    setMessage("Preset saved on this device.");
  }
  function loadPreset(p) { setValues(p.values); setForm(p.form || form); setMessage(`Loaded ${p.name}.`); }
  function deletePreset(id) { setPresets(old=>old.filter(p=>p.id!==id)); setMessage("Preset deleted."); }
  function exportPresets() {
    const blob = new Blob([JSON.stringify(presets,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href=url; a.download="zensensi-presets.json"; a.click(); URL.revokeObjectURL(url);
  }
  function importPresets(e) {
    const file=e.target.files?.[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!Array.isArray(data))throw Error();setPresets(old=>[...data.filter(x=>x?.name&&x?.values),...old]);setMessage("Presets imported.");}catch{setMessage("That file is not a valid ZENSENSI preset export.");}};
    reader.readAsText(file); e.target.value="";
  }
  async function copyValues() {
    const text = `ZENSENSI.BOT | ${form.device}\n${Object.entries(values).map(([k,v])=>`${k}: ${v}`).join("\n")}`;
    try { await navigator.clipboard.writeText(text); setMessage("Sensitivity values copied."); }
    catch { setMessage("Clipboard unavailable. Select and copy values manually."); }
  }
  function adjust(k,v) { setValues(old=>({...old,[k]:Number(v)})); }

  return <div className="app">
    <header className="top"><div className="brand"><span className="mark">Z</span><span>ZENSENSI<span className="red">.BOT</span><small>ULTIMATE EDITION</small></span></div><span className="version">V2.0</span></header>
    <main>
      {page==="Home" && <><section className="hero"><div className="eyebrow">PERSONAL GAMING CALIBRATOR</div><h1>CALIBRATE<br/><em>YOUR CONTROL.</em></h1><p>Device-aware sensitivity recommendations, saved profiles and transparent diagnostics.</p><button className="primary" onClick={()=>setPage("Calibrate")}>START CALIBRATION ↗</button></section>
        <div className="quick"><button onClick={()=>setPage("Diagnostics")}><b>▣</b><span>DEVICE SCAN</span></button><button onClick={()=>setPage("Presets")}><b>▤</b><span>MY PRESETS</span></button><button onClick={()=>setPage("Optimize")}><b>ϟ</b><span>OPTIMIZER</span></button></div>
        <section className="panel"><div className="panelhead"><span>ACTIVE PROFILE</span><b>LOCAL</b></div><h2>{form.device || "Your device"}</h2><p>{form.style} · {form.fingers}-finger HUD · Gyro {form.gyro}</p><div className="valuegrid">{Object.entries(values).slice(0,4).map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><button className="outline" onClick={()=>setPage("Calibrate")}>EDIT CALIBRATION</button></section>
      </>}
      {page==="Calibrate" && <section className="page"><div className="eyebrow">01 / CALIBRATION ENGINE</div><h1>BUILD YOUR<br/><em>PROFILE.</em></h1><label>DEVICE MODEL<input value={form.device} onChange={e=>update("device",e.target.value)} placeholder="e.g. Vivo Y29"/></label><div className="fields">
        <label>PLAY STYLE<select value={form.style} onChange={e=>update("style",e.target.value)}><option>Aggressive</option><option>Balanced</option><option>Precision</option></select></label>
        <label>HUD FINGERS<select value={form.fingers} onChange={e=>update("fingers",e.target.value)}><option value="2">2 Finger</option><option value="3">3 Finger</option><option value="4">4 Finger</option></select></label>
        <label>GYROSCOPE<select value={form.gyro} onChange={e=>update("gyro",e.target.value)}><option>No</option><option>Yes</option></select></label>
        <label>REFRESH RATE<select value={form.refresh} onChange={e=>update("refresh",e.target.value)}><option>60 Hz</option><option>90 Hz</option><option>120 Hz</option></select></label>
        <label>DENSITY PROFILE<select value={form.density} onChange={e=>update("density",e.target.value)}><option>Default</option><option>Low</option><option>High</option></select></label>
      </div><div className="rowbetween"><h3>RECOMMENDED VALUES</h3><span className="tag">BASELINE</span></div>
        {Object.entries(values).map(([k,v])=><div className="sensi" key={k}><div><span>{k}</span><b>{v}</b></div><input type="range" min="0" max="200" value={v} onChange={e=>adjust(k,e.target.value)}/></div>)}
        <button className="primary wide" onClick={generate}>GENERATE RECOMMENDATION</button><button className="outline wide" onClick={copyValues}>COPY IN-GAME VALUES</button>
        <p className="note">The generator uses an explainable starter heuristic, not a trained AI model. Adjust one setting at a time and test in Training Ground.</p>
      </section>}
      {page==="Presets" && <section className="page"><div className="eyebrow">02 / LOCAL PROFILE LIBRARY</div><h1>YOUR SAVED<br/><em>PRESETS.</em></h1><label>PRESET NAME<input value={presetName} onChange={e=>setPresetName(e.target.value)}/></label><button className="primary wide" onClick={savePreset}>＋ SAVE CURRENT PROFILE</button><div className="importexport"><button className="outline" onClick={exportPresets}>EXPORT JSON</button><label className="filebtn">IMPORT JSON<input type="file" accept="application/json,.json" onChange={importPresets}/></label></div>
        {presets.length===0?<div className="empty">No saved presets yet. Generate a profile and save it here.</div>:presets.map(p=><article className="preset" key={p.id}><div><b>{p.name}</b><small>{p.form?.style||"Custom"} · {p.form?.fingers||"?"}-finger · {new Date(p.updatedAt).toLocaleDateString()}</small><p>{Object.entries(p.values||{}).slice(0,3).map(([k,v])=>`${k} ${v}`).join(" · ")}</p></div><div className="preset-actions"><button onClick={()=>loadPreset(p)}>LOAD</button><button onClick={()=>deletePreset(p.id)}>DELETE</button></div></article>)}
      </section>}
      {page==="Diagnostics" && <section className="page"><div className="eyebrow">03 / DEVICE DIAGNOSTICS</div><h1>DEVICE<br/><em>INTELLIGENCE.</em></h1><button className="primary wide" onClick={scanDevice}>↻ REFRESH DEVICE SCAN</button>{deviceInfo?<div className="diaglist">{[["Manufacturer",deviceInfo.manufacturer],["Model",deviceInfo.model],["Platform",deviceInfo.platform],["Operating system",deviceInfo.operatingSystem],["OS version",deviceInfo.osVersion],["Android SDK",deviceInfo.androidSDKVersion],["App runtime",deviceInfo.webViewVersion],["Virtual device",String(deviceInfo.isVirtual)]].filter(x=>x[1]!==undefined&&x[1]!==null&&x[1]!=="").map(([k,v])=><div key={k}><span>{k}</span><b>{String(v)}</b></div>)}</div>:<div className="empty">Device diagnostics will appear when running as a native Capacitor app. {diagError}</div>}
        <div className="note">Privacy: device information is displayed locally. This starter does not collect or transmit it to a server. Some hardware details are restricted by Android/iOS permissions and APIs.</div>
      </section>}
      {page==="Optimize" && <section className="page"><div className="eyebrow">04 / SAFE PERFORMANCE</div><h1>PLAY<br/><em>SMOOTHER.</em></h1><div className="recommend"><b>BACKGROUND APPS</b><p>Close apps you are not using through Android's normal app switcher. Avoid force-stopping system services.</p></div><div className="recommend"><b>STORAGE HEALTH</b><p>Keep free storage available and remove downloads or apps you no longer need.</p></div><div className="recommend"><b>THERMAL CONTROL</b><p>If your phone becomes hot, pause gameplay and let it cool. Heat can reduce performance.</p></div><div className="recommend"><b>GRAPHICS & FPS</b><p>Choose the highest stable frame-rate option your device supports, then lower graphics quality if frame pacing becomes inconsistent.</p></div><div className="recommend"><b>DISPLAY & BATTERY</b><p>Use a supported refresh-rate mode and avoid battery-saver modes while gaming if they limit performance.</p></div><p className="note">These are safe recommendations. The app does not kill background processes, modify system settings, or promise FPS gains.</p></section>}
      {page==="Aim Coach" && <section className="page"><div className="eyebrow">05 / AIM PRACTICE</div><h1>STICKY AIM<br/><em>CALIBRATION.</em></h1><div className="crosshair">✛</div><div className="recommend"><b>CROSSHAIR CONTROL</b><p>Practice keeping your crosshair at a consistent target height before engaging.</p></div><div className="recommend"><b>2X SCOPE PROFILE</b><p>Try the saved 2X value, then make small changes after a short Training Ground session.</p></div><div className="recommend"><b>FEEDBACK</b><select value={feedback} onChange={e=>setFeedback(e.target.value)}><option value="steady">Aim feels steady</option><option value="too-fast">Sensitivity feels too fast</option><option value="too-slow">Sensitivity feels too slow</option><option value="inconsistent">Aim feels inconsistent</option></select></div><button className="primary wide" onClick={()=>{const delta=feedback==="too-fast"?-3:feedback==="too-slow"?3:0;if(delta){setValues(old=>({...old,General:Math.max(0,Math.min(200,old.General+delta)),"Red Dot":Math.max(0,Math.min(200,old["Red Dot"]+delta))}));setMessage("Small adjustment applied to General and Red Dot. Test again.");}else setMessage("Keep the current values and repeat the same practice test.");}}>APPLY SMALL FEEDBACK ADJUSTMENT</button><p className="note">Practice assistant only. No auto-aim, head-lock, game injection or modification of Free Fire.</p></section>}
    </main>
    {message && <button className="toast" onClick={()=>setMessage("")}>{message}　×</button>}
    <nav className="navbottom">{[["Home","⌂"],["Calibrate","⌖"],["Presets","▤"],["Diagnostics","▣"],["Optimize","ϟ"],["Aim Coach","◎"]].map(([p,i])=><button className={page===p?"active":""} key={p} onClick={()=>setPage(p)}><b>{i}</b><small>{p}</small></button>)}</nav>
    <footer>CALIBRATE SMART. PLAY FAIR. <small>Independent project · Not affiliated with Garena</small></footer>
  </div>;
}
createRoot(document.getElementById("root")).render(<App/>);