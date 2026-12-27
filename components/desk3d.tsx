"use client";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode, type MutableRefObject } from "react";
import * as THREE from "three";
import { sfx, isMuted, setMuted } from "../lib/sound";

export type DeskAction =
  | "about" | "projects" | "research" | "library" | "music" | "nn" | "contact"
  | "games" | "achievements" | "terminal" | "skills" | "coffee" | "secret" | "mute"
  | "game-snake" | "game-tetris" | "game-space" | "game-tank" | "game-maze";

type V3 = [number, number, number];
export type DeskMode = "room" | "zooming-in" | "os" | "zooming-out";
/* original pixel-art cursors (inline SVG data URIs) */
const px = (rows: string[], pal: Record<string,string>) => {
  const rects = rows.flatMap((row,y)=>row.split("").map((ch,x)=>pal[ch]?`<rect x='${x}' y='${y}' width='1' height='1' fill='${pal[ch]}'/>`:"")).join("");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 14 14' shape-rendering='crispEdges'>${rects}</svg>`)}")`;
};
export const CURSOR_ARROW = px([
 "K............","KK...........","KWK..........","KWWK.........","KWWWK........","KWWWWK.......","KWWWWWK......","KWWWWWWK.....","KWWWWKKKKK...","KWKWK........","KK.KWK.......","....KWK......",".....KK......",".............",
],{K:"#1c1c1c",W:"#ffffff"});
export const CURSOR_HAND = px([
 "....KK........","...KWWK.......","...KWWK.KK....","...KWWKKWWK...","...KWWKWWWK.K.",".K.KWWKWWWKWWK","KWWKWWKWWKWWK.","KWWWWWWWWWWK..",".KWWWWWWWWK...",".KWWWWWWWWK...","..KWWWWWWK....","..KWWWWWWK....","...KKKKKK.....","..............",
],{K:"#1c1c1c",W:"#ffffff"});
const BEIGE = "#e6d9b8", BEIGE2 = "#d6c49c", CREAM = "#f3ead2", BROWN = "#5c4633",
  CHARCOAL = "#2b2b28", ACCENT = "#c96f2e", GOLD = "#d9a441", RED = "#c23b2a";

/* ================= canvas texture helpers (all original art) ================= */
function makeTex(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const woodTex = () => makeTex(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#7d5636"); g.addColorStop(0.5, "#6b472a"); g.addColorStop(1, "#5a3a22");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = `rgba(${40 + Math.random() * 40},${24 + Math.random() * 26},12,${0.12 + Math.random() * 0.22})`;
    x.lineWidth = 1 + Math.random() * 3; x.beginPath();
    const y = Math.random() * h; x.moveTo(0, y);
    for (let px = 0; px <= w; px += 64) x.lineTo(px, y + Math.sin(px / 90 + i) * 5);
    x.stroke();
  }
  for (let i = 0; i < 7; i++) { // knots
    const kx = Math.random() * w, ky = Math.random() * h;
    const rg = x.createRadialGradient(kx, ky, 2, kx, ky, 26);
    rg.addColorStop(0, "rgba(46,28,14,.8)"); rg.addColorStop(1, "rgba(46,28,14,0)");
    x.fillStyle = rg; x.beginPath(); x.arc(kx, ky, 26, 0, 7); x.fill();
  }
  x.fillStyle = "rgba(0,0,0,.35)";
  [0.25, 0.5, 0.75].forEach(f => x.fillRect(0, h * f, w, 3));
});
const matTex = () => makeTex(1024, 640, (x, w, h) => {
  x.fillStyle = "#17a58c"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 2;
  for (let i = 0; i <= 20; i++) { x.beginPath(); x.moveTo((w / 20) * i, 0); x.lineTo((w / 20) * i, h); x.stroke(); }
  for (let i = 0; i <= 12; i++) { x.beginPath(); x.moveTo(0, (h / 12) * i); x.lineTo(w, (h / 12) * i); x.stroke(); }
  x.strokeStyle = "rgba(255,255,255,.22)"; x.lineWidth = 1;
  for (let i = 0; i <= 100; i++) { x.beginPath(); x.moveTo((w / 100) * i, 0); x.lineTo((w / 100) * i, h); x.stroke(); }
  for (let i = 0; i <= 60; i++) { x.beginPath(); x.moveTo(0, (h / 60) * i); x.lineTo(w, (h / 60) * i); x.stroke(); }
  x.fillStyle = "rgba(255,255,255,.75)"; x.font = "bold 20px monospace";
  for (let i = 1; i < 20; i++) x.fillText(String(i), (w / 20) * i + 4, 24);
});
const wallTex = () => makeTex(1024, 512, (x, w, h) => {
  const gg = x.createLinearGradient(0, 0, 0, h);
  gg.addColorStop(0, "#efe3c8"); gg.addColorStop(1, "#d3ba93");
  x.fillStyle = gg; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = `rgba(90,70,45,${Math.random() * 0.08})`;
    x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
});
function posterRobot() {
  return makeTex(512, 704, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#2a1a3e"); g.addColorStop(0.6, "#7a2a4a"); g.addColorStop(1, "#e07a2e");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "#ffd76a"; x.beginPath(); x.arc(w * 0.72, h * 0.2, 62, 0, 7); x.fill();
    // abstract mech silhouette
    x.fillStyle = "#1c1428";
    x.fillRect(w * 0.34, h * 0.3, w * 0.32, h * 0.3);
    x.fillRect(w * 0.4, h * 0.18, w * 0.2, h * 0.13);
    x.fillRect(w * 0.16, h * 0.34, w * 0.15, h * 0.34);
    x.fillRect(w * 0.69, h * 0.34, w * 0.15, h * 0.34);
    x.fillRect(w * 0.38, h * 0.6, w * 0.1, h * 0.3);
    x.fillRect(w * 0.53, h * 0.6, w * 0.1, h * 0.3);
    x.fillStyle = "#5ef2d6"; x.fillRect(w * 0.44, h * 0.23, w * 0.05, 10); x.fillRect(w * 0.53, h * 0.23, w * 0.05, 10);
    x.fillStyle = "#ffcf5e"; x.beginPath(); x.arc(w * 0.5, h * 0.44, 26, 0, 7); x.fill();
    x.fillStyle = "rgba(255,255,255,.16)";
    for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h * 0.5, 3, 3);
    x.fillStyle = "#fff3d6"; x.font = "900 54px Arial"; x.textAlign = "center";
    x.fillText("NEURAL", w / 2, h * 0.94);
    x.font = "700 30px Arial"; x.fillStyle = "#ffd76a"; x.fillText("D R E A M S", w / 2, h * 0.975);
  });
}
function posterQuote() {
  return makeTex(512, 704, (x, w, h) => {
    x.fillStyle = "#e8a35c"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#3a2a1a"; x.textAlign = "center";
    x.font = "900 58px Georgia"; x.fillText("First,", w / 2, 110);
    x.font = "900 64px Georgia"; x.fillText("make it work.", w / 2, 185);
    // little car silhouette
    x.fillStyle = "#2b2118";
    x.beginPath();
    x.moveTo(70, 400); x.quadraticCurveTo(120, 330, 210, 322); x.quadraticCurveTo(300, 262, 380, 320);
    x.quadraticCurveTo(455, 335, 450, 400); x.lineTo(70, 400); x.fill();
    x.fillStyle = "#e8a35c";
    x.beginPath(); x.arc(150, 402, 34, 0, 7); x.arc(368, 402, 34, 0, 7); x.fill();
    x.fillStyle = "#2b2118";
    x.beginPath(); x.arc(150, 402, 20, 0, 7); x.arc(368, 402, 20, 0, 7); x.fill();
    x.fillStyle = "#3a2a1a"; x.font = "900 58px Georgia"; x.fillText("Then,", w / 2, 545);
    x.font = "900 54px Georgia"; x.fillText("make it beautiful.", w / 2, 620);
  });
}
function posterPixel() {
  return makeTex(512, 704, (x, w, h) => {
    x.fillStyle = "#232946"; x.fillRect(0, 0, w, h);
    const cols = ["#e8452c", "#f2a03d", "#f7d154", "#4caf7d", "#3d8bfd", "#9b5de5"];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
      if ((r * 8 + c) % 3 === 0) continue;
      x.fillStyle = cols[(r + c) % cols.length];
      x.fillRect(46 + c * 54, 60 + r * 40, 44, 30);
    }
    // pixel hero
    const px = (cx: number, cy: number, s: number, col: string) => { x.fillStyle = col; x.fillRect(cx, cy, s, s); };
    const s = 26, ox = w / 2 - s * 2, oy = 350;
    px(ox + s, oy, s * 2, "#e8452c"); px(ox + s, oy + s, s * 2, "#f2c094");
    px(ox, oy + s * 2, s * 4, "#3d8bfd"); px(ox + s, oy + s * 3, s, "#2b2118"); px(ox + s * 2, oy + s * 3, s, "#2b2118");
    x.fillStyle = "#fff3d6"; x.textAlign = "center"; x.font = "900 66px Arial";
    x.fillText("PIXEL", w / 2, 600); x.fillText("QUEST", w / 2, 668);
  });
}
function plaqueTex(lines: string[], sub: string) {
  return makeTex(512, 320, (x, w, h) => {
    x.fillStyle = "#191713"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#c9a24d"; x.lineWidth = 5; x.strokeRect(16, 16, w - 32, h - 32);
    x.fillStyle = "#e8c877"; x.textAlign = "center";
    x.font = "900 64px Georgia";
    lines.forEach((l, i) => x.fillText(l, w / 2, 128 + i * 74));
    x.font = "700 30px Arial"; x.fillStyle = "#b8a888"; x.fillText(sub, w / 2, h - 48);
  });
}
function magazineTex() {
  return makeTex(512, 640, (x, w, h) => {
    x.fillStyle = "#f3ead2"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#c23b2a"; x.font = "900 74px Arial"; x.textAlign = "center";
    x.fillText("RETRO", w / 2, 96); x.fillText("MONTHLY", w / 2, 172);
    const cols = ["#e8452c", "#f2a03d", "#f7d154", "#4caf7d", "#3d8bfd", "#9b5de5"];
    cols.forEach((c, i) => { x.fillStyle = c; x.fillRect(56, 230 + i * 34, w - 112, 26); });
    x.fillStyle = "#2b2118"; x.font = "700 32px Arial";
    x.fillText("The Macintosh Issue", w / 2, 520);
    x.font = "400 26px Arial"; x.fillText("BFS, floppies & curiosity", w / 2, 562);
  });
}

