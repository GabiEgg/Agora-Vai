/* ============================== EFEITOS DE AFINIDADE ==============================
   Experimental. O fundo do site muda conforme a afinidade do agente aberto na aba Fichas:
   Sangue (oceano vermelho invertido no topo, o símbolo jorrando sangue para cima), Morte (rastros de
   lodo saindo dos cantos e formando a espiral), Conhecimento (frases da Ordem em sigilos subindo e o
   símbolo com sigilos que mudam) e Energia (chama roxa com o símbolo, tempestade de raios neon e as
   Peripécias do Anfitrião). Cada agente liga ou desliga os efeitos no Dossiê. Com "reduzir movimento"
   no sistema, desenha um quadro parado. */
const FX_ELEM=['sangue','morte','conhecimento','energia'];
/* Símbolos redesenhados em vetor (coordenadas das imagens de referência). */
const FX_SIMB={
  sangue:{vb:[0,0,2000,2000],fill:true,d:['M898 1640 L896 420 L905 340 L918 400 L935 315 L950 380 L968 320 L985 390 L1010 340 L1012 1640 Z','M330 1112 L505 1012 L1450 1004 L1655 1130 L1575 1146 L360 1158 Z','M335 1522 L1640 1466 L1452 1618 L1180 1660 L392 1652 Z'],ponta:[953,330]},
  morte:{vb:[0,0,2000,2000],w:40,d:['M1150 395 A465 465 0 1 0 1426 583','M1180 560 A335 335 0 1 0 1390 830','M1005 755 L1015 1300','M1012 762 C1180 735 1300 830 1295 960 C1290 1090 1170 1160 1018 1150','M955 880 C905 905 905 1010 960 1040','M1205 75 L1195 450','M395 385 L775 770','M890 1260 L595 1555','M1005 1300 L1035 1935','M1085 1335 L1300 1660'],centro:[1045,880]},
  energia:{vb:[0,0,447,447],w:12,d:['M246 48 L148 135 L204 197','M222 98 L229 192','M85 168 C140 205 172 268 215 385','M215 385 C256 292 292 215 345 168','M152 245 C122 266 102 300 74 304','M280 245 C310 266 330 300 358 304','M160 254 C185 203 247 203 270 254','M218 205 L218 330'],centro:[215,230]}};
