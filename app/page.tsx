"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Terminal from "../components/terminal";
import dynamic from "next/dynamic";
import type { DeskAction, DeskMode } from "../components/desk3d";
const Desk3D = dynamic(() => import("../components/desk3d"), { ssr: false,
  loading: () => <div className="desk3d-loading">🖥️ warming up the CRT…</div> });
import Arcade, { type ArcadeGameId } from "../components/games";
import { sfx } from "../lib/sound";
import {
  profile, projects, skills, achievements, researchAreas, researchTimeline,
  books, musicInterests, playlistCards, journey, type Project,
} from "../lib/data";

type AppId = "about"|"projects"|"research"|"terminal"|"library"|"music"|"games"|"contact"|"achievements"|"skills"|"nn";
const APPS: {id:AppId;name:string;icon:string}[] = [
  {id:"about",name:"About Me.app",icon:"👋"},
  {id:"projects",name:"Projects.app",icon:"🚀"},
  {id:"research",name:"Research Lab.app",icon:"🔬"},
  {id:"terminal",name:"Terminal.app",icon:"💻"},
  {id:"skills",name:"Arsenal.app",icon:"🛠️"},
  {id:"achievements",name:"Trophies.app",icon:"🏆"},
  {id:"library",name:"Library.app",icon:"📚"},
  {id:"music",name:"Music.app",icon:"🎵"},
  {id:"games",name:"Games.app",icon:"🕹️"},
  {id:"nn",name:"NeuralNet.app",icon:"🧠"},
  {id:"contact",name:"Contact.app",icon:"✉️"},
];
interface WinState { id:AppId; x:number; y:number; z:number; min:boolean; max:boolean }
const BOOK_COLORS=["#7a3b2e","#2f5d50","#44557a","#8a6d2f","#5c3a5e","#33555e","#7a5230","#4a5d23"];