/* ================= primitives ================= */
const Box = ({ p, s, c, r, rough = 0.85, map, emissive, ei }: {
  p: V3; s: V3; c?: string; r?: V3; rough?: number; map?: THREE.Texture; emissive?: string; ei?: number;
}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c ?? "#ffffff"} map={map} roughness={rough}
      emissive={emissive ?? "#000000"} emissiveIntensity={ei ?? 0} />
  </mesh>
);
const Cyl = ({ p, args, c, r, rough = 0.7 }: { p: V3; args: [number, number, number, number]; c: string; r?: V3; rough?: number }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={args} /><meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);
const Sph = ({ p, rad, c, scale, emissive, ei }: { p: V3; rad: number; c: string; scale?: V3; emissive?: string; ei?: number }) => (
  <mesh position={p} scale={scale} castShadow>
    <sphereGeometry args={[rad, 24, 18]} />
    <meshStandardMaterial color={c} roughness={0.55} emissive={emissive ?? "#000000"} emissiveIntensity={ei ?? 0} />
  </mesh>
);

/* ================= hover wrapper: glow outline + tooltip + focus click ================= */
interface HoverInfo { label: string; pos: THREE.Vector3; lift: number }
function Hot({ label, action, pos, lift = 1, glow, onHover, onPick, movedRef, children }: {
  label: string; action: DeskAction; pos: V3; lift?: number; glow?: V3;
  onHover: (h: HoverInfo | null) => void;
  onPick: (a: DeskAction, pos: THREE.Vector3, label?: string) => void;
  movedRef: MutableRefObject<boolean>; children: ReactNode;
}) {
  const g = useRef<THREE.Group>(null!);
  const [hot, setHot] = useState(false);
  const edges = useMemo(() => glow ? new THREE.EdgesGeometry(new THREE.BoxGeometry(glow[0], glow[1], glow[2])) : null, [glow]);
  useFrame((_, dt) => {
    const s = hot ? 1.035 : 1;
    g.current.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 12));
  });
  return (
    <group ref={g} position={pos}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation(); setHot(true); sfx.hover();
        onHover({ label, pos: new THREE.Vector3(pos[0], pos[1], pos[2]), lift });
        document.body.style.cursor = `${CURSOR_HAND} 8 2, pointer`;
      }}
      onPointerOut={() => { setHot(false); onHover(null); document.body.style.cursor = ""; }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (movedRef.current) return;
        sfx.click();
        onPick(action, new THREE.Vector3(pos[0], pos[1] + lift * 0.4, pos[2]), label);
      }}>
      {children}
      {hot && edges && (
        <lineSegments geometry={edges} position={[0, (glow![1]) / 2 - 0.02, 0]}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.95} />
        </lineSegments>
      )}
      {hot && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.58, 44]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
        </mesh>
      )}
    </group>
  );
}