/* Frases para os sigilos subindo (Conhecimento). Mais de 100, para nunca repetir na mesma tela. */
const FX_FRASES=['Saber tudo é perder tudo','O Outro Lado observa','A Ordem protege a realidade','Não leia em voz alta','O Paranormal não pode ser compreendido','Toda verdade tem um preço','A Membrana está fina aqui','Quem lembra sofre','O medo é a porta','Nada morre de verdade','O sangue lembra','A morte é só uma espiral','A energia não obedece','O conhecimento devora','Feche os olhos e conte até dez','Não olhe para trás','O ritual exige um custo','Cada sigilo é uma ferida','Ninguém volta igual','A realidade é frágil','O Outro Lado tem fome','Esqueça este nome','Proteja quem não sabe','A Ordem nunca dorme','Verdades queimam','O silêncio também ensina','Há algo atrás da porta','Não confie no reflexo','O tempo aqui é lodo','Toda chama quer mais','O caos sorri para você','A dor é uma língua','Leia uma vez e esqueça','A curiosidade cobra juros','Existem livros que leem você','A espiral sempre volta','O vazio também escuta','Cuidado com o que você sabe','Um agente nunca está sozinho','A memória mente','O papel guarda segredos','Quem entende enlouquece','Não aceite o convite','O sangue chama sangue','A lâmpada vai piscar','Nem todo grito é humano','A Ordem lembra por você','Há sigilos na sua pele','O desconhecido tem nome','Não diga o nome dele','A morte tem paciência','O que foi visto não volta','O medo alimenta a Membrana','Todo arquivo é uma ameaça','Queime depois de ler','A verdade não cabe aqui','O conhecimento tem dono','Cada pergunta abre uma fresta','A energia muda de ideia','Nada é por acaso','Tudo é por acaso','O Anfitrião está rindo','O relógio parou de novo','Sobreviva primeiro entenda depois','A sala tem uma porta a mais','Alguém escreveu isso antes','A tinta ainda está fresca','Os olhos do quadro se moveram','A criatura aprende','O ocultista paga sempre','A Ordem precisa de você','Seja discreto','Não existem coincidências','O lodo cobre tudo','O coração bate fora do peito','A pele lembra das marcas','Ouça a estática','Siga o sigilo','O livro está aberto','Não durma nesta casa','A cidade esconde portas','Toda missão deixa cicatrizes','Seu nome está na lista','Quem procura encontra','Quem encontra se perde','O que você leu leu você','A realidade pede socorro','A sombra chegou primeiro','O som veio de dentro','O espelho não reflete você','Sangue derramado não volta','A luz está mentindo','O elemento escolhe você','O Medo é absoluto','Ninguém sai do Outro Lado','A cada ritual um pouco menos de você','O ar ficou pesado','Desligue o rádio','Os sigilos estão mudando','Isso não estava aqui antes','Mantenha a calma agente','Conhecer é ser conhecido','A Ordem exige silêncio','O que é escrito acontece','Cuidado com a próxima página','A resposta está no ritual','O arquivo foi selado','Respire e lembre do protocolo','Você já esteve aqui','O fim é uma ilusão','A porta está aberta agora'];
const FX={atual:null,raf:0,cv:null,ctx:null,raiz:null,W:0,H:0,dpr:1,t0:0,est:null,parado:false,sprite:null,spriteCor:null};
const fxReduzido=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxElemento(){if(S.view!=='ficha')return null;const f=F();if(!f||f.fxOff)return null;return FX_ELEM.includes(f.afinidade)?f.afinidade:null}
function fxCorEnergia(){const f=F();return (f&&/^#[0-9a-f]{6}$/i.test(f.corEnergia||''))?f.corEnergia:'#a855f7'}

/* Chamado depois de cada render: tema, camada do fundo, peripécias e notas. */
function fxDepoisRender(){
  const e=fxElemento();const b=document.body;
  if((b.dataset.elem||'')!==(e||''))b.dataset.elem=e||'';
  if(e==='energia')b.style.setProperty('--fx-energia',fxCorEnergia());else b.style.removeProperty('--fx-energia');
  mtAplicarTema(e==='morte'?mtT():null);
  if(e!==FX.atual){fxParar();if(e)fxIniciar(e)}
  periAplicar();
}
function fxCamada(){
  if(FX.raiz)return;const d=document.createElement('div');d.id='fx';d.setAttribute('aria-hidden','true');
  const cv=document.createElement('canvas');d.appendChild(cv);document.body.prepend(d);
  FX.raiz=d;FX.cv=cv;FX.ctx=cv.getContext('2d');
  window.addEventListener('resize',()=>{if(FX.atual){fxTamanho();if(FX.parado)fxQuadro(performance.now())}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&FX.atual&&!FX.parado&&!FX.raf)FX.raf=requestAnimationFrame(fxLoop)});
}
/* Modo leve: celular/tablet (toque) ou aparelho que não acompanha. Resolução 1x, 30 quadros/s e menos partículas. */
FX.leve=(()=>{try{return matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700}catch(e){return false}})();
function fxTamanho(){FX.cache={};FX.dpr=FX.leve?1:Math.min(1.5,window.devicePixelRatio||1);FX.W=document.documentElement.clientWidth||innerWidth;FX.H=document.documentElement.clientHeight||innerHeight;FX.cv.width=Math.round(FX.W*FX.dpr);FX.cv.height=Math.round(FX.H*FX.dpr);FX.cv.style.width=FX.W+'px';FX.cv.style.height=FX.H+'px';FX.ctx.setTransform(FX.dpr,0,0,FX.dpr,0,0)}
function fxIniciar(e){fxCamada();FX.atual=e;FX.raiz.style.display='';fxTamanho();FX.t0=performance.now();FX.est={};FX.parado=fxReduzido();
  const ini={sangue:sgIni,morte:mtIni,conhecimento:cnIni,energia:enIni}[e];ini&&ini(FX.est);
  if(FX.parado){for(let i=0;i<90;i++)fxQuadro(FX.t0+i*33)}else FX.raf=requestAnimationFrame(fxLoop)}
function fxParar(){cancelAnimationFrame(FX.raf);FX.raf=0;FX.atual=null;FX.est=null;if(FX.raiz){FX.ctx.clearRect(0,0,FX.W,FX.H);FX.raiz.style.display='none'}}
function fxLoop(now){FX.raf=0;if(!FX.atual)return;if(document.hidden)return;
  if(FX.leve&&now-(FX.ultQ||0)<31){FX.raf=requestAnimationFrame(fxLoop);return}FX.ultQ=now;
  const c0=performance.now();fxQuadro(now);const custo=performance.now()-c0;
  /* Se o quadro custa caro de forma constante, passa sozinho para o modo leve. */
  FX.custo=FX.custo==null?custo:FX.custo*.95+custo*.05;if(!FX.leve&&FX.custo>12&&now-FX.t0>3000){FX.leve=true;fxTamanho()}
  FX.raf=requestAnimationFrame(fxLoop)}
/* Camada pré-desenhada (fundo, vinheta, símbolo parado): refeita só quando a tela muda de tamanho. */
function fxCamadaFixa(nome,W,H,desenhar){FX.cache=FX.cache||{};let c=FX.cache[nome];if(c)return c;
  c=document.createElement('canvas');c.width=Math.round(W*FX.dpr);c.height=Math.round(H*FX.dpr);const x=c.getContext('2d');x.setTransform(FX.dpr,0,0,FX.dpr,0,0);desenhar(x,W,H);FX.cache[nome]=c;return c}
const fxPor=(ctx,c,W,H)=>ctx.drawImage(c,0,0,W,H);
function fxQuadro(now){const t=(now-FX.t0)/1000;const dt=Math.min(.05,t-(FX.est._t??t));FX.est._t=t;
  ({sangue:sgQuadro,morte:mtQuadro,conhecimento:cnQuadro,energia:enQuadro})[FX.atual](FX.ctx,FX.W,FX.H,t,dt,FX.est)}
/* Desenha um símbolo vetorial centrado em (cx,cy) com altura h. */
function fxSimbolo(ctx,nome,cx,cy,h,estilo){const s=FX_SIMB[nome];const [x0,y0,w0,h0]=s.vb;const k=h/h0;
  ctx.save();ctx.translate(cx-w0*k/2,cy-h0*k/2);ctx.scale(k,k);
  const ps=s._p||(s._p=s.d.map(d=>new Path2D(d)));
  ps.forEach(p=>{if(s.fill){ctx.fillStyle=estilo.fill;ctx.fill(p);if(estilo.stroke){ctx.strokeStyle=estilo.stroke;ctx.lineWidth=estilo.lw/k;ctx.stroke(p)}}
    else{ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=estilo.stroke;ctx.lineWidth=(estilo.lw||s.w);ctx.stroke(p)}});
  ctx.restore();return {x:cx-w0*k/2,y:cy-h0*k/2,k}}
const rnd2=(a,b)=>a+Math.random()*(b-a);

/* ---------------- Sangue ---------------- */
function sgIni(E){E.gotas=[];E.respingos=[]}
function sgSuperficie(x,t,H){const L=H*.22;return L+24*Math.sin(x*.011+t*1.9)+14*Math.sin(x*.029-t*3.1)+7*Math.sin(x*.07+t*5.3)+26*Math.pow(Math.abs(Math.sin(x*.017+t*1.4)),3)}
function sgQuadro(ctx,W,H,t,dt,E){
  /* fundo e símbolo (embaixo, ponta para cima) ficam numa camada pré-desenhada */
  const hS=Math.min(H*.42,W*.55);const cy=H-hS*.42;let sb;
  fxPor(ctx,fxCamadaFixa('sgBase',W,H,(x)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0204');g.addColorStop(1,'#0c0102');x.fillStyle=g;x.fillRect(0,0,W,H);
    E._sb=fxSimbolo(x,'sangue',W/2,cy,hS,{fill:'#4a070d',stroke:'#a3111e',lw:2})}),W,H);sb=E._sb;
  const px=sb.x+FX_SIMB.sangue.ponta[0]*sb.k,py=sb.y+FX_SIMB.sangue.ponta[1]*sb.k;
  /* jorro: gotas sobem acelerando em direção ao oceano */
  const pulso=1+Math.max(0,Math.sin(t*3.2))*1.6;const n=Math.round(dt*(FX.leve?100:150)*pulso);for(let i=0;i<n;i++)E.gotas.push({x:px+rnd2(-5,5),y:py,vx:rnd2(-70,70),vy:rnd2(-520,-300)*pulso*.8,r:rnd2(1.8,5.5)});
  ctx.strokeStyle='rgba(150,10,22,.55)';ctx.lineWidth=6+3*pulso;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.sin(t*7)*3,py-60*pulso);ctx.stroke();
  ctx.fillStyle='#b3121f';ctx.beginPath();
  E.gotas=E.gotas.filter(p=>{p.vy-=220*dt;p.vx*=.995;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y<H*.5){const s=sgSuperficie(p.x,t,H);if(p.y<=s){if(Math.random()<.35)E.respingos.push({x:p.x,y:s,r:2,v:1});return false}}
    ctx.moveTo(p.x+p.r*.8,p.y);ctx.ellipse(p.x,p.y,p.r*.8,p.r*1.6,0,0,7);return true});
  ctx.fill();
  /* oceano invertido: três camadas de ondas violentas penduradas no topo */
  [[.55,'#3d0309',0,1],[.75,'#6b0711',22,1.35],[.95,'#8f0c18',40,1.8]].forEach(([a,cor,off,vel])=>{ctx.globalAlpha=a;ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(0,0);
    const passo=FX.leve?14:8;for(let x=0;x<=W+passo;x+=passo)ctx.lineTo(x,sgSuperficie(x+off*7,t*vel,H)-off);ctx.lineTo(W,0);ctx.closePath();ctx.fill()});
  ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(255,90,100,.35)';ctx.lineWidth=2;
  E.respingos=E.respingos.filter(r=>{r.r+=60*dt;r.v-=1.6*dt;if(r.v<=0)return false;ctx.globalAlpha=r.v;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*.3,0,0,7);ctx.stroke();return true});
  ctx.globalAlpha=1;
  fxPor(ctx,fxCamadaFixa('sgVinheta',W,H,(x)=>{const v=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=v;x.fillRect(0,0,W,H)}),W,H);
}

