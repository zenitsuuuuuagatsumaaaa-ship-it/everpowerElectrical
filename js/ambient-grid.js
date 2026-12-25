/* Ambient background: animated gold HEX grid + dots behind every section.
   Client-chosen design (2026-12-25): honeycomb cells lighting in a slow
   wave, keeping every existing effect — breathing, shine halo, blinking
   nodes, gentle scroll parallax and the left content shade in CSS.
   Pauses when the tab is hidden to save battery/performance. */
/* Everpower Ambient Energy Grid — approved blinking-only edition.
   No dependencies, moving particles, hover effects, or scroll hijacking. */
(() => {
  'use strict';
  const SETTINGS = Object.freeze({
    shineIntensity: 0.20,
    animationSpeed: 0.25,
    gridSpacing: 45,
    breathingAmplitude: 0.7,  // gentle breath, not pulsing
    waveX: 3.5,
    waveY: 2.3,
    shineCycle: 22,   // longer gap between glow wipes
    blinkCycle: 14,   // slower node blinking
    scrollFactor: 0.10,
    maxDpr: 2
  });
  function mount() {
    if (document.querySelector('.everpower-ambient-grid')) return;
    const layer = document.createElement('div');
    layer.className = 'everpower-ambient-grid';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    document.body.prepend(layer);
    const g = canvas.getContext('2d');
    if (!g) return; // Static charcoal fallback.
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let clock = 0, last = 0, scroll = window.scrollY, target = scroll;
    let raf = 0, disposed = false;
    const clamp = v => Math.max(0, Math.min(1, v));
    function draw(time) {
      raf = 0;
      if (disposed || document.hidden) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, SETTINGS.maxDpr);
      const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const reduced = preference.matches;
      const dt = last ? Math.min(0.05, (time-last)/1000) : 0;
      last = time;
      if (!reduced) {
        // 25% is the original preview's normal clock multiplier (1.0).
        clock += dt*(0.4 + SETTINGS.animationSpeed*2.4);
        scroll += (target-scroll)*0.065;
      }
      const t = reduced ? 0 : clock;
      g.fillStyle = '#101113';
      g.fillRect(0, 0, w, h);
      const step = SETTINGS.gridSpacing + Math.sin(t*0.30)*SETTINGS.breathingAmplitude;
      const cycle = (t % SETTINGS.shineCycle)/SETTINGS.shineCycle;
      const envelope = reduced ? 0 : Math.pow(Math.sin(Math.PI*cycle),4)*SETTINGS.shineIntensity;
      const sx = w*0.8, sy = h*0.47, radius = Math.max(130,w*0.43);
      if (envelope > 0) {
        const halo = g.createRadialGradient(sx,sy,0,sx,sy,radius);
        halo.addColorStop(0,`rgba(255,218,136,${envelope*0.18})`);
        halo.addColorStop(0.45,`rgba(255,212,71,${envelope*0.06})`);
        halo.addColorStop(1,'rgba(255,212,71,0)');
        g.fillStyle = halo;
        g.fillRect(0,0,w,h);
      }
      const offset = reduced ? 0 : scroll*SETTINGS.scrollFactor;
      // --- Hex grid (client-chosen) -----------------------------------
      // Same language as the old square grid: faint gold lines, stronger
      // toward the right, halo bloom, breathing size, blinking nodes.
      // Cell radius breathes with the same step value as before.
      const R = step*0.88;                // hexagon radius (~40px, larger cells)
      const dx = R*1.74, dy = R*1.5;      // honeycomb column/row spacing
      const rowBase = Math.floor(offset/dy);
      const remainder = offset-rowBase*dy;
      function dot(x,y,r,color) {
        g.fillStyle = color; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
      }
      function bloom(x,y) {
        return envelope*Math.exp(-((x-sx)**2+(y-sy)**2)/(radius*radius*0.53));
      }
      const cols = Math.ceil(w/dx)+2, rows = Math.ceil(h/dy)+2;
      for (let r=-1;r<rows;r++) for (let c=-1;c<cols;c++) {
        // Honeycomb centre; alternate rows shift by half a column.
        const x = c*dx + (Math.abs(r+rowBase)%2 ? dx/2 : 0);
        const y = r*dy - remainder;
        const logicalR = r+rowBase;
        // Slow brightness wave travelling across the honeycomb.
        const wave = 0.5+0.5*Math.sin(x*0.01+y*0.008-t*0.65); // slow glow wipe
        const k = (0.016+0.056*clamp(x/w))*(0.45+wave) + bloom(x,y)*0.26; // gentler opacity
        // One hexagon outline.
        g.beginPath();
        for (let k2=0;k2<6;k2++) {
          const a = Math.PI/3*k2 + Math.PI/6;
          const px = x+Math.cos(a)*R, py = y+Math.sin(a)*R;
          if (k2) g.lineTo(px,py); else g.moveTo(px,py);
        }
        g.closePath();
        g.strokeStyle = `rgba(255,212,90,${clamp(k)})`;
        g.lineWidth = 0.9;
        g.stroke();
        // Centre node on alternating cells, like the old grid dots.
        if ((c+logicalR)%2===0) dot(x,y,1.1,`rgba(255,218,116,${clamp(k*1.5)})`);
        // Blinking node when the wave crest passes (same blink feel).
        if (!reduced && wave>0.94) {
          const phase = ((t/SETTINGS.blinkCycle+c*0.173+logicalR*0.317)%1+1)%1;
          const pulse = Math.pow(Math.sin(Math.PI*phase),8)*clamp((x/w-0.2)*1.4);
          const a = pulse*0.58;
          if (a>0.025) {
            const light = g.createRadialGradient(x,y,0,x,y,8);
            light.addColorStop(0,`rgba(255,224,145,${a*0.42})`);
            light.addColorStop(1,'rgba(255,212,71,0)');
            g.fillStyle = light; g.fillRect(x-8,y-8,16,16);
            dot(x,y,1.5+pulse*0.5,`rgba(255,235,172,${a})`);
          }
        }
      }
      if (!reduced) schedule();
    }
    function schedule() {
      if (!raf && !disposed && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf=0; last=0; }
    function onScroll() { target=window.scrollY; }
    function onVisibility() { stop(); if (!document.hidden) schedule(); }
    function onPreference() { stop(); schedule(); }
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    document.addEventListener('visibilitychange',onVisibility);
    preference.addEventListener('change',onPreference);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(layer);
    schedule();
    // Optional teardown for single-page applications.
    return () => {
      disposed=true; stop(); observer?.disconnect();
      window.removeEventListener('scroll',onScroll);
      window.removeEventListener('resize',schedule);
      document.removeEventListener('visibilitychange',onVisibility);
      preference.removeEventListener('change',onPreference);
      layer.remove();
    };
  }
  function start() { window.destroyEverpowerAmbientGrid = mount(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
