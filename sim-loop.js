/* Regi · lentes y refri en modo animación (para dejar corriendo en un dispositivo de la expo).
   Carga la web real (index.html?spot=1), abre la simulación y la actúa sola: aparece Regi, "alguien" responde, queda guardado, y vuelve a empezar.
   Ciclo amarrado a la hora del dispositivo: dos pantallas con el mismo link van iguales.
   Uso: lentes-refri.html (window.DEV='lentes,refri': se turnan, una por ciclo). Tecla espacio o doble toque = reiniciar ahora. */
(()=>{
const DEVS=String(window.DEV).split(','), CYCLE=16000;
const which=()=>{ const c=Math.floor((Date.now()-OFF+500)/CYCLE); return {d:DEVS[((c%DEVS.length)+DEVS.length)%DEVS.length], c:Math.floor(c/DEVS.length)}; };
const $=id=>document.getElementById(id);
const F=$('app'), V=$('veil'), TAP=$('tap');
let OFF=0, W=null, E=c=>{ try{ return W.eval(c); }catch(e){ console.warn(e); } }, tms=[], loop=0;
const at=(ms,f)=>tms.push(setTimeout(f,ms));
const q=s=>W&&W.document.querySelector(s);
/* toque visible sobre un botón de la web (el iframe ocupa toda la pantalla: sus coordenadas son las de la página) */
function tap(sel,then){ const b=q(sel); if(!b){ then&&then(); return; } const r=b.getBoundingClientRect();
  TAP.style.left=(r.left+r.width/2)+'px'; TAP.style.top=(r.top+r.height/2)+'px';
  TAP.classList.remove('go'); void TAP.offsetWidth; TAP.classList.add('go');
  setTimeout(()=>{ b.click(); then&&then(); },380); }
const SC={
  lentes(){
    E("if(window.SAVED&&SAVED['Mamá']) SAVED['Mamá']=SAVED['Mamá'].filter(x=>x.src!=='glass')");
    E("simOpen('lentes')");
    /* la cabeza se mueve un poco mientras miras la tienda */
    E(`(()=>{ const r=simRun, t0=performance.now(); const f=t=>{ if(r!==simRun||!phCam) return; const s=(t-t0)/1000; phCam.st.mx=Math.sin(s*.45)*.35; phCam.st.my=Math.sin(s*.31+1)*.18; phCam.draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); })()`);
    /* una vuelta con la voz, la siguiente juntando los dedos (pulsera) */
    at(6200,()=>loop%2?tap('#hudC [data-s="yes"]'):E("simAct.voz&&simAct.voz()"));
  },
  refri(){
    E("simOpen('refri')");
    at(7600,()=>tap('#frN [data-s="yes"]'));
  }
};
function run(){
  tms.forEach(clearTimeout); tms=[]; if(!W) return;
  V.classList.remove('on');
  const w=which(); loop=w.c; SC[w.d]();
  at(CYCLE-1100,()=>V.classList.add('on'));
}
/* el ciclo cae en la misma hora en todas las pantallas */
let nx=0;
function sched(){ clearTimeout(nx); const left=CYCLE-((Date.now()-OFF)%CYCLE); nx=setTimeout(()=>{ run(); sched(); },left); }
function boot(){
  F.onload=()=>{ W=F.contentWindow;
    const st=W.document.createElement('style');
    /* sin título ni botón de la simulación: solo la escena */
    st.textContent='#sim .tn-cap,#simX,.fab,#simBtn{display:none!important}';
    W.document.head.appendChild(st);
    setTimeout(()=>{ E("openYear()");
      setTimeout(()=>{ const left=CYCLE-((Date.now()-OFF)%CYCLE);
        /* si queda poco del ciclo, espera el próximo; si no, parte ya */
        if(left>CYCLE*.75){ run(); } else { V.classList.add('on'); }
        sched(); },900); },900); };
  F.src='index.html?spot=1&r='+Date.now();
}
const now=()=>{ OFF=Date.now()%CYCLE; V.classList.add('on'); setTimeout(()=>{ run(); sched(); },400); };
addEventListener('keydown',e=>{ if(e.code==='Space'){ e.preventDefault(); now(); } });
let lt=0; addEventListener('pointerup',()=>{ const t=Date.now(); if(t-lt<350) now(); lt=t;
  try{ navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{}); }catch(e){}
  const d=document.documentElement; if(!document.fullscreenElement&&d.requestFullscreen) d.requestFullscreen().catch(()=>{}); });
try{ navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{}); }catch(e){}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ try{ navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{}); }catch(e){} sched(); } });
boot();
})();