/* ---------------- Morte ---------------- */
function mtIni(E){E.rastros=[];for(let i=0;i<6;i++)E.rastros.push(mtNovo(i,-i*1.6))}
function mtNovo(i,atraso){const cantos=[[0,0],[1,0],[1,1],[0,1],[.5,0],[.5,1]];const c=cantos[i%cantos.length];
  return {i,cx:c[0],cy:c[1],p:0,atraso:atraso||0,vel:rnd2(.055,.085),larg:rnd2(14,26),fase:Math.random()*10,giro:rnd2(1.6,2.4)*Math.PI,vida:1}}
function mtPonto(r,s,W,H,t){const cx=W/2,cy=H/2;const x0=r.cx*W,y0=r.cy*H;const a0=Math.atan2(y0-cy,x0-cx);const R0=Math.hypot(x0-cx,y0-cy);
  const R=R0*Math.pow(1-s,1.15)+Math.min(W,H)*.06;const a=a0+s*r.giro;const w=Math.sin(s*14+r.fase+t*.8)*8*(1-s);
  return [cx+Math.cos(a)*(R+w),cy+Math.sin(a)*(R+w)]}
function mtQuadro(ctx,W,H,t,dt,E){
  const g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#2a2a2a');g.addColorStop(1,'#060606');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  E.rastros.forEach((r,k)=>{if(r.atraso<0){r.atraso+=dt;return}
    if(r.p<1)r.p=Math.min(1,r.p+r.vel*dt);else{r.vida-=dt*.25;if(r.vida<=0){E.rastros[k]=mtNovo(r.i);return}}
    const N=Math.max(2,Math.round(r.p*(FX.leve?60:120)));ctx.globalAlpha=Math.max(0,r.vida);
    for(let pass=0;pass<2;pass++){ctx.beginPath();for(let j=0;j<=N;j++){const s=j/(FX.leve?60:120);const [x,y]=mtPonto(r,s,W,H,t);if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
      ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=pass?'rgba(90,90,90,.35)':'#000';ctx.lineWidth=pass?r.larg*.18:r.larg;if(pass)ctx.setLineDash([2,14]);ctx.stroke();ctx.setLineDash([])}
    /* gotas de lodo escorrendo da cabeça do rastro */
    if(r.p<1){const [hx,hy]=mtPonto(r,r.p,W,H,t);ctx.fillStyle='#000';ctx.beginPath();ctx.arc(hx,hy,r.larg*.75,0,7);ctx.fill();
      for(let d=1;d<4;d++){const [x,y]=mtPonto(r,Math.max(0,r.p-d*.04),W,H,t);ctx.beginPath();ctx.ellipse(x,y+r.larg*.6+Math.sin(t*2+d)*4,r.larg*.18,r.larg*.4,0,0,7);ctx.fill()}}
    ctx.globalAlpha=1});
  const hS=Math.min(W,H)*.5;const simb=fxCamadaFixa('mtSimb',W,H,(x)=>{x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=18;fxSimbolo(x,'morte',W/2,H/2,hS,{stroke:'#000',lw:58});x.shadowBlur=0;fxSimbolo(x,'morte',W/2,H/2,hS,{stroke:'#5a5a5a',lw:12})});
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(Math.sin(t*.25)*.06);ctx.translate(-W/2,-H/2);fxPor(ctx,simb,W,H);ctx.restore();
}

