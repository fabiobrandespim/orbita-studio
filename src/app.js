(() => {
  "use strict";
  const canvas = document.getElementById("sky");
  const ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const state = { running:true, speed:1, time:0, last:0, sunAngle:0, moonAngle:0, sunRadius:270, moonRadius:220, cycles:0, sunTrail:[], moonTrail:[], lastEvent:-1 };
  const controls = ["showAxes","showRings","showTrails","showLabels"];
  const TAU = Math.PI * 2;
  let width=0,height=0,dpr=1;

  function resize(){
    const rect=canvas.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2);
    width=rect.width;height=rect.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  new ResizeObserver(resize).observe(canvas);
  const center=()=>({x:width/2,y:height/2});
  function point(angle,r){const c=center();return{x:c.x+Math.cos(angle)*r,y:c.y+Math.sin(angle)*r*.72};}
  function drawGrid(c,scale){
    if($("showAxes").checked){ctx.strokeStyle="rgba(133,163,198,.18)";ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(c.x,20);ctx.lineTo(c.x,height-20);ctx.moveTo(20,c.y);ctx.lineTo(width-20,c.y);ctx.stroke();ctx.setLineDash([]);}
    if($("showRings").checked){
      [0.34,0.52,0.72,0.92].forEach((f,i)=>{ctx.beginPath();ctx.ellipse(c.x,c.y,scale*f,scale*f*.72,0,0,TAU);ctx.strokeStyle=i===3?"rgba(201,170,112,.34)":"rgba(124,155,190,.22)";ctx.lineWidth=1;ctx.stroke();});
      if($("showLabels").checked){ctx.fillStyle="#7489a3";ctx.font="9px 'DM Mono'";ctx.fillText("ANEL 01",c.x+scale*.35,c.y-5);ctx.fillText("ANEL 02",c.x+scale*.53,c.y-5);ctx.fillText("ANEL 03",c.x+scale*.73,c.y-5);}
    }
  }
  function glow(x,y,r,color,blur){ctx.save();ctx.shadowBlur=blur;ctx.shadowColor=color;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();}
  function trail(points,color){if(points.length<2)return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();}
  function draw(){
    ctx.clearRect(0,0,width,height);const c=center(),scale=Math.min(width,height)*.43;
    const maxR=scale*.92;drawGrid(c,scale);
    const sr=Math.min(state.sunRadius/340*maxR,maxR),mr=Math.min(state.moonRadius/340*maxR,maxR);
    const sun=point(state.sunAngle,sr),moon=point(state.moonAngle,mr);
    if($("showTrails").checked){trail(state.sunTrail,"rgba(246,196,99,.36)");trail(state.moonTrail,"rgba(175,207,245,.35)");}
    // The model paths are schematic and intentionally independent.
    ctx.beginPath();ctx.ellipse(c.x,c.y,sr,sr*.72,0,0,TAU);ctx.strokeStyle="rgba(241,190,91,.23)";ctx.setLineDash([2,7]);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.ellipse(c.x,c.y,mr,mr*.72,0,0,TAU);ctx.strokeStyle="rgba(177,205,239,.2)";ctx.setLineDash([2,7]);ctx.stroke();ctx.setLineDash([]);
    // center marker
    ctx.beginPath();ctx.arc(c.x,c.y,3,0,TAU);ctx.fillStyle="#7f94ad";ctx.fill();
    glow(sun.x,sun.y,7,"#f6c568",24);glow(moon.x,moon.y,6,"#dceaff",17);
    ctx.beginPath();ctx.arc(sun.x,sun.y,12,0,TAU);ctx.strokeStyle="rgba(246,197,104,.55)";ctx.stroke();
    ctx.beginPath();ctx.arc(moon.x,moon.y,10,0,TAU);ctx.strokeStyle="rgba(210,229,255,.45)";ctx.stroke();
    if($("showLabels").checked){ctx.font="10px 'DM Mono'";ctx.fillStyle="#f1c66e";ctx.fillText("SOL",sun.x+13,sun.y-11);ctx.fillStyle="#d1e2f8";ctx.fillText("LUA",moon.x+13,moon.y-10);}
    const dist=Math.hypot(sun.x-moon.x,sun.y-moon.y);
    $("sunCoords").innerHTML=`${norm(state.sunAngle*180/Math.PI).toFixed(1)}° <small>/ ${state.sunRadius} u</small>`;
    $("moonCoords").innerHTML=`${norm(state.moonAngle*180/Math.PI).toFixed(1)}° <small>/ ${state.moonRadius} u</small>`;
    $("alignment").innerHTML=`${(dist/scale*100).toFixed(1)} <small>u*</small>`;
    $("alignmentNote").textContent=dist<scale*.045?"Alinhamento visual próximo":"Distância visual entre os corpos";
    $("cycles").textContent=String(state.cycles).padStart(2,"0");
    $("cycleLabel").textContent=`CICLO ${String(state.cycles+1).padStart(3,"0")}`;
    if(dist<scale*.045 && state.lastEvent!==state.cycles){state.lastEvent=state.cycles;addEvent("Alinhamento visual detectado","Os marcadores se aproximaram no plano da simulação.");}
  }
  function norm(deg){return ((deg%360)+360)%360;}
  function addEvent(title,detail){const log=$("eventLog");const empty=log.querySelector(".empty-event");if(empty)empty.remove();const row=document.createElement("div");row.className="event-item";const t=document.createElement("time");t.textContent=clockFmt(state.time);const d=document.createElement("span");d.innerHTML=`<b>${title}</b> — ${detail}`;row.append(t,d);log.prepend(row);while(log.children.length>6)log.lastChild.remove();}
  function clockFmt(s){const m=Math.floor(s/60),sec=Math.floor(s%60);return `${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;}
  function updateUI(){ $("elapsed").textContent=clockFmt(state.time);$("runStatus").textContent=state.running?"EM EXECUÇÃO":"PAUSADO";$("playIcon").textContent=state.running?"Ⅱ":"▶";$("playBtn").setAttribute("aria-label",state.running?"Pausar simulação":"Iniciar simulação");}
  function frame(ts){if(!state.last)state.last=ts;const dt=Math.min((ts-state.last)/1000,.05);state.last=ts;if(state.running){state.time+=dt*state.speed;state.sunAngle+=dt*.34*state.speed;state.moonAngle+=dt*.29*state.speed;if(state.sunAngle>=TAU){state.sunAngle%=TAU;state.cycles++;addEvent("Novo ciclo solar","Uma volta completa foi concluída.");}const pathScale=Math.min(width,height)*.43;state.sunTrail.push(point(state.sunAngle,Math.min(state.sunRadius/340*pathScale,pathScale*.92)));state.moonTrail.push(point(state.moonAngle,Math.min(state.moonRadius/340*pathScale,pathScale*.92)));if(state.sunTrail.length>90)state.sunTrail.shift();if(state.moonTrail.length>90)state.moonTrail.shift();}
    draw();updateUI();requestAnimationFrame(frame);}
  $("playBtn").addEventListener("click",()=>{state.running=!state.running;addEvent(state.running?"Simulação retomada":"Simulação pausada","Controle manual.");});
  $("restartBtn").addEventListener("click",()=>{state.time=0;state.sunAngle=0;state.moonAngle=0;state.cycles=0;state.sunTrail=[];state.moonTrail=[];state.lastEvent=-1;addEvent("Simulação reiniciada","Parâmetros mantidos.");});
  $("speed").addEventListener("change",e=>{state.speed=Number(e.target.value);addEvent("Velocidade alterada",`Fator ${state.speed}×.`);});
  $("sunRadius").addEventListener("input",e=>{state.sunRadius=Number(e.target.value);$("sunRadiusValue").textContent=`${state.sunRadius} u`;});
  $("moonRadius").addEventListener("input",e=>{state.moonRadius=Number(e.target.value);$("moonRadiusValue").textContent=`${state.moonRadius} u`;});
  controls.forEach(id=>$(id).addEventListener("change",draw));
  $("clearLog").addEventListener("click",()=>{$("eventLog").innerHTML='<div class="empty-event"><span>✧</span><p>Aguardando eventos da simulação…</p></div>';});
  window.addEventListener("keydown",e=>{if(e.code==="Space"&&!["INPUT","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();$("playBtn").click();}});
  function realClock(){$("clock").textContent=new Date().toLocaleTimeString("pt-BR",{hour12:false});}
  realClock();setInterval(realClock,1000);resize();addEvent("Sistema inicializado","Modelo geométrico pronto para exploração.");requestAnimationFrame(frame);
})();