export default function Home(){
  const [boot,setBoot]=useState(true);
  const [wins,setWins]=useState<WinState[]>([]);
  const [toast,setToast]=useState("");
  const [clock,setClock]=useState("");
  const [opened,setOpened]=useState<Set<AppId>>(new Set());
  const zRef=useRef(10);
  const winsRef=useRef<WinState[]>([]);
  const deskModeRef=useRef<DeskMode>("room");
  const spotRef=useRef(false);
  const osRef=useRef<HTMLDivElement>(null);
  const konami=useRef<string[]>([]);
  const [tilt,setTilt]=useState({x:0,y:0});
  const [deskMode,setDeskMode]=useState<DeskMode>("room");
  const [hoverLabel,setHoverLabel]=useState<string|null>(null);
  const [menu,setMenu]=useState<string|null>(null);
  const [selIcon,setSelIcon]=useState<AppId|null>(null);
  const [arcadeGame,setArcadeGame]=useState<ArcadeGameId|null>(null);
  const [spot,setSpot]=useState(false);
  const [spotQ,setSpotQ]=useState("");
  const [showDock,setShowDock]=useState(true);
  const [showWidgets,setShowWidgets]=useState(true);
  const [wall,setWall]=useState(0);
  const [ctxMenu,setCtxMenu]=useState<{x:number;y:number}|null>(null);
  const [selRect,setSelRect]=useState<{x1:number;y1:number;x2:number;y2:number}|null>(null);
  const [dateStr,setDateStr]=useState("");
  const heroMove=(e:React.MouseEvent)=>{ const r=(e.currentTarget as HTMLElement).getBoundingClientRect();
    setTilt({x:((e.clientX-r.left)/r.width-.5)*2,y:((e.clientY-r.top)/r.height-.5)*2}); };

  useEffect(()=>{ const t=setTimeout(()=>setBoot(false),2100); return ()=>clearTimeout(t); },[]);
  useEffect(()=>{
    let chimed=false;
    const down=(e:PointerEvent)=>{
      sfx.unlock();
      if(!chimed){ chimed=true; sfx.chime(); }
      const t=e.target as HTMLElement;
      if(t.closest("button,a,.dicon,.macos-icon")) sfx.click();
    };
    const over=(e:MouseEvent)=>{
      const t=e.target as HTMLElement;
      if(t.closest("button,a,.dicon,.macos-icon,.card")) sfx.hover();
    };
    window.addEventListener("pointerdown",down);
    window.addEventListener("mouseover",over);
    return ()=>{window.removeEventListener("pointerdown",down);window.removeEventListener("mouseover",over);};
  },[]);
  useEffect(()=>{
    const f=()=>{const d=new Date();setClock(d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}));setDateStr(d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}));};
    f(); const i=setInterval(f,20000); return ()=>clearInterval(i);
  },[]);
  useEffect(()=>{ winsRef.current=wins; },[wins]);
  useEffect(()=>{ deskModeRef.current=deskMode; },[deskMode]);
  useEffect(()=>{ spotRef.current=spot; },[spot]);
  useEffect(()=>{ document.body.style.overflow = deskMode==="os" ? "hidden" : ""; return ()=>{ document.body.style.overflow=""; }; },[deskMode]);
  const say=useCallback((m:string)=>{ setToast(m); setTimeout(()=>setToast(""),4200); },[]);

  const openApp=useCallback((id:AppId,scroll=false)=>{ sfx.open();
    setOpened(prev=>{ const n=new Set(prev); n.add(id);
      if(n.size===APPS.length) setTimeout(()=>say("🏅 Explorer achievement unlocked — you opened every app in Vaibhav's universe!"),300);
      return n; });
    setWins(prev=>{
      const ex=prev.find(w=>w.id===id);
      if(ex) return prev.map(w=>w.id===id?{...w,min:false,z:++zRef.current}:w);
      const n=prev.length;
      return [...prev,{id,x:24+(n%5)*36,y:20+(n%5)*30,z:++zRef.current,min:false,max:false}];
    });
    if(scroll) setTimeout(()=>osRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),60);
  },[say]);

  useEffect(()=>{
    const seq=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    const h=(e:KeyboardEvent)=>{
      const tag=(e.target as HTMLElement)?.tagName;
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){ e.preventDefault(); if(deskModeRef.current==="os"){ setSpot(v=>!v); setSpotQ(""); sfx.menu(); } else openApp("terminal",true); return; }
      if(e.key==="Escape"){
        if(spotRef.current){ setSpot(false); return; }
        if(winsRef.current.length){ setWins(prev=>{ const top=[...prev].sort((a,b)=>b.z-a.z)[0]; return prev.filter(w=>w.id!==top.id); }); return; }
        if(deskModeRef.current==="os"||deskModeRef.current==="zooming-in"){ setDeskMode("zooming-out"); return; }
        return;
      }
      if(tag==="INPUT"||tag==="TEXTAREA") return;
      konami.current=[...konami.current,e.key].slice(-10);
      if(seq.every((k,i)=>konami.current[i]===k)){ say("🎮 Konami code accepted. +30 curiosity. Opening the arcade…"); openApp("games",true); konami.current=[]; }
    };
    window.addEventListener("keydown",h); return ()=>window.removeEventListener("keydown",h);
  },[openApp,say]);

  const closeWin=(id:AppId)=>{sfx.close();setWins(p=>p.filter(w=>w.id!==id));};
  const focusWin=(id:AppId)=>setWins(p=>p.map(w=>w.id===id?{...w,z:++zRef.current}:w));
  const patchWin=(id:AppId,patch:Partial<WinState>)=>setWins(p=>p.map(w=>w.id===id?{...w,...patch}:w));

  const dragStart=(e:React.PointerEvent,id:AppId)=>{
    if((e.target as HTMLElement).closest(".wbtn")) return;
    const w=wins.find(x=>x.id===id); if(!w||w.max) return;
    focusWin(id);
    const sx=e.clientX-w.x, sy=e.clientY-w.y;
    let raf=0; let pending:{x:number;y:number}|null=null;
    const move=(ev:PointerEvent)=>{ pending={x:Math.max(-40,ev.clientX-sx),y:Math.max(0,ev.clientY-sy)};
      if(!raf) raf=requestAnimationFrame(()=>{ raf=0; if(pending) patchWin(id,pending); }); };
    const up=()=>{ if(raf) cancelAnimationFrame(raf); window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); };
    window.addEventListener("pointermove",move); window.addEventListener("pointerup",up);
  };

  const renderWins=()=>wins.map(w=>(
              <div key={w.id} className={"win"+(w.max?" max":"")}
                style={{left:w.x,top:w.y,zIndex:w.z,width:w.id==="games"||w.id==="projects"?720:600,height:w.max?undefined:520,display:w.min?"none":"flex"}}
                onPointerDown={()=>focusWin(w.id)}>
                <div className="titlebar" onPointerDown={e=>dragStart(e,w.id)} onDoubleClick={()=>patchWin(w.id,{max:!w.max})}>
                  <button className="wbtn close" aria-label="Close" onClick={()=>closeWin(w.id)}><span>✕</span></button>
                  <button className="wbtn min" aria-label="Minimise" onClick={()=>{sfx.pop();patchWin(w.id,{min:true});}}><span>–</span></button>
                  <button className="wbtn maxb" aria-label="Maximise" onClick={()=>{sfx.pop();patchWin(w.id,{max:!w.max});}}><span>▢</span></button>
                  <span className="t">{APPS.find(a=>a.id===w.id)?.icon} {APPS.find(a=>a.id===w.id)?.name}</span>
                </div>
                <div className="winbody"><AppBody id={w.id} openApp={openApp} say={say} arcadeGame={arcadeGame}/></div>
              </div>
            ));

  return (
    <main>
      {boot&&(
        <div className="boot" role="status" aria-label="Booting">
          <div className="face">🖥️</div>
          <div>🚀 VAIBHAV OS — booting curiosity… ✨</div>
          <div className="bootbar"><i/></div>
          <button className="btn" onClick={()=>setBoot(false)}>Skip boot ⏩</button>
        </div>
      )}
      {toast&&<div className="toast">{toast}</div>}

      {/* FULL-SCREEN MODERN OS INSIDE THE MAC BEZEL (after zoom-in) */}
      {deskMode==="os"&&(
        <div className="macos" role="dialog" aria-label="Vaibhav OS desktop">
          <div className="macos-bezel">
            <div className={"macos-screen wall"+wall} onClick={()=>{setMenu(null);setCtxMenu(null);}}>
              <div className="aurora" aria-hidden><i/><i/><i/></div>
              <button className="goback-edge" aria-label="Go back to the desk"
                onClick={e=>{e.stopPropagation();sfx.whoosh();setDeskMode("zooming-out");}}>
                <span>← Go Back</span>
              </button>
              <div className="macos-menubar glass" onClick={e=>e.stopPropagation()}>
                <b>🍎</b><b className="mb-app">Vaibhav OS</b>
                {["File","Edit","View","Special","Help"].map(m=>(
                  <span key={m} className="macos-menuwrap">
                    <button className={"macos-menu"+(menu===m?" on":"")} onClick={()=>{sfx.menu();setMenu(menu===m?null:m);}}>{m}</button>
                    {menu===m&&(
                      <span className="macos-dropdown glass">
                        {m==="File"&&<>
                          <button onClick={()=>{setMenu(null);openApp("about");}}>🪟 New Window</button>
                          <button onClick={()=>{setMenu(null);openApp("terminal");}}>💻 Open Terminal</button>
                          <a href={profile.links.resume} target="_blank" rel="noreferrer">📄 Download Resume</a>
                          <button onClick={()=>{setMenu(null);const top=[...wins].sort((a,b)=>b.z-a.z)[0];if(top)closeWin(top.id);}}>✕ Close Window</button>
                          <button onClick={()=>{setMenu(null);sfx.whoosh();setDeskMode("zooming-out");}}>← Back to the desk</button>
                        </>}
                        {m==="Edit"&&<>
                          <button onClick={()=>{setMenu(null);navigator.clipboard?.writeText(profile.links.github);say("📋 GitHub link copied.");}}>📋 Copy GitHub link</button>
                          <button onClick={()=>{setMenu(null);navigator.clipboard?.writeText(profile.links.linkedin);say("📋 LinkedIn link copied.");}}>📋 Copy LinkedIn link</button>
                          <button onClick={()=>{setMenu(null);openApp("about");}}>👋 About Vaibhav</button>
                        </>}
                        {m==="View"&&<>
                          <button onClick={()=>{setMenu(null);setShowDock(v=>!v);}}>{showDock?"🙈 Hide Dock":"✨ Show Dock"}</button>
                          <button onClick={()=>{setMenu(null);setShowWidgets(v=>!v);}}>{showWidgets?"🙈 Hide Widgets":"🧩 Show Widgets"}</button>
                          <button onClick={()=>{setMenu(null);setWall(w=>(w+1)%3);sfx.pop();}}>🎨 Change Wallpaper</button>
                          <button onClick={()=>{setMenu(null);openApp("projects");}}>🚀 Projects</button>
                          <button onClick={()=>{setMenu(null);openApp("research");}}>🔬 Research Lab</button>
                        </>}
                        {m==="Special"&&<>
                          <button onClick={()=>{setMenu(null);sfx.trash();say("🗑️ Trash emptied. Curiosity is never trash.");}}>🗑️ Empty Trash</button>
                          <button onClick={()=>{setMenu(null);setDeskMode("zooming-out");setBoot(true);window.setTimeout(()=>setBoot(false),2100);}}>🔄 Restart…</button>
                          <button onClick={()=>{setMenu(null);openApp("games");}}>🕹️ Open Arcade</button>
                          <button onClick={()=>{setMenu(null);openApp("nn");}}>🧠 NeuralNet.app</button>
                          <button onClick={()=>{setMenu(null);say("🕵️ Secret: try `sudo make-me-a-sandwich` in the terminal.");}}>🥪 Easter egg hint</button>
                        </>}
                        {m==="Help"&&<>
                          <button onClick={()=>{setMenu(null);say("🖥️ Vaibhav OS 2.0 — B.Tech CSE @ MPEC · 600+ LeetCode · building intelligent systems.");}}>🍎 About This Mac</button>
                          <button onClick={()=>{setMenu(null);say("🖱️ Click icons or the dock. ⌘K Spotlight. Drag on desktop to select. Esc closes windows, then zooms out.");}}>❓ How to use</button>
                          <button onClick={()=>{setMenu(null);openApp("contact");}}>✉️ Contact Vaibhav</button>
                        </>}
                      </span>
                    )}
                  </span>
                ))}
                <span className="sp"/>
                <button className="mb-icon" aria-label="Spotlight search" title="Spotlight (⌘K)"
                  onClick={()=>{sfx.menu();setSpot(true);setSpotQ("");}}>🔍</button>
                <span className="mb-status" aria-hidden>📶 🔋</span>
                <span className="mb-explored">✨ {opened.size}/{APPS.length}</span>
                <span className="mb-clock">{dateStr} · {clock}</span>
              </div>

              <div className="macos-desktop"
                onPointerDown={e=>{
                  if(e.button!==0) return;
                  const t=e.target as HTMLElement;
                  if(t.closest(".win,.macos-icon,.macos-trash,.widget,.dock,.spotlight")) return;
                  const r=(e.currentTarget as HTMLElement).getBoundingClientRect();
                  const x1=e.clientX-r.left, y1=e.clientY-r.top;
                  const move=(ev:PointerEvent)=>setSelRect({x1,y1,x2:ev.clientX-r.left,y2:ev.clientY-r.top});
                  const up=()=>{ window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up);
                    setSelRect(prev=>{
                      if(prev && Math.abs(prev.x2-prev.x1)>24){
                        const icons=document.querySelectorAll(".macos-desktop .macos-icon");
                        let n=0; const dr=r;
                        icons.forEach(ic=>{ const b=ic.getBoundingClientRect();
                          const cx=b.left+b.width/2-dr.left, cy=b.top+b.height/2-dr.top;
                          if(cx>Math.min(prev.x1,prev.x2)&&cx<Math.max(prev.x1,prev.x2)&&cy>Math.min(prev.y1,prev.y2)&&cy<Math.max(prev.y1,prev.y2)) n++; });
                        if(n) say(`🖱️ Selected ${n} app${n>1?"s":""} — click one to open it.`);
                      }
                      return null; }); };
                  window.addEventListener("pointermove",move); window.addEventListener("pointerup",up);
                }}
                onContextMenu={e=>{
                  const t=e.target as HTMLElement;
                  if(t.closest(".win")) return;
                  e.preventDefault(); sfx.menu();
                  const r=(e.currentTarget as HTMLElement).getBoundingClientRect();
                  setCtxMenu({x:e.clientX-r.left,y:e.clientY-r.top});
                }}>
                <div className="macos-icons">
                  {APPS.map(a=>(
                    <button key={a.id} className={"macos-icon"+(selIcon===a.id?" sel":"")}
                      onClick={e=>{e.stopPropagation();setSelIcon(a.id);openApp(a.id);}}>
                      <span className="ic tile">{a.icon}</span><span className="lb">{a.name.replace(".app","")}</span>
                    </button>
                  ))}
                  <a className="macos-icon" href={profile.links.resume} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>
                    <span className="ic tile">📄</span><span className="lb">Resume</span>
                  </a>
                </div>

                {showWidgets&&(
                  <div className="widgets" aria-label="Widgets">
                    <div className="widget glass w-clock"><div className="w-big">{clock}</div><div>{dateStr} 📅</div></div>
                    <button className="widget glass" onClick={e=>{e.stopPropagation();openApp("achievements");}}>
                      <div className="w-big">🧩 600+</div><div>LeetCode solved · 200+ GFG · 100+ NeetCode</div>
                    </button>
                    <button className="widget glass" onClick={e=>{e.stopPropagation();openApp("music");}}>
                      <div className="w-big">🎵 Now vibing</div><div>Radiohead · old Bollywood · R&amp;B · indie</div>
                    </button>
                    <div className="widget glass"><div className="w-big">🌤️ India</div><div>Good day to build something ambitious ✨</div></div>
                  </div>
                )}

                {wins.length===0&&(
                  <div className="macos-welcome">
                    <div style={{fontSize:52}}>👋🖥️✨</div>
                    <p className="mono">Welcome to Vaibhav OS 2.0.<br/>Click an icon, use the dock, or press ⌘K.<br/>← Go Back (left edge) zooms out to the desk.</p>
                  </div>
                )}
                {renderWins()}
                {selRect&&<div className="selrect" style={{
                  left:Math.min(selRect.x1,selRect.x2),top:Math.min(selRect.y1,selRect.y2),
                  width:Math.abs(selRect.x2-selRect.x1),height:Math.abs(selRect.y2-selRect.y1)}}/>}
                {ctxMenu&&(
                  <div className="ctxmenu glass" style={{left:ctxMenu.x,top:ctxMenu.y}} onClick={e=>e.stopPropagation()}>
                    <button onClick={()=>{setCtxMenu(null);setWall(w=>(w+1)%3);sfx.pop();}}>🎨 Change Wallpaper</button>
                    <button onClick={()=>{setCtxMenu(null);setShowWidgets(v=>!v);}}>🧩 Toggle Widgets</button>
                    <button onClick={()=>{setCtxMenu(null);openApp("terminal");}}>💻 Open Terminal</button>
                    <button onClick={()=>{setCtxMenu(null);say("🖥️ Vaibhav OS 2.0 — curiosity inside.");}}>🍎 About This Mac</button>
                  </div>
                )}
                <button className="macos-trash" aria-label="Trash"
                  onClick={e=>{e.stopPropagation();sfx.trash();say("🗑️ Trash is empty. Curiosity is never trash.");}}>
                  <span className="ic">🗑️</span><span className="lb">Trash</span>
                </button>

                {spot&&(
                  <div className="spotlight-wrap" onClick={e=>{e.stopPropagation();setSpot(false);}}>
                    <div className="spotlight glass" onClick={e=>e.stopPropagation()}>
                      <div className="spot-input">🔍<input autoFocus value={spotQ} placeholder="Spotlight Search — apps…"
                        aria-label="Spotlight search"
                        onChange={e=>setSpotQ(e.target.value)}
                        onKeyDown={e=>{
                          const hits=APPS.filter(a=>a.name.toLowerCase().includes(spotQ.toLowerCase()));
                          if(e.key==="Enter"&&hits[0]){ setSpot(false); openApp(hits[0].id); }
                          if(e.key==="Escape") setSpot(false);
                        }}/></div>
                      <div className="spot-results">
                        {APPS.filter(a=>a.name.toLowerCase().includes(spotQ.toLowerCase())).map(a=>(
                          <button key={a.id} onClick={()=>{setSpot(false);openApp(a.id);}}>
                            <span className="ic tile sm">{a.icon}</span>{a.name}<span className="sp"/><span>↵</span>
                          </button>
                        ))}
                        {APPS.filter(a=>a.name.toLowerCase().includes(spotQ.toLowerCase())).length===0&&
                          <div className="spot-none">🙈 No apps match “{spotQ}”</div>}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {showDock&&(
                <div className="dock glass" role="toolbar" aria-label="Dock" onClick={e=>e.stopPropagation()}>
                  {APPS.map(a=>{
                    const running=wins.some(w=>w.id===a.id);
                    return (
                      <button key={a.id} className="dock-item" title={a.name} aria-label={a.name}
                        onClick={()=>{ const w=wins.find(x=>x.id===a.id);
                          if(w&&!w.min&&w.z===Math.max(...wins.map(x=>x.z))) patchWin(a.id,{min:true});
                          else openApp(a.id); }}>
                        <span className="ic tile">{a.icon}</span>
                        <span className="dock-label">{a.name.replace(".app","")}</span>
                        {running&&<span className="dock-dot"/>}
                      </button>
                    );
                  })}
                  <span className="dock-sep"/>
                  <a className="dock-item" href={profile.links.resume} target="_blank" rel="noreferrer" title="Resume" aria-label="Resume">
                    <span className="ic tile">📄</span><span className="dock-label">Resume</span>
                  </a>
                  <button className="dock-item" title="Trash" aria-label="Trash"
                    onClick={()=>{sfx.trash();say("🗑️ Trash is empty. Curiosity is never trash.");}}>
                    <span className="ic tile">🗑️</span><span className="dock-label">Trash</span>
                  </button>
                </div>
              )}
            </div>
            <div className="macos-chin"><span>🖥️ Macintosh · Vaibhav Edition ✨</span><span className="floppyslot"/><span className="macos-led"/></div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN 3D ROOM HERO */}
      <section className="roomhero" onMouseMove={heroMove} aria-label="Vaibhav's interactive 3D desk">
        <Desk3D mode={deskMode} onModeChange={setDeskMode} hoverLabel={hoverLabel} onHoverLabel={setHoverLabel} onOpen={(a:DeskAction)=>{
            if(a==="coffee"){ say("☕ Coffee level: optimal. Debugging may proceed."); return; }
            if(a==="secret"){ say("🕵️ You found the hidden floppy! Secret: try `sudo make-me-a-sandwich` in the terminal."); return; }
            if(a.startsWith("game-")){
              const map:Record<string,ArcadeGameId>={"game-snake":"snake","game-tetris":"tetris","game-space":"invaders","game-tank":"tank","game-maze":"maze"};
              setArcadeGame(map[a]); sfx.blip(); openApp("games",true); return;
            }
            openApp(a as AppId,true);
          }} fallback={(
        <div className="desk">
          <div className="lampglow"/>
          <div className="wallnote">note to self: curiosity &gt; comfort. ship it. — V</div>
          <div className="deskgrid">
            <div className="sidecol">
              <button className="obj" onClick={()=>openApp("research",true)}><span className="ic">📓</span><span className="lb">research journal</span></button>
              <button className="obj" onClick={()=>openApp("library",true)}><span className="ic">📚</span><span className="lb">library</span></button>
              <button className="obj" onClick={()=>openApp("projects",true)}><span className="ic">💾</span><span className="lb">projects floppy</span></button>
              <button className="obj" onClick={()=>say("☕ Coffee level: optimal. Debugging may proceed.")}><span className="ic">☕</span><span className="lb">coffee</span></button>
            </div>
            <div className="macwrap">
              <div className="mac">
                <button className="crt" onClick={()=>setDeskMode("os")} aria-label="Open the retro desktop">
                  <div className="crtscreen">
                    <div className="bar"><span>🍎 Vaibhav OS</span><span>{clock}</span></div>
                    <div style={{marginTop:10}}>$ whoami</div>
                    <div>vaibhav_yadav — builder of intelligent systems</div>
                    <div style={{marginTop:8}}>$ ls ~/universe</div>
                    <div>projects/ research/ terminal/ library/ arcade/</div>
                    <div style={{marginTop:8}}>$ ./explore --everything</div>
                    <div>▸ click screen to enter the desktop_</div>
                  </div>
                </button>
                <div className="macbase"><span>Macintosh · Vaibhav Edition</span><span className="floppyslot"/><span>◉</span></div>
              </div>
              <div className="keyboard" aria-hidden><div className="keys">{Array.from({length:42}).map((_,i)=><i key={i} className={i===35?"wide":""}/>)}</div></div>
              <div className="stickers">
                <span className="sticker" style={{background:"#3776ab"}}>Python</span>
                <span className="sticker" style={{background:"#2b2b28"}}>Linux</span>
                <span className="sticker" style={{background:"#6e5494"}}>GitHub</span>
                <span className="sticker" style={{background:"#c96f2e"}}>AI/ML</span>
                <span className="sticker" style={{background:"#2f5d50"}}>Raspberry Pi 🍓</span>
              </div>
            </div>
            <div className="sidecol">
              <button className="obj" onClick={()=>openApp("music",true)}><span className="ic">🎧</span><span className="lb">music corner</span></button>
              <button className="obj" onClick={()=>openApp("research",true)}><span className="ic">🦾</span><span className="lb">robotics</span></button>
              <button className="obj" onClick={()=>openApp("nn",true)}><span className="ic">🧠</span><span className="lb">neural net</span></button>
              <button className="obj" onClick={()=>openApp("contact",true)}><span className="ic">✉️</span><span className="lb">contact</span></button>
              <button className="obj" onClick={()=>say("🕵️ You found the hidden floppy! Secret: try `sudo make-me-a-sandwich` in the terminal.")}><span className="ic">🗄️</span><span className="lb">???</span></button>
            </div>
          </div>
          <div className="deskfront"/>
        </div>
          )} />
        <header className={"room-overlay"+(deskMode!=="room"?" room-overlay-hide":"")}>
          <div className="eyebrow" style={{transform:`translate3d(${tilt.x*-6}px,${tilt.y*-4}px,0)`}}>Vaibhav Yadav · India · Est. curiosity</div>
          <h1 style={{transform:`perspective(900px) rotateY(${tilt.x*2.2}deg) rotateX(${tilt.y*-2.2}deg) translate3d(${tilt.x*8}px,${tilt.y*5}px,0)`}}>Building things at the intersection of intelligence and engineering.</h1>
          <p className="sub" style={{transform:`translate3d(${tilt.x*4}px,${tilt.y*3}px,0)`}}>Computer Science student. Software developer. AI/ML enthusiast. Researching tomorrow&apos;s computing.</p>
          <p className="meta">B.Tech CSE · Sem 3 · MPEC, MPGI · Open to research collaborations, internships &amp; interesting projects</p>
          <div className="btnrow">
            <button className="btn primary" onClick={()=>openApp("about",true)}>Explore My World 🌍</button>
            <button className="btn accent" onClick={()=>openApp("projects",true)}>View Projects 💾</button>
            <a className="btn" href={profile.links.resume} target="_blank" rel="noreferrer">Download Resume 📄</a>
          </div>
        </header>
        {deskMode==="room"&&<div className="room-scrollcue" aria-hidden>scroll ↓</div>}
      </section>

      <div id="site-content">
      {/* OS DESKTOP */}
      <section className="block wrap" ref={osRef} style={{paddingTop:10}}>
        <h2>🖥️ The Desktop ✨</h2>
        <p className="lede">A working retro operating system. Drag windows by their title bars, minimise, maximise, stack them — every app below is real and functional.</p>
        <div className="os">
          <div className="menubar"><b>🍎 Vaibhav OS</b><span>File</span><span>Edit</span><span>View</span><span>Curiosity</span><span className="sp"/><span>{opened.size}/{APPS.length} apps explored</span><span>{clock}</span></div>
          <div className="desktop">
            <div className="icons">
              {APPS.map(a=>(
                <button key={a.id} className="dicon" onClick={()=>openApp(a.id)}>
                  <span className="ic">{a.icon}</span><span className="lb">{a.name}</span>
                </button>
              ))}
            </div>
            {wins.length===0&&(
              <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",color:"#fdf8ea",textAlign:"center",padding:20}}>
                <div><div style={{fontSize:52}}>🖱️</div><p className="mono">Double-click energy, single-click reality.<br/>Pick an app icon to open a window.</p></div>
              </div>
            )}
            {renderWins()}
          </div>
          <div className="taskbar">
            <span className="mono" style={{fontSize:12}}>▸ taskbar</span>
            {wins.map(w=>(
              <button key={w.id} className={"taskbtn"+(w.min?"":" on")} onClick={()=>patchWin(w.id,{min:!w.min,z:++zRef.current})}>
                {APPS.find(a=>a.id===w.id)?.icon} {APPS.find(a=>a.id===w.id)?.name.replace(".app","")}
              </button>
            ))}
            {wins.length===0&&<span className="mono" style={{fontSize:12,opacity:.6}}>no windows open</span>}
          </div>
        </div>
      </section>

      {/* PROJECTS STRIP */}
      <section className="block wrap">
        <h2>🚀 Engineering Work 💾</h2>
        <p className="lede">Real projects, honest status. Click any card to open the full case study inside Projects.app.</p>
        <div className="cards">
          {projects.map(p=>(
            <article key={p.id} className="card tilt3d" onMouseMove={tiltMove} onMouseLeave={tiltLeave} onClick={()=>openApp("projects",true)} style={{cursor:"pointer"}}>
              <div className="cat">{p.category}</div>
              <h3>{({"pralay":"🌊","sentinelx":"🛡️","churniq":"📊","whisperverse":"🤫","shorless":"🔇"} as Record<string,string>)[p.id]??"🚀"} {p.name}</h3>
              <p style={{margin:"6px 0"}}>{p.tagline}</p>
              <div className="chips">{p.stack.slice(0,5).map(s=><span key={s} className="chip">{s}</span>)}</div>
              <div className="mono" style={{fontSize:12,color:"var(--olive)"}}>● {p.status}</div>
            </article>
          ))}
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section className="block wrap">
        <h2>🏆 Achievement Cabinet 🎖️</h2>
        <p className="lede">Collectible floppy-disk labels — earned, not embellished.</p>
        <div className="cards">
          {achievements.map(a=>(
            <div key={a.id} className="floppy tilt3d" onMouseMove={tiltMove} onMouseLeave={tiltLeave}><div className="shutter"/>
              <div className="label"><b>🏅 {a.title}</b><p style={{margin:"6px 0 0",fontSize:14}}>{a.detail}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* JOURNEY */}
      <section className="block wrap">
        <h2>🧭 The Journey 🗺️</h2>
        <p className="lede">Targeting Amazon SDE Intern and Forward Deployed Engineer roles — while exploring research that might redefine computing itself.</p>
        <div className="timeline">
          {journey.map(j=>(
            <div key={j.id} className="ev"><div className="when">{j.period}</div><b style={{color:"var(--brown)"}}>{j.title}</b><p style={{margin:"4px 0",maxWidth:720}}>{j.detail}</p></div>
          ))}
        </div>
      </section>

      <footer className="wrap">
        <h2 style={{color:"var(--brown)"}}>Have an interesting problem? Let&apos;s build something.</h2>
        <div className="btnrow" style={{marginTop:18}}>
          <a className="btn primary" href={profile.links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn" href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn" href={profile.links.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
          <a className="btn accent" href={profile.links.resume} target="_blank" rel="noreferrer">Resume 📄</a>
        </div>
        <p className="mono" style={{fontSize:12}}>© Vaibhav Yadav · Built with curiosity · No floppies were harmed</p>
      </footer>
      </div>
    </main>
  );
}

function tiltMove(e:React.MouseEvent<HTMLElement>){
  const el=e.currentTarget, r=el.getBoundingClientRect();
  const x=((e.clientX-r.left)/r.width-.5)*2, y=((e.clientY-r.top)/r.height-.5)*2;
  el.style.transform=`perspective(850px) rotateY(${x*9}deg) rotateX(${y*-9}deg) translateY(-4px)`;
  el.style.setProperty("--mx",((x+1)*50)+"%"); el.style.setProperty("--my",((y+1)*50)+"%");
}
function tiltLeave(e:React.MouseEvent<HTMLElement>){ e.currentTarget.style.transform=""; }

function AppBody({id,openApp,say,arcadeGame}:{id:AppId;openApp:(id:AppId,scroll?:boolean)=>void;say:(m:string)=>void;arcadeGame:ArcadeGameId|null}){
  switch(id){
    case "about": return (<div>
      <h3>Namaste, I&apos;m Vaibhav 👋</h3>
      <p>{profile.intro}</p>
      <h3>Education</h3>
      <p>{profile.degree} — {profile.college}. {profile.year}, {profile.semester}, graduating {profile.graduating}. Based in {profile.location}.</p>
      <h3>Currently exploring</h3>
      <div className="chips">{["AI systems","Neuromorphic computing","LLM infrastructure","Distributed systems","Robotics","Open source"].map(s=><span key={s} className="chip">{s}</span>)}</div>
      <h3>Availability</h3>
      <p>Open to research collaborations, internships (Amazon SDE Intern &amp; Forward Deployed Engineer roles especially), and interesting projects.</p>
      <div className="btnrow" style={{justifyContent:"flex-start"}}>
        <button className="btn primary" onClick={()=>openApp("projects")}>See projects</button>
        <button className="btn" onClick={()=>openApp("terminal")}>Open terminal</button>
      </div>
    </div>);
    case "projects": return <ProjectsApp/>;
    case "research": return (<div>
      <p><i>Honest labelling: everything here is research interest and active exploration — no fabricated publications or affiliations.</i></p>
      {researchAreas.map(r=>(<div key={r.id}>
        <h3>{r.title} <span className="chip">{r.stage}</span></h3>
        <p>{r.summary}</p>
        <div className="chips">{r.topics.map(t=><span key={t} className="chip">{t}</span>)}</div>
        <b>Open questions I&apos;m chewing on:</b>
        <ul>{r.questions.map(q=><li key={q}>{q}</li>)}</ul>
      </div>))}
      <h3>Research timeline</h3>
      <div className="timeline">{researchTimeline.map((t,i)=>(
        <div key={i} className="ev"><div className="when">{t.stage}</div><b>{t.label}</b><p style={{margin:"4px 0"}}>{t.detail}</p></div>
      ))}</div>
    </div>);
    case "terminal": return <Terminal/>;
    case "skills": return (<div>
      <p>No fake percentages — just the arsenal, grouped by where it gets used.</p>
      {skills.map(c=>(<div key={c.id}><h3>{c.title}</h3>{c.note&&<p style={{margin:0}}>{c.note}</p>}
        <div className="chips">{c.skills.map(s=><span key={s} className="chip">{s}</span>)}</div></div>))}
    </div>);
    case "achievements": return (<div>
      {achievements.map(a=>(<div key={a.id}><h3>🏅 {a.title}</h3><p>{a.detail}</p></div>))}
    </div>);
    case "library": return <LibraryApp/>;
    case "music": return <MusicApp say={say}/>;
    case "games": return <Arcade initial={arcadeGame}/>;
    case "nn": return <NeuralNetApp/>;
    case "contact": return (<div>
      <h3>Have an interesting problem? Let&apos;s build something.</h3>
      <p>Fastest routes to me — no forms that vanish into the void:</p>
      <div className="btnrow" style={{justifyContent:"flex-start"}}>
        <a className="btn primary" href={profile.links.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a className="btn" href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a className="btn" href={profile.links.leetcode} target="_blank" rel="noreferrer">LeetCode ↗</a>
        <a className="btn accent" href={profile.links.resume} target="_blank" rel="noreferrer">Resume 📄</a>
      </div>
      <p className="mono" style={{fontSize:13}}>status: open to internships, research collaborations &amp; ambitious builds</p>
    </div>);
  }
}

function ProjectsApp(){
  const [sel,setSel]=useState<Project>(projects[0]);
  return (<div>
    <div className="chips">{projects.map(p=>(
      <button key={p.id} className="chip" style={p.id===sel.id?{background:"var(--vintage)",color:"#fff"}:{}} onClick={()=>setSel(p)}>{p.name}</button>
    ))}</div>
    <div className="cat">{sel.category}</div>
    <h3 style={{fontSize:26,marginTop:2}}>{sel.name}</h3>
    <p><i>{sel.tagline}</i></p>
    <h3>The problem</h3><p>{sel.problem}</p>
    <h3>Architecture</h3><p>{sel.architecture}</p>
    <h3>My contribution</h3><p>{sel.contribution}</p>
    <div className="chips">{sel.stack.map(s=><span key={s} className="chip">{s}</span>)}</div>
    <p className="mono" style={{fontSize:13}}>● status: {sel.status}</p>
    <div className="cardlinks">
      {sel.github&&<a href={sel.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
      {sel.demo&&<a href={sel.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
    </div>
  </div>);
}

function LibraryApp(){
  const [sel,setSel]=useState(books[0]);
  return (<div>
    <p>A virtual bookshelf. <i>Sample entries are clearly marked — Vaibhav edits this shelf in <span className="mono">lib/data.ts</span>.</i></p>
    <div className="shelf"><div className="books">
      {books.map((b,i)=>(
        <button key={b.id} className="book" style={{background:BOOK_COLORS[i%BOOK_COLORS.length],minHeight:170+((i*37)%50)}} onClick={()=>setSel(b)}>
          <span className="bt">{b.title}</span><span className="ba">{b.author}</span>
        </button>
      ))}
    </div></div>
    <h3>{sel.title} — {sel.author}</h3>
    <p><span className="chip">{sel.category}</span> <span className="chip">{sel.status}</span></p>
    <p>{sel.note}</p>
    <p>Reading interests: fiction, classics, philosophy, psychology, science and technology — plus disappearing into a good book whenever the code compiles.</p>
  </div>);
}

function MusicApp({say}:{say:(m:string)=>void}){
  const [playing,setPlaying]=useState(false);
  const [track,setTrack]=useState(playlistCards[0]);
  const audioRef=useRef<{ctx:AudioContext;osc:OscillatorNode;gain:GainNode}|null>(null);
  const toggle=()=>{
    if(playing){ audioRef.current?.gain.gain.linearRampToValueAtTime(0,audioRef.current.ctx.currentTime+.4);
      setTimeout(()=>audioRef.current?.ctx.close(),450); audioRef.current=null; setPlaying(false); return; }
    try{
      const ctx=new AudioContext(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
      osc.type="sine"; osc.frequency.value=220; gain.gain.value=0;
      const lfo=ctx.createOscillator(); const lg=ctx.createGain(); lfo.frequency.value=.13; lg.gain.value=55;
      lfo.connect(lg); lg.connect(osc.frequency); osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); lfo.start(); gain.gain.linearRampToValueAtTime(.05,ctx.currentTime+.8);
      audioRef.current={ctx,osc,gain}; setPlaying(true);
      say("🎵 Playing a WebAudio-generated ambient tone (no copyrighted audio here).");
    }catch{ say("Audio not available in this browser."); }
  };
  return (<div>
    <div className="cassette">
      <div className="mono" style={{display:"flex",justifyContent:"space-between"}}><span>VAIBHAV MIXTAPE · SIDE A</span><span>{playing?"▶ PLAYING":"❚❚ PAUSED"}</span></div>
      <div className="reels"><div className={"reel"+(playing?" spin":"")}/><div className="mono" style={{color:"#33302a",textAlign:"center"}}>{track.title}<br/><small>{track.mood}</small></div><div className={"reel"+(playing?" spin":"")}/></div>
      <div className={"viz"+(playing?" playing":"")}>{Array.from({length:28}).map((_,i)=><i key={i} style={{height:10+((i*29)%34),animationDelay:(i%7)*0.09+"s"}}/>)}</div>
      <div className="btnrow" style={{margin:"16px 0 0"}}>
        <button className="btn primary" onClick={toggle}>{playing?"⏸ Pause ambient tone":"▶ Play ambient tone"}</button>
      </div>
      <p style={{fontSize:13,opacity:.8,textAlign:"center"}}>Visual cassette + generated ambient tone only — no copyrighted streaming.</p>
    </div>
    <h3>Playlist cards</h3>
    <div className="cards" style={{gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))"}}>
      {playlistCards.map(p=>(
        <button key={p.id} className="card" style={{textAlign:"left"}} onClick={()=>setTrack(p)}>
          <b>{p.title}</b><p style={{margin:"6px 0",fontSize:14}}>{p.mood}</p>
          <span className="mono" style={{fontSize:12}}>{p.basedOn.join(" · ")}</span>
        </button>
      ))}
    </div>
    <h3>On rotation &amp; instruments</h3>
    {musicInterests.map(m=><p key={m.id} style={{margin:"6px 0"}}><b>{m.title}</b> <span className="chip">{m.kind}</span> — {m.note}</p>)}
  </div>);
}

function NeuralNetApp(){
  const [step,setStep]=useState(0);
  const layers=[[1,0.6],[0.8,0.4,0.9],[0.7,0.3],[0.92]];
  const labels=["Input x","Hidden (ReLU)","Hidden (ReLU)","ŷ output"];
  const notes=[
    "Forward pass begins: inputs enter the network.",
    "Hidden units compute weighted sums + ReLU activation.",
    "Deeper layer builds richer features from earlier ones.",
    "Output ŷ produced. Loss = how wrong ŷ is vs the true y.",
    "Backpropagation: chain rule sends gradients backwards, layer by layer.",
    "Gradient descent nudges every weight downhill. Repeat until loss shrinks.",
  ];
  return (<div>
    <h3>Neural Network From Scratch 🧠</h3>
    <p>A learning project: a neural network in pure Python + NumPy — no frameworks, just matrices and calculus. Step through one training iteration:</p>
    <div className="nn">
      {layers.map((layer,li)=>(
        <div key={li} style={{textAlign:"center"}}>
          <div className="layer">{layer.map((v,ni)=>(
            <div key={ni} className={"node"+((step===li||(step>=4&&li===3-li+ (3-li)))&&step<4||step>=4?" hot":"")}>{v}</div>
          ))}</div>
          <div className="mono" style={{fontSize:11,marginTop:8}}>{labels[li]}</div>
        </div>
      ))}
    </div>
    <p style={{minHeight:48}}><b>Step {step+1}/6:</b> {notes[step]}</p>
    <div className="btnrow" style={{justifyContent:"flex-start"}}>
      <button className="btn" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>← Back</button>
      <button className="btn primary" disabled={step===5} onClick={()=>setStep(s=>Math.min(5,s+1))}>Next step →</button>
      <button className="btn" onClick={()=>setStep(0)}>↺ Reset</button>
    </div>
    <div className="chips">{["Forward propagation","ReLU / sigmoid","Cross-entropy loss","Backpropagation","Gradient descent","Decision boundaries"].map(s=><span key={s} className="chip">{s}</span>)}</div>
  </div>);
}