/* ---------------- Morte: cor do tema (preto → verde floresta) e o símbolo nas Notas ---------------- */
const mtT=()=>{const f=F();const v=f?+f.corMorte||0:0;return Math.max(0,Math.min(1,v))};
/* O anel muda só a cor do texto das perícias e dos itens (o fundo continua preto). */
const MT_DE=[236,236,236],MT_ATE=[63,170,85];
const mtCor=t=>'#'+MT_DE.map((v,i)=>Math.round(v+(MT_ATE[i]-v)*t).toString(16).padStart(2,'0')).join('');
const MT_PRETO=[8,8,8],MT_VERDE=[34,110,52];
const MT_BRANCO=[240,240,240];
/* Gradiente: preto (esquerda) → verde floresta (meio) → branco (direita). */
const mtGradCor=p=>{const [a,b,q]=p<=.5?[MT_PRETO,MT_VERDE,p*2]:[MT_VERDE,MT_BRANCO,(p-.5)*2];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*q).toString(16).padStart(2,'0')).join('')};
const mtHex=()=>{const f=F();return f&&/^#[0-9a-f]{6}$/i.test(f.corMorteHex||'')?f.corMorteHex:null};
function mtAplicarTema(t){const b=document.body;const hx=t!=null?mtHex():null;if(hx){b.style.setProperty('--mt-texto',hx);return}
  if(t==null||t<=0){b.style.removeProperty('--mt-texto');return}b.style.setProperty('--mt-texto',mtCor(t))}
/* Glifos ao redor do anel (desenho próprio, no estilo dos sigilos). */
const MT_GLIFOS=['M-30 -40 L30 -40 M0 -40 L0 40 M-25 10 L25 10','M-30 -30 C30 -50 30 10 -20 0 L30 40','M0 -45 L-30 30 L30 30 Z M0 0 L0 30','M-30 -40 L-30 40 M-30 0 C10 -30 40 0 10 30',
  'M-30 -35 L30 -35 L-30 35 L30 35','M0 -45 C-40 -20 40 20 0 45 M-30 0 L30 0','M-25 -40 L25 -40 M-25 40 L25 40 M0 -40 C-30 0 30 0 0 40','M-35 20 C-20 -40 20 -40 35 20 M0 -20 L0 40',
  'M-30 -40 L0 0 L30 -40 M0 0 L0 40','M-20 -40 C40 -40 40 0 -20 0 C40 0 40 40 -20 40 M-20 -40 L-20 40','M-35 -10 L35 -10 M-20 -40 L-20 40 M20 -40 L20 40','M0 -40 A35 35 0 1 1 -1 -40 M0 -40 L0 40',
  'M-30 40 L0 -40 L30 40 M-18 10 L18 10','M-30 -40 C-30 40 30 40 30 -40','M-35 0 L35 0 M0 -40 L-25 0 L0 40 L25 0 Z','M-25 -40 L25 -10 L-25 20 L25 45'];
function mtDialHtml(f){const t=mtT();const ang=t*2*Math.PI;const R=930;const kx=1000+Math.sin(ang)*R,ky=1000-Math.cos(ang)*R;
  const circ=2*Math.PI*R;const glifos=MT_GLIFOS.map((d,i)=>{const a=i/MT_GLIFOS.length*360;return `<path d="${d}" transform="rotate(${a} 1000 1000) translate(1000 ${1000-845}) scale(1.35)"/>`}).join('');
  const simb=FX_SIMB.morte.d.map(d=>`<path d="${d}"/>`).join('');
  return `<figure class="mt-dial" data-mt-dial><svg viewBox="-60 -60 2120 2120" role="img" aria-label="Símbolo de Morte">
   <g class="mt-traco" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="1000" cy="1000" r="${R}" stroke-width="22"/><circle cx="1000" cy="1000" r="760" stroke-width="22"/>
    <g stroke-width="11">${glifos}</g>
    <g stroke-width="40" transform="translate(1000 1000) scale(.72) translate(-1045 -1005)">${simb}</g></g>
   <circle class="mt-prog" cx="1000" cy="1000" r="${R}" fill="none" stroke-width="30" stroke-dasharray="${circ*t} ${circ}" transform="rotate(-90 1000 1000)"/>
   <circle class="mt-centro" cx="1000" cy="1000" r="640" data-act="mtGrad" tabindex="0" role="button" aria-label="Abrir o gradiente de cor (preto, verde floresta e branco)" aria-expanded="${!!S._mtGrad}"><title>Clique para escolher a cor no gradiente</title></circle>
   <circle class="mt-bola" cx="${kx}" cy="${ky}" r="62" tabindex="0" role="slider" aria-label="Cor do texto das perícias e itens: até verde floresta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t*100)}"/></svg>
   ${S._mtGrad?mtGradHtml():''}
   <figcaption>Gire a bolinha pelo círculo: uma volta completa deixa o texto das perícias e dos itens verde floresta. <b data-mt-pct>${Math.round(t*100)}%</b>${t>0||mtHex()?' <button class="btn sm ghost" data-act="mtZerar">Voltar à cor normal</button>':''} Clique no meio do símbolo para o gradiente.</figcaption></figure>`}
function mtGradHtml(){const f=F();const p=f&&f.corMorteGrad!=null?+f.corMorteGrad:mtT();const cor=mtHex()||mtGradCor(p);
  return `<div class="mt-grad"><div class="mt-grad-barra" data-mt-barra role="slider" tabindex="0" aria-label="Gradiente de preto, verde floresta e branco" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><span class="mt-grad-marca" style="left:${p*100}%"></span></div>
    <div class="mt-grad-pe"><span>Preto</span><span class="mt-grad-meio">Verde floresta</span><span>Branco</span></div><div class="mt-grad-pe" style="justify-content:center"><span class="mt-grad-amostra" style="background:${cor}"></span><code data-mt-hex>${cor}</code></div></div>`}
function mtAtualizarDial(t){const fig=document.querySelector('[data-mt-dial]');if(!fig)return;const R=930,ang=t*2*Math.PI;const bola=fig.querySelector('.mt-bola');
  bola.setAttribute('cx',1000+Math.sin(ang)*R);bola.setAttribute('cy',1000-Math.cos(ang)*R);bola.setAttribute('aria-valuenow',Math.round(t*100));
  fig.querySelector('.mt-prog').setAttribute('stroke-dasharray',`${2*Math.PI*R*t} ${2*Math.PI*R}`);const pc=fig.querySelector('[data-mt-pct]');if(pc)pc.textContent=Math.round(t*100)+'%'}
function mtDefinir(t,salvar){const f=F();if(!f||(f._alheia&&!f._mestre))return;delete f.corMorteHex;delete f.corMorteGrad;f.corMorte=Math.max(0,Math.min(1,t));mtAplicarTema(f.corMorte);mtAtualizarDial(f.corMorte);if(salvar){saveF(f);render()}}
let _mtArr=null;
function mtAngulo(svg,e){const r=svg.getBoundingClientRect();const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);let a=Math.atan2(x,-y)/(2*Math.PI);return a<0?a+1:a}
document.addEventListener('pointerdown',e=>{const svg=e.target.closest&&e.target.closest('[data-mt-dial] svg');if(!svg)return;
  /* Arrasta a partir da bolinha ou do anel; o valor acumula a volta (não pula de 100% para 0%). */
  const a=mtAngulo(svg,e);const t=mtT();if(!e.target.classList.contains('mt-bola')){const rc=svg.getBoundingClientRect();const raio=Math.hypot(e.clientX-(rc.left+rc.width/2),e.clientY-(rc.top+rc.height/2))/(rc.width/2);if(raio<.74)return;
    const d=Math.abs(a-(t%1));if(Math.min(d,1-d)>.12&&!(t>=.999&&a<.12))return}
  e.preventDefault();svg.setPointerCapture&&svg.setPointerCapture(e.pointerId);_mtArr={svg,ult:a,t}});