/* ================= animated screens ================= */
function MacScreen() {
  const { texture, draw } = useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 384;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    let blink = true;
    const draw = () => {
      const x = cv.getContext("2d")!;
      x.fillStyle = "#1b9aaa"; x.fillRect(0, 0, 512, 384);
      x.fillStyle = "#f4ecd8"; x.fillRect(0, 0, 512, 30);
      x.fillStyle = "#2b2b28"; x.font = "bold 17px monospace";
      x.fillText(" Vaibhav OS   File  Edit  View  Curiosity", 8, 21);
      x.fillText(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), 428, 21);
      const icons = ["About", "Projects", "Research", "Terminal", "Library", "Games"];
      icons.forEach((n, i) => {
        const ix = 26, iy = 52 + i * 54;
        x.fillStyle = "#f4ecd8"; x.fillRect(ix, iy, 34, 28);
        x.fillStyle = "#c96f2e"; x.fillRect(ix, iy, 34, 9);
        x.fillStyle = "#ffffff"; x.font = "bold 14px monospace"; x.fillText(n, ix + 44, iy + 20);
      });
      x.fillStyle = "rgba(244,236,216,.96)"; x.fillRect(210, 90, 262, 190);
      x.fillStyle = "#2b2b28"; x.fillRect(210, 90, 262, 26);
      x.fillStyle = "#f4ecd8"; x.font = "bold 15px monospace"; x.fillText(" whoami.txt", 218, 108);
      x.fillStyle = "#2b2b28"; x.font = "16px monospace";
      ["$ whoami", "vaibhav_yadav", "builder of intelligent", "systems", "", "$ ./explore" + (blink ? "_" : " ")].forEach((l, i) => x.fillText(l, 226, 146 + i * 24));
      blink = !blink; tex.needsUpdate = true;
    };
    draw();
    return { texture: tex, draw };
  }, []);
  const acc = useRef(0);
  useFrame((_, dt) => { acc.current += dt; if (acc.current > 0.55) { acc.current = 0; draw(); } });
  return (
    <mesh position={[0, 0.12, 0.565]}>
      <planeGeometry args={[1.3, 0.98]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
export type TvMode = "dvd" | "static" | "title";
function TvScreen({ tvRef }: { tvRef: MutableRefObject<{ mode: TvMode; title: string }> }) {
  const state = useRef({ x: 60, y: 50, vx: 55, vy: 38, hue: 120 });
  const { texture, draw } = useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = 384; cv.height = 288;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (dt: number) => {
      const x = cv.getContext("2d")!; const s = state.current;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 8 || s.x > 384 - 108) { s.vx *= -1; s.hue = (s.hue + 67) % 360; }
      if (s.y < 8 || s.y > 288 - 58) { s.vy *= -1; s.hue = (s.hue + 67) % 360; }
      const tv = tvRef.current;
      if (tv.mode === "static") {
        const img = x.createImageData(192, 144);
        for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i+1] = img.data[i+2] = v; img.data[i+3] = 255; }
        const off = document.createElement("canvas"); off.width = 192; off.height = 144;
        off.getContext("2d")!.putImageData(img, 0, 0);
        x.imageSmoothingEnabled = false; x.drawImage(off, 0, 0, 384, 288);
        x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(0, (performance.now() / 9) % 320 - 16, 384, 14);
        tex.needsUpdate = true; return;
      }
      if (tv.mode === "title") {
        const g2 = x.createLinearGradient(0, 0, 0, 288);
        g2.addColorStop(0, "#0b1030"); g2.addColorStop(1, "#2a1052");
        x.fillStyle = g2; x.fillRect(0, 0, 384, 288);
        for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.65})`; x.fillRect(Math.random() * 384, Math.random() * 288, 2, 2); }
        x.textAlign = "center";
        x.fillStyle = "#ffd76a"; x.font = "900 40px Arial";
        const words = tv.title.split(" ");
        words.forEach((w2, i) => x.fillText(w2, 192, 108 + i * 46));
        if (Math.floor(performance.now() / 550) % 2 === 0) {
          x.fillStyle = "#5ef2d6"; x.font = "700 21px monospace";
          x.fillText("▶ PRESS START", 192, 108 + words.length * 46 + 26);
        }
        x.fillStyle = "rgba(255,255,255,.65)"; x.font = "14px monospace";
        x.fillText("© VAIBHAV ARCADE", 192, 268);
        x.textAlign = "left"; tex.needsUpdate = true; return;
      }
      x.fillStyle = "#0d0f0c"; x.fillRect(0, 0, 384, 288);
      x.fillStyle = "rgba(255,255,255,.05)";
      for (let i = 0; i < 130; i++) x.fillRect(Math.random() * 384, Math.random() * 288, 2, 2);
      x.fillStyle = `hsl(${s.hue},90%,62%)`; x.font = "italic 900 52px Arial";
      x.fillText("DVD", s.x, s.y + 46);
      x.font = "700 15px Arial"; x.fillText("V I D E O", s.x + 8, s.y + 68);
      tex.needsUpdate = true;
    };
    draw(0);
    return { texture: tex, draw };
  }, []);
  useFrame((_, dt) => draw(Math.min(dt, 0.05)));
  return (
    <mesh position={[0, 0.02, 0.46]}>
      <planeGeometry args={[1.12, 0.84]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/* ================= particles ================= */
function Particles({ count, area, rise, color, size, opacity }: {
  count: number; area: V3; rise: number; color: string; size: number; opacity: number;
}) {
  const { geo, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3); const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * area[0];
      pos[i * 3 + 1] = Math.random() * area[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * area[2];
      seeds[i] = Math.random() * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, seeds };
  }, [count, area]);
  useFrame(({ clock }, dt) => {
    const a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) + dt * rise * (0.5 + (seeds[i] % 1));
      if (y > area[1]) y = 0;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(clock.elapsedTime + seeds[i]) * dt * 0.03);
    }
    a.needsUpdate = true;
  });
  return (
    <points geometry={geo}>
      <pointsMaterial color={color} size={size} transparent opacity={opacity} depthWrite={false} />
    </points>
  );
}

/* ================= camera rig + tooltip projector ================= */
interface Focus { target: THREE.Vector3; cam: THREE.Vector3; until: number }
/* Macintosh screen centre in world space (Mac group [0.4,0,-0.75] + screen plane) */
const MAC_SCREEN = new THREE.Vector3(0.4, 1.14, -0.185);
function Rig({ orbit, scrollRef, focusRef, modeRef, onZoomDone }: {
  orbit: MutableRefObject<{ x: number; y: number }>;
  scrollRef: MutableRefObject<number>;
  focusRef: MutableRefObject<Focus | null>;
  modeRef: MutableRefObject<DeskMode>;
  onZoomDone: (m: DeskMode) => void;
}) {
  const { camera, pointer, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 1.35, -0.6), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const tween = useRef<{ mode: DeskMode; t0: number; fromP: THREE.Vector3; fromL: THREE.Vector3 } | null>(null);
  const prevMode = useRef<DeskMode>("room");
  useFrame((_, dt) => {
    const mode = modeRef.current;
    /* --- cinematic zoom into / out of the Mac screen --- */
    if ((mode === "zooming-in" || mode === "zooming-out") && prevMode.current !== mode) {
      tween.current = { mode, t0: performance.now(), fromP: camera.position.clone(), fromL: look.clone() };
    }
    prevMode.current = mode;
    if (mode === "os") { // hold tight on the screen behind the OS overlay
      const dist = 0.49 / Math.tan(THREE.MathUtils.degToRad(21));
      camera.position.set(MAC_SCREEN.x, MAC_SCREEN.y, MAC_SCREEN.z + dist * 0.92);
      look.copy(MAC_SCREEN); camera.lookAt(look); return;
    }
    if (tween.current && (mode === "zooming-in" || mode === "zooming-out")) {
      const tw = tween.current;
      const dur = 1450;
      const raw = Math.min(1, (performance.now() - tw.t0) / dur);
      const e = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2; // easeInOutCubic
      const aspect0 = size.width / Math.max(1, size.height);
      const fit0 = aspect0 < 1 ? 1.55 : aspect0 < 1.5 ? 1.22 : 1;
      const roomP = new THREE.Vector3(pointer.x * 0.55, 3.35, 8.6 * fit0 - 0.4);
      const roomL = new THREE.Vector3(0, 1.3, -0.7);
      const dist = 0.49 / Math.tan(THREE.MathUtils.degToRad(21));
      const macP = new THREE.Vector3(MAC_SCREEN.x, MAC_SCREEN.y, MAC_SCREEN.z + dist * 0.92);
      const [aP, bP, aL, bL] = tw.mode === "zooming-in"
        ? [tw.fromP, macP, tw.fromL, MAC_SCREEN] : [tw.fromP, roomP, tw.fromL, roomL];
      camera.position.lerpVectors(aP, bP, e);
      look.lerpVectors(aL, bL, e);
      camera.lookAt(look);
      if (raw >= 1) { tween.current = null; onZoomDone(tw.mode === "zooming-in" ? "os" : "room"); }
      return;
    }
    const aspect = size.width / Math.max(1, size.height);
    const fit = aspect < 1 ? 1.55 : aspect < 1.5 ? 1.22 : 1;
    const s = scrollRef.current;
    const f = focusRef.current;
    if (f && performance.now() < f.until) {
      desired.copy(f.cam); desiredLook.copy(f.target);
    } else {
      /* primary motion: gentle mouse-move parallax pan, like the reference video */
      const az = orbit.current.x + pointer.x * 0.1;
      const pol = THREE.MathUtils.clamp(0.34 + orbit.current.y + pointer.y * -0.05, 0.1, 0.8);
      const dist = THREE.MathUtils.lerp(8.6, 5.6, s) * fit;
      desired.set(Math.sin(az) * dist + pointer.x * 0.85, 2.1 + Math.cos(pol) * dist * 0.42 + pointer.y * 0.5, Math.cos(az) * dist - 0.4);
      desiredLook.set(pointer.x * 0.3, 1.3 + pointer.y * 0.18, -0.7);
    }
    const k = Math.min(1, dt * 2.7);
    camera.position.lerp(desired, k);
    look.lerp(desiredLook, k);
    camera.lookAt(look);
  });
  return null;
}
function Projector({ hoverRef, tipRef }: {
  hoverRef: MutableRefObject<HoverInfo | null>;
  tipRef: MutableRefObject<HTMLDivElement | null>;
}) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const tip = tipRef.current; if (!tip) return;
    const h = hoverRef.current;
    if (!h) { tip.style.opacity = "0"; return; }
    v.copy(h.pos); v.y += h.lift + 0.55; v.project(camera);
    const px = (v.x * 0.5 + 0.5) * size.width;
    const py = (-v.y * 0.5 + 0.5) * size.height;
    tip.textContent = h.label;
    tip.style.opacity = "1";
    tip.style.transform = `translate(${px}px, ${py}px) translate(-50%, -130%)`;
  });
  return null;
}

/* cartridge that flies from holder into the console slot */
function FlyingCart({ insertRef }: { insertRef: MutableRefObject<{ t0: number; from: THREE.Vector3; color: string } | null> }) {
  const g = useRef<THREE.Group>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(() => {
    const ins = insertRef.current;
    if (!ins) { g.current.visible = false; return; }
    const raw = Math.min(1, (performance.now() - ins.t0) / 1350);
    const e = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    const slot = new THREE.Vector3(-2.75, 0.62, -0.22);
    const pos = ins.from.clone().lerp(slot, e);
    pos.y += Math.sin(e * Math.PI) * 1.15;
    if (raw > 0.86) pos.y -= (raw - 0.86) / 0.14 * 0.34; // press down into slot
    g.current.visible = true;
    g.current.position.copy(pos);
    g.current.rotation.set(0, THREE.MathUtils.lerp(0.3, 0.22, e), Math.sin(e * Math.PI) * 0.35);
    if (mat.current) mat.current.color.set(ins.color);
    if (raw >= 1) insertRef.current = null;
  });
  return (
    <group ref={g} visible={false}>
      <Box p={[0, 0, 0]} s={[0.52, 0.62, 0.16]} c="#b9b2a0" rough={0.5} />
      <mesh position={[0, 0.04, 0.085]}><boxGeometry args={[0.4, 0.44, 0.015]} />
        <meshStandardMaterial ref={mat} color="#3d8bfd" roughness={0.5} /></mesh>
    </group>
  );
}

/* ================= the room ================= */
function Scene({ onHover, onPick, movedRef, orbit, scrollRef, focusRef, hoverRef, tipRef, mobile, modeRef, onZoomDone, tvRef, insertRef, muted }: {
  onHover: (h: HoverInfo | null) => void;
  onPick: (a: DeskAction, pos: THREE.Vector3, label?: string) => void;
  movedRef: MutableRefObject<boolean>;
  orbit: MutableRefObject<{ x: number; y: number }>;
  scrollRef: MutableRefObject<number>;
  focusRef: MutableRefObject<Focus | null>;
  hoverRef: MutableRefObject<HoverInfo | null>;
  tipRef: MutableRefObject<HTMLDivElement | null>;
  mobile: boolean;
  modeRef: MutableRefObject<DeskMode>;
  onZoomDone: (m: DeskMode) => void;
  tvRef: MutableRefObject<{ mode: TvMode; title: string }>;
  insertRef: MutableRefObject<{ t0: number; from: THREE.Vector3; color: string } | null>;
  muted: boolean;
}) {
  const tex = useMemo(() => ({
    wood: woodTex(), mat: matTex(), wall: wallTex(),
    pRobot: posterRobot(), pQuote: posterQuote(), pPixel: posterPixel(),
    pl1: plaqueTex(["SIH FINALIST", "× 2"], "SMART INDIA HACKATHON"),
    pl2: plaqueTex(["600+ LEETCODE"], "200+ GFG · 100+ NEETCODE"),
    pl3: plaqueTex(["GIRLSCRIPT", "GSoC INTERN"], "OPEN SOURCE"),
    mag: magazineTex(),
  }), []);
  const lampLight = useRef<THREE.SpotLight>(null!);
  const robotHead = useRef<THREE.Group>(null!);
  const ghost = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (lampLight.current) lampLight.current.intensity = 60 + Math.sin(t * 13.7) * 1.4 + Math.sin(t * 2.3) * 2.5;
    if (robotHead.current) { robotHead.current.rotation.z = Math.sin(t * 1.8) * 0.09; robotHead.current.position.y = 0.62 + Math.abs(Math.sin(t * 2.6)) * 0.03; }
    if (ghost.current) ghost.current.position.y = 0.55 + Math.sin(t * 1.7) * 0.09;
  });
  const bookCols = ["#7a3b2e", "#2f5d50", "#44557a", "#8a6d2f", "#5c3a5e", "#33555e", "#96422a"];
  const cartCols = ["#3d8bfd", "#e8452c", "#4caf7d", "#f2a03d", "#9b5de5", "#f7d154"];
  const H = (label: string, action: DeskAction, pos: V3, lift: number, glow: V3 | undefined, children: ReactNode) => (
    <Hot label={label} action={action} pos={pos} lift={lift} glow={glow}
      onHover={onHover} onPick={onPick} movedRef={movedRef}>{children}</Hot>
  );

  return (
    <>
      <fog attach="fog" args={["#7a5f42", 15, 30]} />
      <ambientLight intensity={1.0} color="#fff0d6" />
      <directionalLight position={[5, 8, 6]} intensity={1.45} color="#ffe2b8" castShadow={!mobile}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8}
        shadow-camera-top={7} shadow-camera-bottom={-4} />
      <spotLight ref={lampLight} position={[-4.6, 3.6, 0.9]} angle={0.75} penumbra={0.9}
        intensity={60} distance={16} color="#ffb35c" castShadow={!mobile} target-position={[-2.6, 0, 0.6]} />
      <pointLight position={[4.8, 2.6, 1.5]} intensity={7} distance={9} color="#ffd9a0" />
      <pointLight position={[0.4, 1.6, 1.2]} intensity={3.5} distance={5} color="#9fd8e8" />

      {/* ---- room shell ---- */}
      <mesh position={[0, 3.1, -2.75]} receiveShadow>
        <planeGeometry args={[17, 7.6]} />
        <meshStandardMaterial map={tex.wall} roughness={1} />
      </mesh>
      <mesh position={[-8.2, 3.1, 1.5]} rotation={[0, Math.PI / 2.6, 0]} receiveShadow>
        <planeGeometry args={[11, 7.6]} /><meshStandardMaterial color="#d8bf9c" roughness={1} />
      </mesh>
      <mesh position={[8.2, 3.1, 1.5]} rotation={[0, -Math.PI / 2.6, 0]} receiveShadow>
        <planeGeometry args={[11, 7.6]} /><meshStandardMaterial color="#d8bf9c" roughness={1} />
      </mesh>
      {/* skirting + picture rail */}
      <Box p={[0, 0.02, -2.72]} s={[17, 0.34, 0.08]} c="#8a6f4d" />
      {/* wooden desk */}
      <mesh position={[0, -0.16, 0.7]} receiveShadow castShadow>
        <boxGeometry args={[13.6, 0.32, 6.4]} />
        <meshStandardMaterial map={tex.wood} roughness={0.72} />
      </mesh>
      <Box p={[0, -1.15, 3.72]} s={[13.6, 1.7, 0.3]} c="#4c3420" />
      {/* green cutting mat */}
      <mesh position={[0.35, 0.012, 1.55]} receiveShadow>
        <boxGeometry args={[6.6, 0.025, 3.5]} />
        <meshStandardMaterial map={tex.mat} roughness={0.9} />
      </mesh>

      {/* ---- wall posters ---- */}
      {([
        { p: [-1.55, 3.85, -2.68] as V3, t: tex.pRobot, a: "nn" as DeskAction, l: "Neural Dreams — NeuralNet.app" },
        { p: [0.35, 3.95, -2.68] as V3, t: tex.pQuote, a: "about" as DeskAction, l: "First, make it work — About Me" },
        { p: [2.3, 3.85, -2.68] as V3, t: tex.pPixel, a: "games" as DeskAction, l: "Pixel Quest — Arcade" },
      ]).map((po) => (
        <group key={po.l}>
          {H(po.l, po.a, po.p, 0.9, [1.34, 1.84, 0.1], <>
            <Box p={[0, -0.92, -0.02]} s={[1.34, 1.84, 0.06]} c="#f3ead2" />
            <mesh position={[0, -0.92, 0.02]}><planeGeometry args={[1.18, 1.68]} />
              <meshStandardMaterial map={po.t} roughness={0.9} /></mesh>
          </>)}
        </group>
      ))}
      {/* ---- award plaques (his real ones) ---- */}
      {([
        { p: [-1.55, 2.35, -2.68] as V3, t: tex.pl1 },
        { p: [-1.55, 1.62, -2.68] as V3, t: tex.pl2 },
        { p: [2.3, 2.15, -2.68] as V3, t: tex.pl3 },
      ]).map((pl, i) => (
        <group key={i}>
          {H("🏆 Achievements", "achievements", pl.p, 0.45, [1.06, 0.66, 0.1], <>
            <Box p={[0, -0.33, -0.02]} s={[1.06, 0.66, 0.06]} c="#191713" />
            <mesh position={[0, -0.33, 0.02]}><planeGeometry args={[1.0, 0.62]} />
              <meshStandardMaterial map={pl.t} roughness={0.6} /></mesh>
          </>)}
        </group>
      ))}

      {/* ---- THE MACINTOSH (centre) ---- */}
      {H("My Macintosh", "about", [0.4, 0, -0.75], 2.15, [1.95, 2.2, 1.25], <>
        <Box p={[0, 1.02, 0]} s={[1.82, 2.04, 1.12]} c={BEIGE} rough={0.6} />
        <Box p={[0, 1.14, 0.53]} s={[1.52, 1.2, 0.1]} c={CHARCOAL} rough={0.4} />
        <group position={[0, 1.02, 0]}><MacScreen /></group>
        <Box p={[-0.28, 0.34, 0.58]} s={[0.78, 0.07, 0.04]} c="#8a7a58" />
        <mesh position={[0.66, 0.34, 0.58]}><circleGeometry args={[0.055, 20]} />
          <meshStandardMaterial color="#6b7a4f" emissive="#6b7a4f" emissiveIntensity={0.8} /></mesh>
        {/* rainbow apple-ish sticker (original stripes) */}
        {["#7ac74f", "#f7d154", "#f2a03d", "#e8452c", "#9b5de5", "#3d8bfd"].map((c, i) => (
          <Box key={c} p={[-0.72, 0.52 - i * 0.045, 0.575]} s={[0.14, 0.04, 0.015]} c={c} />
        ))}
        <Box p={[0, 0.05, 0.1]} s={[1.95, 0.12, 1.3]} c={BEIGE2} />
      </>)}
      {/* keyboard */}
      {H("⌨️ Terminal", "terminal", [0.4, 0.03, 1.65], 0.5, [2.7, 0.35, 1.05], <>
        <group rotation={[0.06, 0, 0]}>
          <Box p={[0, 0.09, 0]} s={[2.65, 0.2, 0.98]} c={CREAM} rough={0.55} />
          {Array.from({ length: mobile ? 28 : 70 }).map((_, i) => {
            const col = i % 14, row = Math.floor(i / 14);
            return <Box key={i} p={[-1.14 + col * 0.176, 0.215, -0.34 + row * 0.175]}
              s={[0.15, 0.055, 0.145]} c={row === 0 ? "#e3d3ac" : "#fbf6e9"} rough={0.5} />;
          })}
          <Box p={[0, 0.215, 0.4]} s={[1.15, 0.055, 0.145]} c="#fbf6e9" rough={0.5} />
        </group>
      </>)}
      {/* mouse */}
      <group position={[2.35, 0.03, 1.75]}>
        <mesh castShadow scale={[1, 0.52, 1.45]} position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.21, 24, 18]} /><meshStandardMaterial color={CREAM} roughness={0.45} />
        </mesh>
        <Box p={[0, 0.19, -0.12]} s={[0.035, 0.03, 0.26]} c="#8a7a58" />
      </group>
      {/* white controller */}
      {H("🕹️ Arcade", "games", [-1.85, 0.06, 1.15], 0.45, [1.0, 0.3, 0.5], <>
        <group rotation={[0, 0.35, 0]}>
          <mesh castShadow scale={[1.9, 0.42, 1]} position={[0, 0.09, 0]}>
            <sphereGeometry args={[0.3, 24, 18]} /><meshStandardMaterial color="#f3ead2" roughness={0.5} />
          </mesh>
          <Cyl p={[-0.34, 0.2, 0]} args={[0.055, 0.055, 0.05, 16]} c={CHARCOAL} />
          {["#e8452c", "#f7d154", "#4caf7d", "#3d8bfd"].map((c, i) => (
            <Cyl key={c} p={[0.3 + (i % 2) * 0.15, 0.2, -0.08 + Math.floor(i / 2) * 0.16]}
              args={[0.045, 0.045, 0.05, 16]} c={c} />
          ))}
        </group>
      </>)}
      {/* Rubik's cube */}
      <group position={[-1.15, 0.17, -0.35]} rotation={[0, 0.5, 0]}>
        <Box p={[0, 0, 0]} s={[0.34, 0.34, 0.34]} c="#1c1c1c" rough={0.4} />
        {["#e8452c", "#f7d154", "#4caf7d", "#3d8bfd", "#f3ead2", "#f2a03d"].map((c, i) => (
          <Box key={c} p={[-0.11 + (i % 3) * 0.11, 0.175, -0.11 + Math.floor(i / 3) * 0.16]}
            s={[0.095, 0.012, 0.14]} c={c} rough={0.35} />
        ))}
        {["#3d8bfd", "#e8452c", "#f7d154"].map((c, i) => (
          <Box key={c} p={[-0.11 + i * 0.11, 0.06, 0.175]} s={[0.095, 0.14, 0.012]} c={c} rough={0.35} />
        ))}
      </group>

      {/* ---- LEFT: lamp ---- */}
      <group position={[-4.9, 0, 0.75]}>
        <Cyl p={[0, 0.09, 0]} args={[0.42, 0.5, 0.18, 28]} c="#1c1c1e" rough={0.4} />
        <Cyl p={[0.28, 1.15, 0]} args={[0.05, 0.05, 2.3, 12]} c="#1c1c1e" r={[0, 0, -0.26]} />
        <Sph p={[0.58, 2.28, 0]} rad={0.11} c="#333" />
        <Cyl p={[0.95, 2.95, 0]} args={[0.05, 0.05, 1.55, 12]} c="#1c1c1e" r={[0, 0, -0.85]} />
        <group position={[1.55, 3.45, 0]} rotation={[0.35, 0, 0.95]}>
          <mesh castShadow>
            <coneGeometry args={[0.62, 0.85, 32, 1, true]} />
            <meshStandardMaterial color="#23262b" roughness={0.45} side={THREE.DoubleSide}
              emissive="#ffb35c" emissiveIntensity={0.28} />
          </mesh>
          <mesh position={[0, -0.3, 0]}><sphereGeometry args={[0.16, 20, 16]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} /></mesh>
        </group>
      </group>
      {/* ---- LEFT: side table + books + CRT TV ---- */}
      <group position={[-4.35, 0, -1.55]}>
        <Box p={[0, 1.02, 0]} s={[3.1, 0.12, 1.5]} c="#8a6a48" />
        {[[-1.42, -0.62], [1.42, -0.62], [-1.42, 0.62], [1.42, 0.62]].map(([lx, lz], i) => (
          <Box key={i} p={[lx, 0.5, lz]} s={[0.11, 1.0, 0.11]} c="#6f543a" />
        ))}
        <Box p={[0, 0.28, 0.62]} s={[2.9, 0.09, 0.09]} c="#6f543a" r={[0, 0, 0.32]} />
        <Box p={[0, 0.28, 0.62]} s={[2.9, 0.09, 0.09]} c="#6f543a" r={[0, 0, -0.32]} />
      </group>
      {H("📚 Library", "library", [-5.55, 1.08, -1.6], 1.15, [1.25, 1.2, 0.85], <>
        {bookCols.map((c, i) => (
          <Box key={c} p={[-0.5 + i * 0.17, 0.48, 0]} s={[0.145, 0.96 - (i % 3) * 0.1, 0.66]} c={c}
            r={[0, 0, i === 6 ? -0.14 : 0]} />
        ))}
      </>)}
      {H("📺 Retro TV", "games", [-3.55, 1.08, -1.5], 1.55, [1.7, 1.55, 1.25], <>
        <Box p={[0, 0.72, 0]} s={[1.62, 1.44, 1.15]} c="#26221f" rough={0.5} />
        <Box p={[0, 0.74, 0.52]} s={[1.3, 1.02, 0.1]} c="#101210" rough={0.3} />
        <group position={[0, 0.72, 0.12]}><TvScreen tvRef={tvRef} /></group>
        <Cyl p={[0.62, 0.22, 0.58]} args={[0.06, 0.06, 0.06, 16]} c="#555" r={[Math.PI / 2, 0, 0]} />
        <Cyl p={[0.4, 0.22, 0.58]} args={[0.045, 0.045, 0.06, 16]} c="#777" r={[Math.PI / 2, 0, 0]} />
      </>)}
      {/* ---- LEFT-CENTRE: console + cartridges ---- */}
      {H("🎮 Games Console", "game-space", [-2.75, 0.02, -0.15], 0.6, [1.55, 0.5, 1.1], <>
        <group rotation={[0, 0.22, 0]}>
          <Box p={[0, 0.17, 0]} s={[1.45, 0.34, 1.0]} c="#ddd3ba" rough={0.55} />
          <Box p={[0, 0.36, -0.08]} s={[0.95, 0.07, 0.62]} c="#c9b78f" rough={0.55} />
          <Box p={[-0.45, 0.36, 0.32]} s={[0.34, 0.06, 0.16]} c="#8a7a58" />
          <Box p={[0.45, 0.36, 0.32]} s={[0.34, 0.06, 0.16]} c="#6b7a4f" />
        </group>
      </>)}
      <group position={[-4.15, 0.02, 0.55]} rotation={[0, 0.3, 0]}>
        <Box p={[0, 0.2, 0]} s={[1.3, 0.42, 0.72]} c="#e9e2d0" rough={0.6} />
      </group>
      {([
        { label: "🐍 Snake", a: "game-snake" as DeskAction },
        { label: "🧱 Tetris", a: "game-tetris" as DeskAction },
        { label: "🚀 Space Defender", a: "game-space" as DeskAction },
        { label: "🎖️ Tank Battle", a: "game-tank" as DeskAction },
        { label: "👻 Maze Chase", a: "game-maze" as DeskAction },
        { label: "💾 Projects", a: "projects" as DeskAction },
      ]).map((cart, i) => {
        const ang = 0.3, lx = -0.48 + i * 0.195;
        const wx = -4.15 + lx * Math.cos(ang), wz = 0.55 - lx * Math.sin(ang);
        return (
          <group key={cart.label}>
            {H(cart.label, cart.a, [wx, 0.02, wz], 0.85, [0.34, 0.95, 0.66], <>
              <group rotation={[0, ang, -0.06 + i * 0.02]}>
                <Box p={[0, 0.52, 0]} s={[0.16, 0.62, 0.52]} c="#b9b2a0" rough={0.55} />
                <Box p={[0.085, 0.57, 0]} s={[0.015, 0.42, 0.4]} c={cartCols[i]} rough={0.5} />
              </group>
            </>)}
          </group>
        );
      })}
      {/* magazine bottom-left */}
      {H("📰 Research Journal", "research", [-4.7, 0.03, 2.15], 0.4, [1.7, 0.25, 2.1], <>
        <group rotation={[0, 0.28, 0]}>
          <Box p={[0, 0.05, 0]} s={[1.6, 0.09, 2.05]} c="#e9dfc6" />
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.52, 1.95]} />
            <meshStandardMaterial map={tex.mag} roughness={0.9} />
          </mesh>
        </group>
      </>)}
      {/* Arduino board */}
      {H("🔌 Skills Arsenal", "skills", [-2.2, 0.05, 2.5], 0.4, [1.25, 0.3, 0.9], <>
        <group rotation={[0, -0.35, 0]}>
          <Box p={[0, 0.04, 0]} s={[1.15, 0.07, 0.8]} c="#1f6f8b" rough={0.5} />
          <Box p={[-0.2, 0.1, 0]} s={[0.34, 0.07, 0.34]} c={CHARCOAL} />
          <Box p={[0.38, 0.11, -0.2]} s={[0.24, 0.1, 0.24]} c="#c9ccd4" rough={0.35} />
          {Array.from({ length: 10 }).map((_, i) => (
            <Box key={i} p={[-0.48 + i * 0.105, 0.1, 0.34]} s={[0.04, 0.09, 0.04]} c={GOLD} />
          ))}
          <mesh position={[0.15, 0.12, 0.22]}><sphereGeometry args={[0.045, 14, 12]} />
            <meshStandardMaterial color="#5ef2d6" emissive="#5ef2d6" emissiveIntensity={1.4} /></mesh>
        </group>
      </>)}
      {/* cassette bottom centre */}
      {H("🎧 Music Corner", "music", [0.35, 0.05, 2.85], 0.4, [1.15, 0.25, 0.75], <>
        <group rotation={[0, -0.12, 0]}>
          <Box p={[0, 0.06, 0]} s={[1.1, 0.11, 0.7]} c="#26221f" rough={0.45} />
          <Box p={[0, 0.12, -0.08]} s={[0.92, 0.015, 0.34]} c="#e8452c" />
          <Cyl p={[-0.26, 0.13, -0.08]} args={[0.11, 0.11, 0.02, 24]} c="#f3ead2" />
          <Cyl p={[0.26, 0.13, -0.08]} args={[0.11, 0.11, 0.02, 24]} c="#f3ead2" />
        </group>
      </>)}

      {/* ---- RIGHT: floppy holder ---- */}
      {H("💾 Projects Floppies", "projects", [2.15, 0.02, -0.55], 0.8, [0.85, 0.9, 0.75], <>
        <Box p={[0, 0.16, 0]} s={[0.78, 0.34, 0.68]} c="#d96c2c" rough={0.6} />
        {Array.from({ length: 7 }).map((_, i) => (
          <Box key={i} p={[-0.3 + i * 0.1, 0.52, 0]} s={[0.055, 0.72, 0.6]} c={i % 2 ? "#2b2b28" : "#3a3f4a"} rough={0.5} />
        ))}
      </>)}
      {/* ---- RIGHT: shelf with speakers, robot, books ---- */}
      <group position={[5.15, 0, -1.7]}>
        {[[-1.05], [1.05]].map(([lx], i) => <Box key={i} p={[lx, 1.9, 0]} s={[0.14, 3.8, 0.95]} c="#8a6a48" />)}
        {[0.55, 1.85, 3.15].map(y => <Box key={y} p={[0, y, 0]} s={[2.35, 0.11, 0.95]} c="#9a7850" />)}
        {/* speakers top shelf */}
        {[-0.62, 0.62].map(sx => (
          <group key={sx} position={[sx, 3.62, 0]}>
            <Box p={[0, 0, 0]} s={[0.62, 0.85, 0.55]} c="#33302c" rough={0.5} />
            <Cyl p={[0, 0.08, 0.29]} args={[0.2, 0.2, 0.05, 28]} c="#55504a" r={[Math.PI / 2, 0, 0]} />
            <Cyl p={[0, -0.26, 0.29]} args={[0.1, 0.1, 0.05, 24]} c="#77705f" r={[Math.PI / 2, 0, 0]} />
          </group>
        ))}
        <Sph p={[0, 3.55, 0]} rad={0.34} c="#7a4a5e" />
        {/* books bottom shelf */}
        {bookCols.slice(0, 5).map((c, i) => (
          <Box key={c} p={[0.35 + i * 0.16, 1.02, 0]} s={[0.14, 0.82, 0.6]} c={c} />
        ))}
        <Box p={[-0.75, 0.95, 0]} s={[0.62, 0.68, 0.55]} c="#4a4238" />
      </group>
      {/* red robot toy on shelf */}
      {H("🤖 Robotics & Research", "research", [4.55, 1.9, -1.55], 1.15, [0.85, 1.25, 0.7], <>
        <group>
          <Box p={[0, 0.28, 0]} s={[0.52, 0.55, 0.42]} c={RED} rough={0.45} />
          <Box p={[0, 0.3, 0.22]} s={[0.36, 0.3, 0.03]} c="#f3ead2" />
          <group ref={robotHead} position={[0, 0.62, 0]}>
            <Box p={[0, 0.24, 0]} s={[0.56, 0.46, 0.46]} c={RED} rough={0.45} />
            <Box p={[0, 0.26, 0.24]} s={[0.42, 0.3, 0.03]} c="#1c2420" rough={0.3} />
            <mesh position={[-0.1, 0.3, 0.26]}><circleGeometry args={[0.045, 16]} />
              <meshBasicMaterial color="#5ef2d6" toneMapped={false} /></mesh>
            <mesh position={[0.1, 0.3, 0.26]}><circleGeometry args={[0.045, 16]} />
              <meshBasicMaterial color="#5ef2d6" toneMapped={false} /></mesh>
            <Cyl p={[0, 0.58, 0]} args={[0.025, 0.025, 0.24, 10]} c="#888" />
            <Sph p={[0, 0.73, 0]} rad={0.06} c={GOLD} emissive={GOLD} ei={0.7} />
            <Cyl p={[-0.34, 0.24, 0]} args={[0.09, 0.09, 0.1, 18]} c="#8a8f98" r={[0, 0, Math.PI / 2]} />
            <Cyl p={[0.34, 0.24, 0]} args={[0.09, 0.09, 0.1, 18]} c="#8a8f98" r={[0, 0, Math.PI / 2]} />
          </group>
          <Box p={[-0.36, 0.3, 0]} s={[0.13, 0.44, 0.13]} c={RED} r={[0, 0, 0.25]} />
          <Box p={[0.36, 0.3, 0]} s={[0.13, 0.44, 0.13]} c={RED} r={[0, 0, -0.25]} />
          <Box p={[-0.15, -0.02, 0]} s={[0.16, 0.14, 0.3]} c="#8a8f98" />
          <Box p={[0.15, -0.02, 0]} s={[0.16, 0.14, 0.3]} c="#8a8f98" />
        </group>
      </>)}
      {/* orange pixel ghost far right */}
      {H("👻 Arcade Ghost", "games", [6.15, 0.55, 0.55], 1.5, [1.1, 1.6, 0.35], <>
        <group ref={ghost} rotation={[0, -0.35, 0]}>
          {(() => {
            const rows = [
              "  XXXX  ", " XXXXXX ", "XXXXXXXX", "XXWWXXWW",
              "XWWBXXWB", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX",
              "X XX  X ", "X  XX  X",
            ];
            const cells: ReactNode[] = [];
            rows.forEach((row, r) => row.split("").forEach((ch, c) => {
              if (ch === " ") return;
              const col = ch === "X" ? "#f2762e" : ch === "W" ? "#ffffff" : "#2b4acb";
              cells.push(<Box key={`${r}-${c}`} p={[-0.49 + c * 0.14, 0.72 - r * 0.14, 0]}
                s={[0.135, 0.135, 0.16]} c={col} rough={0.55} />);
            }));
            return cells;
          })()}
        </group>
      </>)}
      {/* headphones on desk right */}
      {H(muted ? "🎧 Unmute" : "🎧 Mute", "mute", [4.35, 0.05, 1.35], 0.55, [1.15, 0.5, 0.95], <>
        <group rotation={[0, -0.5, 0]}>
          <mesh castShadow position={[0, 0.14, 0]} rotation={[Math.PI / 2.25, 0, 0]}>
            <torusGeometry args={[0.46, 0.055, 14, 40, Math.PI]} />
            <meshStandardMaterial color="#f3ead2" roughness={0.5} />
          </mesh>
          <Cyl p={[-0.46, 0.16, 0.12]} args={[0.21, 0.21, 0.16, 26]} c="#d96c2c" r={[0, 0, Math.PI / 2]} />
          <Cyl p={[0.46, 0.16, -0.12]} args={[0.21, 0.21, 0.16, 26]} c="#d96c2c" r={[0, 0, Math.PI / 2]} />
        </group>
      </>)}
      {/* yellow handheld */}
      {H("🕹️ Handheld — Arcade", "games", [3.35, 0.05, 2.7], 0.5, [0.85, 0.3, 1.35], <>
        <group rotation={[0, -0.3, 0]}>
          <Box p={[0, 0.08, 0]} s={[0.78, 0.16, 1.28]} c="#f2c230" rough={0.45} />
          <Box p={[0, 0.17, -0.32]} s={[0.56, 0.02, 0.5]} c="#9db38a" rough={0.3} />
          <Box p={[-0.2, 0.17, 0.28]} s={[0.24, 0.03, 0.08]} c={CHARCOAL} />
          <Box p={[-0.2, 0.17, 0.28]} s={[0.08, 0.03, 0.24]} c={CHARCOAL} />
          <Cyl p={[0.16, 0.17, 0.36]} args={[0.06, 0.06, 0.035, 18]} c={RED} />
          <Cyl p={[0.3, 0.17, 0.2]} args={[0.06, 0.06, 0.035, 18]} c={RED} />
        </group>
      </>)}
      {/* blue cassette player */}
      {H("📼 Mixtape — Music", "music", [4.85, 0.05, 2.6], 0.55, [1.5, 0.45, 1.0], <>
        <group rotation={[0, 0.18, 0]}>
          <Box p={[0, 0.17, 0]} s={[1.42, 0.34, 0.92]} c="#2e5fa3" rough={0.45} />
          <Box p={[0, 0.35, -0.05]} s={[1.05, 0.03, 0.58]} c="#dfe6ee" rough={0.3} />
          <Box p={[0, 0.365, -0.05]} s={[0.8, 0.02, 0.4]} c="#1c2420" rough={0.3} />
          {[-0.45, -0.15, 0.15, 0.45].map(bx => (
            <Box key={bx} p={[bx, 0.36, 0.36]} s={[0.2, 0.05, 0.12]} c="#f3ead2" />
          ))}
        </group>
      </>)}
      {/* envelope / contact */}
      {H("✉️ Contact", "contact", [3.3, 0.04, 0.35], 0.45, [0.95, 0.3, 0.65], <>
        <group rotation={[0, -0.4, 0]}>
          <Box p={[0, 0.04, 0]} s={[0.9, 0.07, 0.6]} c="#fbf6e9" />
          <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.1, 24]} /><meshStandardMaterial color="#b5502f" roughness={0.4} />
          </mesh>
        </group>
      </>)}
      {/* coffee */}
      {H("☕ Coffee — debugging fuel", "coffee", [-3.35, 0.02, 1.9], 0.55, [0.55, 0.6, 0.55], <>
        <Cyl p={[0, 0.2, 0]} args={[0.21, 0.16, 0.4, 26]} c="#fbf6e9" rough={0.4} />
        <Cyl p={[0, 0.39, 0]} args={[0.185, 0.185, 0.03, 26]} c="#4a2f1d" />
        <mesh position={[0.26, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[0.12, 0.032, 12, 26, Math.PI]} />
          <meshStandardMaterial color="#fbf6e9" roughness={0.4} />
        </mesh>
        <group position={[0, 0.44, 0]}>
          <Particles count={mobile ? 12 : 26} area={[0.24, 0.8, 0.24]} rise={0.34} color="#ffffff" size={0.05} opacity={0.45} />
        </group>
      </>)}
      {/* sticky note */}
      <group position={[-3.1, 3.1, -2.7]} rotation={[0, 0, -0.06]}>
        <mesh><planeGeometry args={[0.62, 0.62]} /><meshStandardMaterial color="#fdf3b8" roughness={1} /></mesh>
      </group>

      <group position={[0, 0.15, 0.6]}>
        <Particles count={mobile ? 50 : 150} area={[11, 4.4, 4.6]} rise={0.05} color="#ffe9c4" size={0.035} opacity={0.5} />
      </group>
      <FlyingCart insertRef={insertRef} />
      <Rig orbit={orbit} scrollRef={scrollRef} focusRef={focusRef} modeRef={modeRef} onZoomDone={onZoomDone} />
      <Projector hoverRef={hoverRef} tipRef={tipRef} />
    </>
  );
}

/* ================= component shell with reference-style UI chrome ================= */
export default function Desk3D({ onOpen, fallback, mode, onModeChange, onHoverLabel, hoverLabel }: {
  onOpen: (a: DeskAction) => void; fallback: ReactNode;
  mode: DeskMode; onModeChange: (m: DeskMode) => void;
  onHoverLabel: (l: string | null) => void; hoverLabel: string | null;
}) {
  const [visible, setVisible] = useState(true);
  const [ok, setOk] = useState<boolean | null>(null);
  const [mobile, setMobile] = useState(false);
  const [help, setHelp] = useState(false);
  const [sound, setSound] = useState(false);
  const [muted, setMutedState] = useState(false);
  const tvRef = useRef<{ mode: TvMode; title: string }>({ mode: "dvd", title: "SPACE DEFENDER" });
  const insertRef = useRef<{ t0: number; from: THREE.Vector3; color: string } | null>(null);
  const busyRef = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HoverInfo | null>(null);
  const orbit = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const focusRef = useRef<Focus | null>(null);
  const movedRef = useRef(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const modeRef = useRef<DeskMode>(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { // no WebGL / reduced motion: zoom states resolve instantly
    if (ok === false && mode === "zooming-in") onModeChange("os");
    if (ok === false && mode === "zooming-out") { onHoverLabel(null); onModeChange("room"); }
  }, [ok, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleZoomDone = (m: DeskMode) => { if (m === "room") onHoverLabel(null); onModeChange(m); };

  useEffect(() => {
    setMutedState(isMuted());
    const onMute = (e: Event) => setMutedState((e as CustomEvent).detail as boolean);
    window.addEventListener("vu-mute", onMute);
    return () => window.removeEventListener("vu-mute", onMute);
  }, []);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let webgl = false;
    try { const c = document.createElement("canvas"); webgl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { webgl = false; }
    setMobile(window.innerWidth < 760);
    setOk(webgl && !reduced);
  }, []);

  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.04 });
    io.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      scrollRef.current = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.9)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [ok]);

  const GAME_TITLES: Record<string, { title: string; color: string }> = {
    "game-snake": { title: "SNAKE", color: "#3d8bfd" },
    "game-tetris": { title: "TETRIS", color: "#e8452c" },
    "game-space": { title: "SPACE DEFENDER", color: "#4caf7d" },
    "game-tank": { title: "TANK BATTLE", color: "#f2a03d" },
    "game-maze": { title: "MAZE CHASE", color: "#9b5de5" },
  };
  const handlePick = (a: DeskAction, pos: THREE.Vector3, label?: string) => {
    sfx.unlock();
    if (label === "My Macintosh") { sfx.whoosh(); onHoverLabel("My Macintosh"); onModeChange("zooming-in"); return; }
    if (a === "mute") { toggleSound(); return; }
    if (label === "📺 Retro TV") { // toggle DVD → static → title → DVD
      const cur = tvRef.current.mode;
      if (cur === "dvd") { tvRef.current.mode = "static"; sfx.staticBurst(0.9); }
      else if (cur === "static") { tvRef.current.mode = "title"; sfx.blip(); }
      else { tvRef.current.mode = "dvd"; sfx.pop(); }
      return;
    }
    if (a.startsWith("game-")) { // cartridge insert sequence, like the video
      if (busyRef.current) return; busyRef.current = true;
      const info = GAME_TITLES[a];
      tvRef.current = { mode: "static", title: info.title };
      sfx.cartSlide(); sfx.staticBurst(1.5);
      insertRef.current = { t0: performance.now() + 250, from: new THREE.Vector3(pos.x, 0.95, pos.z), color: info.color };
      focusRef.current = { target: new THREE.Vector3(-3.1, 0.8, -0.6), cam: new THREE.Vector3(-2.2, 2.0, 3.6), until: performance.now() + 2600 };
      window.setTimeout(() => sfx.clunk(), 1500);
      window.setTimeout(() => { tvRef.current.mode = "title"; sfx.blip(); }, 1750);
      window.setTimeout(() => { focusRef.current = null; busyRef.current = false; onOpen(a); }, 2650);
      return;
    }
    const cam = pos.clone().add(new THREE.Vector3(pos.x * 0.12, 1.15, 3.1));
    focusRef.current = { target: pos.clone(), cam, until: performance.now() + 1150 };
    window.setTimeout(() => { onOpen(a); focusRef.current = null; }, 720);
  };

  const toggleSound = () => {
    sfx.unlock();
    if (sound) {
      setMuted(true);
      audioRef.current?.gain.gain.linearRampToValueAtTime(0, audioRef.current.ctx.currentTime + 0.4);
      const ctx = audioRef.current?.ctx;
      window.setTimeout(() => ctx?.close(), 450);
      audioRef.current = null; setSound(false); return;
    }
    try {
      const ctx = new AudioContext();
      const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; d[i] = last * 3.2; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      src.connect(lp); lp.connect(gain); src.start();
      const hum = ctx.createOscillator(); hum.frequency.value = 50;
      const hg = ctx.createGain(); hg.gain.value = 0.12;
      hum.connect(hg); hg.connect(gain); hum.start();
      gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 1.2);
      audioRef.current = { ctx, gain }; setSound(true); setMuted(false); window.setTimeout(() => sfx.pop(), 60);
    } catch { /* audio unavailable */ }
  };

  const pill = (
    <nav className="room-pill" aria-label="Room controls">
        <button onClick={() => {
            if (mode === "room") document.getElementById("site-content")?.scrollIntoView({ behavior: "smooth" });
            else onModeChange("zooming-out");
          }}>
          {mode === "room" ? "← Back to site" : "← Back"}
        </button>
        <span className="room-pill-sep" />
        <button onClick={toggleSound} aria-label={sound ? "Mute ambience" : "Play room ambience"} title="Room ambience">
          {muted || !sound ? "🔇" : "🔊"}
        </button>
        <span className="room-pill-sep" />
        <button onClick={() => setHelp(h => !h)} aria-label="Help">?</button>
        <span className="room-pill-sep" />
        <span className="room-pill-label">{mode === "room" ? (hoverLabel ?? "The desk") : "My Macintosh"}</span>
      </nav>
  );
  if (ok === false) return <>{fallback}{mode !== "room" && pill}</>;
  if (ok === null) return <div className="room-loading" aria-label="Loading 3D room">🖥️ warming up the CRT…</div>;

  return (
    <div ref={wrapRef} className="room3d"
      onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY }; movedRef.current = false; }}
      onPointerMove={e => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) movedRef.current = true;
        orbit.current.x = THREE.MathUtils.clamp(orbit.current.x + dx * 0.0026, -0.5, 0.5);
        orbit.current.y = THREE.MathUtils.clamp(orbit.current.y + dy * 0.0018, -0.22, 0.35);
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => { drag.current = null; window.setTimeout(() => { movedRef.current = false; }, 60); }}
      onPointerLeave={() => { drag.current = null; hoverRef.current = null; }}>
      <Canvas shadows={!mobile} dpr={mobile ? [1, 1.5] : [1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 3.35, 8.2], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFSoftShadowMap; }}>
        <color attach="background" args={["#8a6f4e"]} />
        <Scene onHover={h => { hoverRef.current = h; onHoverLabel(h ? h.label.replace(/^[^\p{L}\p{N}]+/u, "") : null); }} onPick={handlePick} movedRef={movedRef}
          orbit={orbit} scrollRef={scrollRef} focusRef={focusRef}
          hoverRef={hoverRef} tipRef={tipRef} mobile={mobile}
          modeRef={modeRef} onZoomDone={handleZoomDone} tvRef={tvRef} insertRef={insertRef} muted={muted} />
      </Canvas>

      <div ref={tipRef} className="room-tip" aria-hidden />
      <div className="room-vignette" aria-hidden />

      {pill}

      {help && (
        <div className="room-help" role="dialog" aria-label="How to explore">
          <button className="room-help-x" onClick={() => setHelp(false)} aria-label="Close help">✕</button>
          <h3>Vaibhav&apos;s desk 🖥️</h3>
          <ul>
            <li><b>Hover</b> any object — it glows and tells you its name.</li>
            <li><b>Click the Macintosh</b> — camera zooms into the screen and Vaibhav OS opens full-screen. ← Back (or Esc) zooms out.</li>
            <li><b>Move the mouse</b> — the room parallaxes with you. Drag to look further.</li>
            <li>🎮 Click a <b>cartridge</b> (Snake, Tetris…) — it flies into the console, TV goes static, then that game launches. 📺 TV toggles DVD/static/title. 🎧 Headphones mute/unmute.</li>
            <li>Keyboard → Terminal · Plaques → Achievements · Robot → Research Lab.</li>
          </ul>
          <p className="mono">Ctrl/⌘+K terminal · Esc close window · ↑↑↓↓←→←→BA …</p>
        </div>
      )}
    </div>
  );
}