document.addEventListener('pointermove',e=>{if(!_mtArr)return;const a=mtAngulo(_mtArr.svg,e);let d=a-_mtArr.ult;if(d>.5)d-=1;if(d<-.5)d+=1;_mtArr.ult=a;_mtArr.t=Math.max(0,Math.min(1,_mtArr.t+d));mtDefinir(_mtArr.t,false)});
document.addEventListener('pointerup',()=>{if(!_mtArr)return;const t=_mtArr.t;_mtArr=null;mtDefinir(t,true)});
document.addEventListener('keydown',e=>{if(!(e.target.classList&&e.target.classList.contains('mt-bola')))return;const st={ArrowRight:.02,ArrowUp:.02,ArrowLeft:-.02,ArrowDown:-.02,Home:-1,End:1}[e.key];if(st==null)return;e.preventDefault();mtDefinir(mtT()+st,true);setTimeout(()=>{const b=document.querySelector('.mt-bola');b&&b.focus()},0)});
document.addEventListener('click',e=>{if(e.target.closest('[data-act="mtZerar"]')){const f=F();if(f){delete f.corMorteHex;delete f.corMorteGrad}mtDefinir(0,true);return}
  if(e.target.closest('[data-act="mtGrad"]')){S._mtGrad=!S._mtGrad;render()}});
/* Gradiente (clicar no meio do símbolo): escolhe a cor exata entre preto e verde floresta; a bolinha acompanha. */
let _mtBarra=null;
function mtGradPor(barra,clientX,salvar){const r=barra.getBoundingClientRect();const p=Math.max(0,Math.min(1,(clientX-r.left)/r.width));const f=F();if(!f||(f._alheia&&!f._mestre))return;
  f.corMorteGrad=p;f.corMorteHex=mtGradCor(p);f.corMorte=p;mtAplicarTema(p);mtAtualizarDial(p);
  const m=barra.querySelector('.mt-grad-marca');if(m)m.style.left=(p*100)+'%';barra.setAttribute('aria-valuenow',Math.round(p*100));
  const a=document.querySelector('.mt-grad-amostra');if(a)a.style.background=f.corMorteHex;const c=document.querySelector('[data-mt-hex]');if(c)c.textContent=f.corMorteHex;
  if(salvar)saveF(f)}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-mt-barra]');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);_mtBarra=b;mtGradPor(b,e.clientX,false)});
document.addEventListener('pointermove',e=>{if(_mtBarra)mtGradPor(_mtBarra,e.clientX,false)});
document.addEventListener('pointerup',e=>{if(!_mtBarra)return;const b=_mtBarra;_mtBarra=null;mtGradPor(b,e.clientX,true)});
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('[data-mt-barra]');if(b){const st={ArrowRight:.02,ArrowLeft:-.02,ArrowUp:.02,ArrowDown:-.02}[e.key];if(st==null)return;e.preventDefault();
    const f=F();const p=Math.max(0,Math.min(1,(f&&f.corMorteGrad!=null?+f.corMorteGrad:mtT())+st));const r=b.getBoundingClientRect();mtGradPor(b,r.left+p*r.width,true);return}
  if(e.target.classList&&e.target.classList.contains('mt-centro')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();S._mtGrad=!S._mtGrad;render()}});

/* ---------------- Conhecimento ---------------- */
const SIG_ORD='ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!:;';
function sigSprite(cor){if(FX.sprite&&FX.spriteCor===cor)return FX.sprite;const img=FX._img;if(!img||!img.complete||!img.naturalWidth)return null;
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=cor;x.fillRect(0,0,c.width,c.height);
  FX.sprite=c;FX.spriteCor=cor;return c}
function sigDesenhar(ctx,sp,i,x,y,s){if(i<0||!sp)return;const C=sp.height;ctx.drawImage(sp,i*C,0,C,C,x-s/2,y-s/2,s,s)}
/* Folha com os sigilos já brilhando (cada um numa célula com margem): desenhar não custa um shadowBlur por quadro. */
function sigSpriteBrilho(sp,cor){if(FX.spriteB&&FX.spriteBCor===cor)return FX.spriteB;const C=sp.height,n=Math.round(sp.width/C),p=Math.round(C*.35),T=C+2*p;
  const c=document.createElement('canvas');c.width=n*T;c.height=T;const x=c.getContext('2d');x.shadowColor=cor;x.shadowBlur=C*.28;
  for(let i=0;i<n;i++)x.drawImage(sp,i*C,0,C,C,i*T+p,p,C,C);FX.spriteB=c;FX.spriteBCor=cor;FX.spriteBM=T/C;return c}
function sigDesenharB(ctx,spB,i,x,y,s){if(i<0||!spB)return;const T=spB.height,S2=s*FX.spriteBM;ctx.drawImage(spB,i*T,0,T,T,x-S2/2,y-S2/2,S2,S2)}
function sigIndices(txt){return [...String(txt).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase()].map(ch=>ch===' '?-2:SIG_ORD.indexOf(ch)).filter(i=>i!==-1)}
function cnIni(E){if(!FX._img){FX._img=new Image();FX._img.src='img/sigilos.png'}E.frases=[];E.prox=0;
  E.aneis=[[10,.2],[16,.32],[22,.44]].map(([n,r],k)=>({r,dir:k%2?-1:1,cel:Array.from({length:n},()=>({g:Math.floor(Math.random()*26),fade:1}))}));E.troca=0}
function cnQuadro(ctx,W,H,t,dt,E){
  fxPor(ctx,fxCamadaFixa('cnFundo',W,H,(x)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f0b02');g.addColorStop(1,'#1d1604');x.fillStyle=g;x.fillRect(0,0,W,H)}),W,H);
  const sp=sigSprite('#e9b93a');if(!sp)return;const spB=sigSpriteBrilho(sp,'rgba(233,185,58,.6)');
  /* frases subindo em grupos, sem repetir na tela */
  E.prox-=dt;if(E.prox<=0&&E.frases.length<Math.max(FX.leve?4:6,Math.round(H/(FX.leve?95:70)))){E.prox=rnd2(.9,2.2);
    const ativas=new Set(E.frases.map(f=>f.txt));const livres=FX_FRASES.filter(f=>!ativas.has(f));const txt=livres[Math.floor(Math.random()*livres.length)];
    const s=rnd2(16,26)*(W<600?.75:1);const idx=sigIndices(txt);const largura=idx.length*s*.78;
    E.frases.push({txt,idx,s,x:rnd2(10,Math.max(12,W-largura-10)),y:H+s,v:rnd2(22,42),a:0})}
  E.frases=E.frases.filter(f=>{f.y-=f.v*dt;f.a=Math.min(1,f.a+dt*.8);const fim=Math.min(1,(f.y+f.s)/(H*.25));ctx.globalAlpha=.55*f.a*Math.max(0,fim);
    let x=f.x;f.idx.forEach(i=>{if(i===-2){x+=f.s*.55;return}sigDesenhar(ctx,sp,i,x+f.s/2,f.y,f.s);x+=f.s*.78});return f.y>-f.s*2});
  ctx.globalAlpha=1;
  /* símbolo central: anéis de sigilos que trocam sozinhos e o "8" no meio */
  const R=Math.min(W,H);E.troca-=dt;if(E.troca<=0){E.troca=.09;const a=E.aneis[Math.floor(Math.random()*3)];const c=a.cel[Math.floor(Math.random()*a.cel.length)];c.g=Math.floor(Math.random()*32);c.fade=0}
  E.aneis.forEach((a,k)=>{const n=a.cel.length;const s=R*(.05+k*.012);a.cel.forEach((c,j)=>{c.fade=Math.min(1,c.fade+dt*2.5);const ang=j/n*Math.PI*2+t*.12*a.dir;
    ctx.globalAlpha=.35+.6*c.fade;sigDesenharB(ctx,spB,c.g,W/2+Math.cos(ang)*a.r*R,H/2+Math.sin(ang)*a.r*R,s)})});
  ctx.globalAlpha=1;sigDesenharB(ctx,spB,1,W/2,H/2,R*.16+Math.sin(t*1.5)*R*.006);
}

/* ---------------- Energia ---------------- */
function enIni(E){E.chamas=[];E.raios=[];E.prox=rnd2(.8,2);E.flash=0}
function enParticula(cor,claro){const k='enP'+cor+(claro?'c':'');FX.cache=FX.cache||{};if(FX.cache[k])return FX.cache[k];const [r,g,b]=enHexRgb(cor);const br=claro?.45:0;
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,`rgb(${Math.round(r+(255-r)*br)},${Math.round(g+(255-g)*br)},${Math.round(b+(255-b)*br)})`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=gr;x.fillRect(0,0,64,64);FX.cache[k]=c;return c}
function enHexRgb(h){const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255]}
function enRaio(x0,y0,x1,y1,desvio,prof,out){if(prof<=0){out.push([x0,y0,x1,y1]);return}const mx=(x0+x1)/2+rnd2(-desvio,desvio),my=(y0+y1)/2+rnd2(-desvio,desvio);
  enRaio(x0,y0,mx,my,desvio/2,prof-1,out);enRaio(mx,my,x1,y1,desvio/2,prof-1,out);if(Math.random()<.18&&prof>2)enRaio(mx,my,mx+rnd2(-120,120),my+rnd2(40,160),desvio/2,prof-2,out)}
function enQuadro(ctx,W,H,t,dt,E){
  const cor=fxCorEnergia();const [r,g,b]=enHexRgb(cor);
  ctx.fillStyle='#08040f';ctx.fillRect(0,0,W,H);
  const cx=W/2,cy=H*.56,R=Math.min(W,H);
  /* chama: partículas subindo com turbulência, mistura aditiva */
  const n=Math.round(dt*(FX.leve?130:260));for(let i=0;i<n;i++){const off=rnd2(-1,1);E.chamas.push({x:cx+off*R*.13,y:cy+R*.13,vx:-off*12,vy:rnd2(-R*.42,-R*.26),vida:1,dec:rnd2(.55,.95),tam:rnd2(R*.035,R*.06)*(1-Math.abs(off)*.5)})}
  ctx.globalCompositeOperation='lighter';
  E.chamas=E.chamas.filter(p=>{p.vida-=dt*p.dec;if(p.vida<=0)return false;p.vx+=Math.sin(p.y*.025+t*5+p.tam)*60*dt+(cx-p.x)*1.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    const s=p.tam*(.35+p.vida*.75)*(FX.leve?1.3:1);ctx.globalAlpha=.13*p.vida*(FX.leve?1.5:1);ctx.drawImage(enParticula(cor,p.vida>.85),p.x-s,p.y-s,s*2,s*2);return true});
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  fxPor(ctx,fxCamadaFixa('enSimb'+cor,W,H,(x)=>{x.shadowColor=cor;x.shadowBlur=24;fxSimbolo(x,'energia',cx,cy-R*.06,R*.34,{stroke:cor,lw:10});x.shadowBlur=8;fxSimbolo(x,'energia',cx,cy-R*.06,R*.34,{stroke:'#fff',lw:3.5})}),W,H);
  /* tempestade: raios neon de tempos em tempos */
  E.prox-=dt;if(E.prox<=0){E.prox=rnd2(1.1,4.2);const seg=[];const x0=rnd2(0,W);enRaio(x0,-10,x0+rnd2(-W*.3,W*.3),rnd2(H*.35,H*.95),W*.12,7,seg);
    E.raios.push({seg,cor:`hsl(${Math.floor(Math.random()*360)},100%,62%)`,vida:.45});E.flash=.18}
  E.raios=E.raios.filter(z=>{z.vida-=dt;if(z.vida<=0)return false;const a=Math.min(1,z.vida*4)*(Math.random()<.25?.4:1);ctx.globalAlpha=a;ctx.strokeStyle=z.cor;ctx.shadowColor=z.cor;ctx.shadowBlur=18;ctx.lineWidth=2.5;ctx.beginPath();
    z.seg.forEach(([a1,b1,a2,b2])=>{ctx.moveTo(a1,b1);ctx.lineTo(a2,b2)});ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#fff';ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;return true});
  if(E.flash>0){ctx.fillStyle=`rgba(255,255,255,${E.flash*.35})`;ctx.fillRect(0,0,W,H);E.flash-=dt}
}

/* ---------------- Peripécias do Anfitrião ----------------
   Com a opção ligada (só para afinidade com Energia), de tempos em tempos um texto da ficha ganha
   outro nome. Só muda o que aparece na tela, nunca o valor ou a regra. */
const PERI_A=['Ataque','Perícia','Ritual','Habilidade','Técnica','Poder','Golpe','Dança','Grito','Plano','Arte','Manobra','Protocolo','Teoria','Sabedoria'];
const PERI_B=['do Pão de Queijo','de Fingir Demência','Proibido(a) em 3 Estados','do Bode','de Quem Esqueceu o Gás Ligado','Sem Wi-Fi','da Vó','de Pisar no Lego','do Fiscal da Natureza','Inútil Porém Charmoso(a)','que Ninguém Pediu','de Segunda-feira','do Estagiário','do Cara do Churrasco','Sem Moral Nenhuma','de Chorar no Banho','do Caos Gratuito','de Rodar o Dado no Chão','com Cheiro de Queimado','que o Mestre Odeia'];
const PERI_INTEIRO=['Perder a Dignidade','Abraçar a Estática','Ser o Bode','Grito Primal de Segunda','Correr em Círculos','Lamber Tomada','Esquecer o Nome do Mestre','Fingir que Entendeu','Rir em Velório','Carisma Negativo','Rolar 1 com Estilo','Atirar no Próprio Pé','Ofender o Anfitrião','Chorar Elétrico','Dormir em Serviço','Comprar Briga com Pombo','Tecnologia (de 1998)','Ocultismo de Almanaque','Luta (contra o espelho)','Sanidade? Nunca Vi','PV de Isopor','Defesa de Papelão','Cérebro em Manutenção','Bater no Ar com Confiança','Dar Ré na Realidade','Medo de Botão','O Anfitrião Esteve Aqui','Ritual de Pedir Desculpa','Pontaria de Stormtrooper','Furtividade de Elefante'];
function periNome(){return Math.random()<.45?PERI_INTEIRO[Math.floor(Math.random()*PERI_INTEIRO.length)]:`${PERI_A[Math.floor(Math.random()*PERI_A.length)]} ${PERI_B[Math.floor(Math.random()*PERI_B.length)]}`}
S.peri={};
function periAtiva(){const f=F();return S.view==='ficha'&&f&&!f._alheia&&f.afinidade==='energia'&&!!f.peripecias}
function periNos(){const raiz=document.querySelector('#app .sheet');if(!raiz)return [];const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;
  if(!p||p.closest('input,textarea,select,option,script,style,.peri-bar,[contenteditable]'))return NodeFilter.FILTER_REJECT;const v=n.nodeValue.trim();
  return v.length>=4&&v.length<=40&&/[A-Za-zÀ-ú]{3}/.test(v)&&!/^[\d\s+\-−/%()]+$/.test(v)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});const out=[];let n;while((n=w.nextNode()))out.push(n);return out}
/* Reaplica as trocas depois de cada redesenho. */
function periAplicar(){const f=F();if(!periAtiva()){return}const lista=S.peri[f.id]||[];if(!lista.length)return;const mapa=new Map(lista.map(x=>[x.orig,x.fake]));
  periNos().forEach(n=>{const v=n.nodeValue.trim();if(mapa.has(v))n.nodeValue=n.nodeValue.replace(v,mapa.get(v))})}
function periTrocar(){if(!periAtiva())return;const f=F();const fakes=new Set((S.peri[f.id]||[]).map(x=>x.fake));const nos=periNos().filter(n=>!fakes.has(n.nodeValue.trim()));if(!nos.length)return;const n=nos[Math.floor(Math.random()*nos.length)];const orig=n.nodeValue.trim();
  const fake=periNome();const lista=S.peri[f.id]=(S.peri[f.id]||[]).filter(x=>x.orig!==orig);lista.push({orig,fake});if(lista.length>14)lista.shift();
  n.nodeValue=n.nodeValue.replace(orig,fake);const el=n.parentElement;if(el){el.classList.add('peri-glitch');setTimeout(()=>el.classList.remove('peri-glitch'),900)}}
(function periRelogio(){setTimeout(()=>{if(document.visibilityState==='visible')periTrocar();periRelogio()},rnd2(8000,18000))})();

/* ---------------- Interface ---------------- */
/* Barra acima de PV/PE/NEX para agentes com afinidade: efeitos ligados/desligados; Energia ganha as Peripécias e a cor. */
function fxBarra(f){if(!f||f._alheia||!FX_ELEM.includes(f.afinidade))return '';const en=f.afinidade==='energia';
  return `<div class="peri-bar"><label class="chk"><input type="checkbox" data-fx-on ${f.fxOff?'':'checked'}> Efeitos de ${h(ELEM[f.afinidade])}</label>
    ${en?`<label class="chk"><input type="checkbox" data-peri ${f.peripecias?'checked':''}> Peripécias do Anfitrião</label>
     <label class="chk">Cor <input type="color" data-cor-energia value="${h(fxCorEnergia())}" aria-label="Cor da Energia"></label>
     ${f.peripecias&&(S.peri[f.id]||[]).length?`<button class="btn sm ghost" data-act="periDesfazer">Desfazer peripécias</button>`:''}`:''}</div>`}
function fxNotasExtra(f){if(f&&f.afinidade==='morte')return mtDialHtml(f);if(!f||f.afinidade!=='energia')return '';
  return `<figure class="anfitriao"><img src="img/anfitriao.webp" alt="O Anfitrião, figura de Energia de roupa listrada com luzes neon, agachado entre chamas roxas" onerror="this.closest('figure').classList.add('sem-img')"><figcaption>Pode-se dizer que eu sou o bode</figcaption></figure>`}
document.addEventListener('change',e=>{const t=e.target;const f=F();if(!f||f._alheia)return;
  if(t.hasAttribute('data-fx-on')){f.fxOff=!t.checked;saveF(f);render()}
  else if(t.hasAttribute('data-peri')){f.peripecias=t.checked;if(!t.checked)delete S.peri[f.id];saveF(f);render();if(t.checked)setTimeout(periTrocar,600)}
  else if(t.hasAttribute('data-cor-energia')){f.corEnergia=t.value;saveF(f);render()}});
document.addEventListener('input',e=>{const t=e.target;if(t.hasAttribute('data-cor-energia')){document.body.style.setProperty('--fx-energia',t.value);const f=F();if(f&&!f._alheia)f.corEnergia=t.value}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act="periDesfazer"]');if(!t)return;const f=F();if(f)delete S.peri[f.id];render()});

/* Clicar num texto trocado pelo Anfitrião desfaz a troca e solta risadas flutuando.
   Nesse clique o botão ou campo não é acionado (é só a peça sendo desfeita). */
const RISOS=['HAHAHA','hehehe','KKKKKK','HA!','hihihi','HAHA','kkk','hehe','HAHAHAHA','HUAHUA'];
function risada(x,y){const n=3+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++){const s=document.createElement('span');s.className='riso';s.setAttribute('aria-hidden','true');s.textContent=RISOS[Math.floor(Math.random()*RISOS.length)];
    s.style.left=(x+rnd2(-40,40))+'px';s.style.top=(y+rnd2(-10,10))+'px';s.style.setProperty('--dx',rnd2(-50,50)+'px');s.style.setProperty('--rot',rnd2(-18,18)+'deg');
    s.style.animationDelay=(i*.12)+'s';s.style.fontSize=rnd2(14,26)+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),2600+i*120)}}
document.addEventListener('click',e=>{
  if(!periAtiva())return;const f=F();const lista=S.peri[f.id]||[];if(!lista.length)return;
  const el=e.target.closest('#app .sheet *');if(!el||el.closest('.peri-bar'))return;
  /* procura um texto trocado dentro do elemento clicado (ou do botão/rótulo que o contém) */
  const alvo=el.closest('button,label,a,h4,.tab,td,.chip,.badge')||el;
  const w=document.createTreeWalker(alvo,NodeFilter.SHOW_TEXT);let n,achou=null;
  while((n=w.nextNode())){const v=n.nodeValue.trim();const x=lista.find(z=>z.fake===v);if(x){achou=x;break}}
  if(!achou)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  S.peri[f.id]=lista.filter(z=>z!==achou);
  const w2=document.createTreeWalker(document.querySelector('#app .sheet'),NodeFilter.SHOW_TEXT);
  while((n=w2.nextNode())){if(n.nodeValue.trim()===achou.fake)n.nodeValue=n.nodeValue.replace(achou.fake,achou.orig)}
  risada(e.clientX,e.clientY);
},true);
