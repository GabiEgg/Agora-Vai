/* ============================== RENDER ============================== */
const D20='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 14h9L12 2zM3 7l4.5 7M21 7l-4.5 7M7.5 14 12 22l4.5-8"/></svg>';
const TABS=[['dossie','Dossiê'],['pericias','Perícias'],['habilidades','Habilidades'],['rituais','Rituais'],['inventario','Inventário'],['aliados','Aliados & NPCs'],['interludio','Interlúdio'],['bonus','Bônus'],['notas','Notas']];
let _rendering=false;
function render(){
  if(!D)return;if(_rendering){setTimeout(render,0);return}_rendering=true;try{renderNow()}finally{_rendering=false}
}
/* Redesenhar não pode apagar o que a pessoa está digitando (ex.: lista de campanhas chegando do servidor). */
function guardarCampos(){const ids=['mesa-nome','mesa-codigo','hb-q','cri-q',...[...document.querySelectorAll('input[data-keep][id]')].map(el=>el.id)];const v={};ids.forEach(id=>{const el=document.getElementById(id);if(el)v[id]=el.value});
  const at=document.activeElement;return {v,foco:at&&at.id&&ids.includes(at.id)?at.id:null}}
function restaurarCampos(g){Object.entries(g.v).forEach(([id,val])=>{const el=document.getElementById(id);if(el&&!el.value)el.value=val});
  if(g.foco){const el=document.getElementById(g.foco);if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}}}
function renderNow(){syncElementos();const g=guardarCampos();renderTela();restaurarCampos(g);if(typeof fxDepoisRender==='function')fxDepoisRender();if(typeof retAnimar==='function')retAnimar();if(typeof iniOrdemRolar==='function')iniOrdemRolar();if(S.view==='ficha')dtAplicar(document.getElementById('app'))}
function renderTela(){
  const navs=[['ficha','Fichas'],...(S.conta&&S.conta.usuario?[['campanha','Campanha']]:[]),...(souMestre()?[['escudo','Escudo do Mestre']]:[]),['mesa','Mesa'],['hb','Homebrew'],['guia','Guia']];
  document.getElementById('nav').innerHTML=navs.map(([k,l])=>`<button class="btn" aria-pressed="${S.view===k}" data-act="view" data-v="${k}">${l}${k==='hb'&&hbCount()?` <span class="badge hb">${hbCount()}</span>`:''}${k==='mesa'?` <span class="badge">${D.fontes.filter(x=>!x.viaRegra&&fonteOn(x.id)).length+pacotesHB().filter(pacoteOn).length}</span>`:''}</button>`).join('')+(S.conta?(S.conta.usuario?`<button class="btn" data-act="contaMenu" title="Conta no servidor">${h(S.conta.usuario)}</button>`:`<button class="btn acc" data-act="contaMenu">Entrar</button>`):'');
  const app=document.getElementById('app');
  app.innerHTML=S.view==='hb'?renderHB():S.view==='mesa'?renderMesa():S.view==='guia'?renderGuia():S.view==='campanha'?renderCampanha():S.view==='escudo'?renderEscudo():renderFichas();
  if(S.view==='ficha'&&S.tab==='dossie')drawStar();
}
function renderFichas(){
  const list=Object.values(S.fichas).sort((a,b)=>(b.atualizado||0)-(a.atualizado||0));
  const side=`<aside class="side"><h3>Agentes</h3><div class="agents">${list.map(f=>{const c=byId('classes',f.classe);
    return `<button class="agent" data-act="sel" data-id="${f.id}" aria-current="${f.id===S.active}"><b data-d="nome-${f.id}">${h(f.nome||'Sem nome')}</b><small>${c?h(c.nome):'Sem classe'} · ${c&&c.estagios?'Estágio '+(f.estagio||1):'NEX '+f.nex+'%'}${f._exemplo?' · exemplo':''}</small></button>`}).join('')}</div>
    <div class="row"><button class="btn pri" data-act="nova">+ Nova ficha</button><button class="btn" data-act="importar">Importar</button></div>
    <div class="row"><button class="btn sm ghost" data-act="backup">Exportar backup completo</button></div></aside>`;
  const f=F();
  if(!f)return `<div class="layout">${side}<div class="empty">Nenhuma ficha ainda. Clique em <b>Nova ficha</b> para registrar seu primeiro agente.</div></div>`;
  const r=calc(f);
  const panes={dossie:paneDossie,pericias:panePericias,habilidades:paneHab,rituais:paneRit,inventario:paneInv,aliados:paneAliados,interludio:paneInterludio,bonus:paneBonus,notas:paneNotas};
  const nb=(f.bonus||[]).length;const na=(f.aliados||[]).length;
  const banner=f._alheia?`<div class="alheia"><span>Ficha de <b>${h(f._dono)}</b> · ${f._mestre?'você é o mestre: o que mudar aqui é salvo na ficha do jogador':'somente leitura (mudanças aqui não são salvas)'}</span><button class="btn sm" data-act="voltarCampanha">Voltar ao Escudo</button></div>`:'';
  return `<div class="layout">${side}<section class="sheet">${banner}
    <div class="sheet-head"><div class="name"><span class="eyebrow">Agente da Ordem · ${h(r.patente.nome)}${r.det?' · Determinação':''}</span><input id="f-nome" data-f="nome" value="${h(f.nome)}" aria-label="Nome do agente"></div>
      <span class="stamp">${r.est?'Estágio '+(f.estagio||1):'NEX '+f.nex+'%'}</span>
      <div class="row">${S.confirm==='del'?`<span class="confirm">Excluir esta ficha? <button class="btn sm danger" data-act="delOk">Excluir</button><button class="btn sm" data-act="cancel">Cancelar</button></span>`:
       `<button class="btn sm" data-act="dup">Duplicar</button><button class="btn sm" data-act="fichaHtml" title="Arquivo .html com a ficha inteira, para abrir sem o site">Compartilhar</button><button class="btn sm" data-act="exportF">Exportar</button><button class="btn sm danger" data-act="del">Excluir</button>`}</div></div>
    ${iniBanner(f,r)}${fxBarra(f)}${vitalsStrip(f,r)}${typeof grupoFaixa==='function'?grupoFaixa(f):''}
    <div class="tabs" role="tablist">${TABS.map(([k,l])=>`<button class="tab" role="tab" aria-selected="${S.tab===k}" data-act="tab" data-v="${k}">${l}${k==='bonus'&&nb?` <span class="badge ${r.ef.naoAcumula.length?'warnb':'acc'}" ${r.ef.naoAcumula.length?'title="Há efeitos de rituais que não acumulam"':''}>${nb}${r.ef.naoAcumula.length?' !':''}</span>`:''}${k==='aliados'&&na?` <span class="badge">${na}</span>`:''}</button>`).join('')}</div>
    <div class="pane">${f.classe||['notas','aliados'].includes(S.tab)||S.tab==='dossie'?panes[S.tab](f,r):`<div class="empty">Escolha uma classe no Dossiê para liberar esta aba.</div>`}</div></section></div>`;
}

/* ---------- Faixa de estado (sempre visível) ---------- */
function vitalsStrip(f,r){
  if(!f.classe)return '';
  const one=(k,lbl,col)=>{const cur=r[k],max=r[k+'Max'],tmp=k==='san'?0:r[k+'Temp'];const pct=max?Math.max(0,Math.min(100,cur/max*100)):0;
    const ch='v:'+f.id+':'+k;S._retAnt=S._retAnt||{};const ant=S._retAnt[ch];S._retAnt[ch]=pct;const mud=ant==null||ant===pct?'':ant>pct?'perde':'ganha';
    return `<div class="vit ${mud}" style="--c:var(--${col})"><div class="vit-h"><b>${lbl}</b><span class="vnum"><span data-d="${k}">${cur}</span>/<span data-d="${k}Max">${max}</span></span>${tmp?`<span class="tmpb" title="Pontos temporários: gastos primeiro, somem no fim da cena">+${tmp} temp.</span>`:''}</div>
     <div class="bar"><i data-bar="${k}" data-ret-de="${ant??pct}" data-ret-para="${pct}" style="width:${ant??pct}%"></i>${tmp?`<i class="tb" style="width:${Math.min(100,tmp/Math.max(1,max)*100)}%"></i>`:''}</div>
     <div class="vit-in"><input class="inp" data-dmg="${k}" placeholder="−15, +8, =20, -2d6" aria-label="Alterar ${lbl}: digite −15 para perder, +8 para recuperar" inputmode="text">
      <button class="btn sm" data-act="dmgGo" data-k="${k}">Aplicar</button>
      ${k!=='san'?`<label class="tmpin" title="Pontos temporários">temp <input class="inp num" type="number" min="0" data-f="${k}Temp" data-num data-r value="${tmp||''}" placeholder="0" aria-label="${lbl} temporários"></label>`:''}
      ${k==='pe'&&r.det?`<button class="btn sm ghost" data-act="dmgMental" title="Dano mental: pode causar perturbado/enlouquecendo">mental</button>`:''}</div></div>`};
  const conds=[...r.conds.entries()];
  const contador=(id,lbl)=>r.conds.has(id)?`<span class="chip warn">${lbl}: <button class="mini" data-act="cont" data-id="${id}" data-d="-1" aria-label="Menos">−</button> ${(f.contadores||{})[id]||0}/3 turnos <button class="mini" data-act="cont" data-id="${id}" data-d="1" aria-label="Mais">+</button></span>`:'';
  const danoT=conds.filter(([id,x])=>x.c.danoTurno);
  return `<div class="strip">
   <div class="ret-linha">${typeof retratoMini==='function'?retratoMini(f,r):''}<div class="vits">${one('pv','PV','pv')}${one('pe',r.det?'PD':'PE','pe')}${r.det?'':one('san','SAN','san')}</div></div>
   <div class="conds"><span class="eyebrow">Condições</span>
    ${conds.length?conds.map(([id,x])=>`<span class="cond ${x.orig?'inc':''}" data-dica="condicoes:${h(id)}">${h(x.c.nome)}${x.orig?` <small>${x.orig==='auto'?'auto':'por '+h(x.orig)}</small>`:`${x.c.escolheAttr?condAttrSel(f,id):''}${x.c.agrava?` <button class="mini" data-act="condUp" data-id="${id}" title="Piorar para ${h((byId('condicoes',x.c.agrava)||{}).nome||'')}" aria-label="Piorar">↑</button>`:''} <button class="mini" data-act="condOff" data-id="${id}" aria-label="Remover ${h(x.c.nome)}">✕</button>`}</span>`).join(''):'<span class="hint">Nenhuma</span>'}
    <button class="btn sm" data-act="condModal">+ Condição</button>
    ${contador('morrendo','Morrendo')}${contador('enlouquecendo','Enlouquecendo')}
    ${danoT.map(([id,x])=>`<button class="btn sm" data-act="danoTurno" data-id="${id}">Início do turno: ${h(x.c.nome)} (−${x.c.danoTurno})</button>`).join('')}
    ${r.conds.has('perturbado')||r.conds.has('enlouquecendo')?`<button class="btn sm" data-act="insanidade">Rolar insanidade</button>`:''}
    ${regraOn('medo')&&(r.det?r.pe<=0:r.san<=0)?`<button class="btn sm" data-act="medo">Efeito de medo (2d10)</button>`:''}
    <span class="sp"></span>
    ${regraOn('mascaras')?`<label class="row" style="gap:4px;font-size:12px"><input type="checkbox" data-act="forma" ${f.formaSuprema?'checked':''}> Forma suprema</label>`:''}
    <button class="btn sm ghost" data-act="fimCena" title="Zera pontos temporários, contadores e bônus de cena">Fim de cena</button>
   </div></div>`;
}

function condAttrSel(f,id){const i=f.condicoes.findIndex(c=>c.id===id);return ` <select class="mini-sel" data-f="condicoes.${i}.attr" data-r aria-label="Atributo afetado">${ATTR.map(a=>opt(a,a,f.condicoes[i].attr)).join('')}</select>`}
/* ---------- Dossiê ---------- */
function paneDossie(f,r){
  const classes=cat('classes'),origens=cat('origens');const geral=regraOn('trilha_geral');
  const trilhas=cat('trilhas').filter(t=>t.classe===f.classe||(geral&&t.classes&&t.classes.includes(f.classe)));
  const o=r.o;const prog=r.est?`${fld('Estágio',`<select class="inp" data-f="estagio" data-num data-r>${[1,2,3,4,5].map(n=>opt(n,n,f.estagio)).join('')}</select>`)}`:
    fld('NEX',`<select class="inp" id="f-nex" data-f="nex" data-num data-r>${NEX_LIST.map(n=>opt(n,n+'%',f.nex)).join('')}</select>`)+(r.nivelSep?fld('Nível de experiência',`<select class="inp" data-f="nivel" data-num data-r>${Array.from({length:20},(_,i)=>opt(i+1,i+1,f.nivel)).join('')}</select>`):'');
  const desv=regraOn('idade')?`<div class="sec"><div class="sec-h"><h2>Idade</h2></div><div class="grid g3">
     ${fld('Faixa etária',`<select class="inp" data-f="faixa" data-r>${Object.entries(FAIXAS).map(([k,v])=>opt(k,v,f.faixa)).join('')}</select>`)}</div>
     ${FAIXA_DESV[f.faixa]?`<p class="hint">Escolha ${FAIXA_DESV[f.faixa]} desvantagem(ns) (${(f.desvantagens||[]).length} escolhida(s)).</p><div class="checks">${D.desvantagensIdade.map(dv=>`<label title="${h(dv.desc)}"><input type="checkbox" data-act="desv" data-id="${dv.id}" ${(f.desvantagens||[]).includes(dv.id)?'checked':''}> ${h(dv.nome)}</label>`).join('')}</div>`:''}</div>`:'';
  const alerts=[...r.alertas];
  if(r.attr.usado>r.attr.max)alerts.push(`Pontos de atributo acima do permitido (${r.attr.usado}/${r.attr.max}).`);
  if(r.poderes.usado>r.poderes.max)alerts.push(`Mais poderes do que o NEX permite (${r.poderes.usado}/${r.poderes.max}).`);
  if(r.rit.max&&r.rit.usado>r.rit.max)alerts.push(`Mais rituais do que o limite (${r.rit.usado}/${r.rit.max}).`);
  return `
  ${alerts.length?`<div class="alert">${alerts.map(a=>`<p>${h(a)}</p>`).join('')}</div>`:''}
  <div class="sec"><div class="sec-h"><h2>Identificação</h2></div>
   <div class="grid g4">
    ${fld('Jogador',inp('jogador',f.jogador))}${fld('Conceito',inp('conceito',f.conceito))}${fld('Idade',inp('idade',f.idade))}
    ${prog}
    ${fld('Origem',`<div class="row sel-ver"><select class="inp" id="f-origem" data-f="origem" data-r ${f.origem?`data-dica="origens:${h(f.origem)}"`:''}>${opt('','Escolha…',f.origem)}${grupoFonte(origens,f.origem)}</select><button class="btn sm" data-act="explorar" data-t="origens" title="Ver todas as origens com perícias e poder">Ver todas</button></div>`)}
    ${o&&o.opcoes?fld('Variante da origem',`<select class="inp" data-f="origemOpcao" data-num data-r>${o.opcoes.map((x,i)=>opt(i,x.nome,f.origemOpcao)).join('')}</select>`):''}
    ${o&&o.escolhePericiaBonus?fld('Perícia do poder',`<select class="inp" data-f="origemEscolha" data-r>${opt('','Escolha…',f.origemEscolha)}${pericias().filter(p=>o.escolhePericiaBonus.attrs.includes(p.attr)).map(p=>opt(p.id,p.nome,f.origemEscolha)).join('')}</select>`):''}
    ${fld('Classe',`<div class="row sel-ver"><select class="inp" id="f-classe" data-f="classe" data-r ${f.classe?`data-dica="classes:${h(f.classe)}"`:''}>${opt('','Escolha…',f.classe)}${grupoFonte(classes,f.classe)}</select><button class="btn sm" data-act="explorar" data-t="classes">Ver todas</button></div>`)}
    ${fld('Trilha',`<div class="row sel-ver"><select class="inp" id="f-trilha" data-f="trilha" data-r ${!r.est&&f.nex<10?'disabled':''} ${f.trilha?`data-dica="trilhas:${h(f.trilha)}"`:''}>${opt('',!r.est&&f.nex<10?'Disponível em NEX 10%':'Escolha…',f.trilha)}${grupoFonte(trilhas,f.trilha)}</select><button class="btn sm" data-act="explorar" data-t="trilhas" title="Ver as trilhas da classe com todas as habilidades">Ver todas</button></div>`)}
    ${r.t&&r.t.elementoEscolha?fld('Elemento da trilha',`<select class="inp" data-f="trilhaElemento" data-r>${opt('','Escolha…',f.trilhaElemento)}${['sangue','morte','conhecimento','energia'].map(k=>opt(k,ELEM[k],f.trilhaElemento)).join('')}</select>`):''}
    ${fld('Afinidade',`<select class="inp" data-f="afinidade" data-r ${!r.est&&f.nex<50?'title="Afinidade é escolhida em NEX 50%"':''}>${Object.entries(ELEM).filter(([k])=>k!=='medo'&&k!=='transmissao').map(([k,v])=>opt(k,v,f.afinidade)).join('')}</select>`)}
    ${!f._alheia?fld('Regras',`<div class="row"><select class="inp" data-regras-modo style="flex:1 1 160px">${opt('padrao','Gerais (aba Mesa)',modoRegras(f))}${f.mesa?opt('campanha','Do mestre da campanha (sincronizadas)',modoRegras(f)):''}${opt('propria','Próprias deste agente',modoRegras(f))}</select>${modoRegras(f)==='propria'?`<button class="btn sm" data-act="regrasEditar" data-id="${h(f.id)}">Editar</button>`:''}</div>${modoRegras(f)==='campanha'&&f.mesa&&!cfgCampanha(f.mesa)?'<span class="hint">O mestre ainda não publicou as regras; por enquanto valem as gerais.</span>':''}`):''}
    ${S.conta&&S.conta.usuario&&!f._alheia?fld('Campanha',`<select class="inp" data-f="mesa" data-r>${opt('','Nenhuma (só eu vejo)',f.mesa||'')}${(S.mesas||[]).map(m=>opt(m.id,m.nome+(m.papel==='mestre'?' (você é o mestre)':' · mestre '+m.mestre),f.mesa||'')).join('')}</select>`):''}
    ${fld('Pontos de prestígio',numInp('pp',f.pp,'min="0"'))}
    ${fld('Patente',`<div class="inp ro" data-d="patente">${h(r.patente.nome)} · crédito ${h(r.patente.credito)}</div>`)}
   </div>
   ${o?`<p class="hint"><b>${h(o.poderNome)}:</b> ${h(o.poderDesc)} ${fonteBadge(o)}</p>`:''}</div>
  ${desv}
  <div class="top-split">
   <div class="sec"><div class="sec-h"><h2>Atributos</h2></div>
    <div class="star" id="star"></div>
    <p class="attr-note">Pontos gastos <b class="${r.attr.usado>r.attr.max?'bad':''}">${r.attr.usado}/${r.attr.max}</b> · reduzir um atributo a 0 dá +1 ponto${regraOn('atributos_negativos')?' · atributos negativos permitidos':''}</p></div>
   <div class="sec"><div class="sec-h"><h2>Números</h2></div>
    <div class="statline">
     <div class="stat"><b data-d="defesa">${r.defesa}</b><span>Defesa</span></div>
     <div class="stat ${r.esquiva==null?'off':''}" title="${r.esquiva==null?'Precisa ser treinado em Reflexos':'Reação: Defesa + bônus de Reflexos contra um ataque'}"><b>${r.esquiva??'—'}</b><span>Esquiva</span></div>
     <div class="stat ${r.bloqueio==null?'off':''}" title="${r.bloqueio==null?'Precisa ser treinado em Fortitude':'Reação: RD igual ao bônus de Fortitude contra um ataque corpo a corpo'}"><b>${r.bloqueio==null?'—':'RD '+r.bloqueio}</b><span>Bloqueio</span></div>
     <div class="stat"><b data-d="desloc">${r.desloc}m</b><span>Deslocamento</span></div>
     <div class="stat"><b data-d="peLim">${r.peLim}</b><span>${r.det?'PD':'PE'} por turno</span></div>
     <div class="stat" title="10 + limite de PE + ${r.dtAttr}${(r.dtSoma||[]).map(x=>' + '+x.attr+' ('+h(x.nome)+')').join('')}"><b data-d="dt">${r.dt}</b><span>DT de rituais${(r.dtSoma||[]).length?' (+'+r.dtSoma.map(x=>x.attr).join(', ')+')':''}</span></div>
     <div class="stat"><b data-d="carga">${r.esp}/${r.carga}</b><span>Carga</span></div>
     <div class="stat"><b>${r.lv}</b><span>${r.est?'Estágio':'Nível'}</span></div>
    </div>
    <div class="res-linha">${['fortitude','reflexos','vontade'].map(k=>{const x=r.per[k];return `<button class="chip res" data-act="rollPer" data-id="${k}" title="Rolar ${perNome(k)}">${perNome(k)} <b>${x.dados<1?(2-x.dados)+'d20 pior':x.dados+'d20'}${sgn(x.bonus)}</b></button>`}).join('')}</div>
    ${r.semReacao.length?`<p class="warnline">Sem reações agora (${r.semReacao.map(h).join(', ')}): não pode esquivar nem bloquear.</p>`:''}
    ${r.esquivaFontes.length||r.esquivaOpc.length?`<p class="hint"><b>Esquiva:</b> ${[...r.esquivaFontes.map(x=>x+' (já somado)'),...r.esquivaOpc].map(h).join(' · ')}</p>`:''}
    ${r.bloqueioFontes.length||r.bloqueioOpc.length?`<p class="hint"><b>Bloqueio:</b> ${[...r.bloqueioFontes.map(x=>x+' (já somado)'),...r.bloqueioOpc].map(h).join(' · ')}</p>`:''}
    <p class="hint"><b>Resistências a dano:</b> ${r.rd.length?r.rd.map(h).join(' · '):'nenhuma'}</p>
    ${r.resistPar?`<p class="hint"><b>Resistência paranormal:</b> +${r.resistPar} em testes de resistência contra efeitos paranormais.</p>`:''}
    ${r.peLimRit>r.peLim||r.peLimAcao?`<p class="hint"><b>Limite de ${r.det?'PD':'PE'} por turno:</b> ${r.peLim}${r.peLimRit>r.peLim?` · ${r.peLimRit} para conjurar rituais`:''}${r.peLimAcao?` · ${r.peLim+r.peLimAcao} em cenas de ação (Encarar a Morte)`:''}</p>`:''}
    ${r.machucadoEf.length?`<p class="hint"><b>Enquanto machucado:</b> ${r.machucadoEf.map(h).join(' · ')}</p>`:''}
    ${r.peAttr!=='PRE'||r.dtAttr!=='PRE'?`<p class="hint">${r.det?'PD':'PE'} calculados com ${ATTR_NOME[r.peAttr]}${r.dtAttr!=='PRE'?` · DT de rituais com ${ATTR_NOME[r.dtAttr]}`:''}${r.trilhaElemento?' (elemento da trilha: '+ELEM[r.trilhaElemento]+')':''}.</p>`:''}
    ${r.nTrans?`<p class="hint">Transcender ${r.nTrans}× · −${r.nTrans*((r.det?(D.extras.classesExtra[f.classe]||{}).pdNex:r.c.sanNex)||0)} ${r.det?'PD':'SAN'} máximos aplicados automaticamente.</p>`:''}
    ${+f.sanPerm?`<p class="hint">Perda permanente: −${f.sanPerm} ${r.det?'PD':'SAN'} <button class="btn sm ghost" data-act="zeraPerm">zerar</button></p>`:''}
    <div class="row"><button class="btn sm" data-act="descanso">Recuperar tudo</button><button class="btn sm ghost" data-act="fimMissao">Fim de missão</button></div>
   </div>
  </div>
  ${modsPanel(f,r)}`;
}
function grupoFonte(list,sel){
  const g={};list.forEach(x=>{const k=x._hb?'★ '+(x.pacote||'Minha mesa'):FONTE(x.fonte).nome;(g[k]=g[k]||[]).push(x)});
  return Object.entries(g).map(([k,v])=>`<optgroup label="${h(k)}">${v.map(x=>opt(x.id,x.nome,sel)).join('')}</optgroup>`).join('');
}
function modAlvos(){return [['pv','PV'],['pvNex','PV por nível'],['pe','PE / PD'],['peNex','PE por nível'],['san','SAN'],['sanNex','SAN por nível'],
  ['defesa','Defesa'],['deslocamento','Deslocamento (m)'],['carga','Espaços de carga'],['peLimite','Limite de PE por turno'],['dtRitual','DT de rituais'],['resist','Testes de resistência'],['esquiva','Defesa ao esquivar'],['bloqueio','RD ao bloquear']]
  .concat(pericias().map(p=>['per:'+p.id,'Perícia: '+p.nome]))}
const alvoNome=a=>(modAlvos().find(x=>x[0]===a)||[a,a==='pvBase'?'PV iniciais':a==='pvPor10'?'PV a cada 10% NEX':a==='pePor10'?'PE a cada 10% NEX':a==='carga_pen'?'Perícias de carga':a])[1];
/* Junta modificadores iguais da mesma fonte em perícias diferentes: "−5 em Diplomacia, Enganação e Intuição". */
function modsAgrupados(l){const g=new Map();l.forEach(m=>{const v=m.txt?m.txt.replace('-','−'):sgn(m.valor);const per=String(m.alvo).startsWith('per:');
    const k=m.fonte+'|'+v+'|'+(per?'per':m.alvo);if(!g.has(k))g.set(k,{fonte:m.fonte,v,per,l:[]});g.get(k).l.push(per?perNome(m.alvo.slice(4)):alvoNome(m.alvo))});
  const e=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0];
  return [...g.values()].map(x=>({fonte:x.fonte,v:x.v,alvos:x.per?'em '+e(x.l):e(x.l)}))}
function modsPanel(f,r){
  const auto=r.mods.filter(m=>m.fonte!=='Manual');
  return `<div class="sec"><div class="sec-h"><h2>Modificadores automáticos</h2><div class="row"><button class="btn sm" data-act="modAdd">+ Bônus permanente manual</button></div></div>
   ${auto.length?`<div class="chips">${modsAgrupados(auto).map(g=>`<span class="chip">${h(g.fonte)}: ${g.v} ${h(g.alvos)}</span>`).join('')}</div>`:'<p class="hint">Origens, trilhas, poderes, aliados e itens equipados com efeitos numéricos aparecem aqui e já entram nos cálculos.</p>'}
   ${f.mods.length?`<h3 class="eyebrow" style="margin:10px 0 4px">Bônus permanentes manuais</h3>${f.mods.map((m,i)=>modRow('f',i,m)).join('')}${(()=>{const v=f.mods.filter(m=>+m.valor);return v.length?`<p class="hint" style="margin:4px 0 0">Valendo na ficha: ${modsAgrupados(v.map(m=>({...m,valor:+m.valor,fonte:'Manual'}))).map(g=>`${g.v} ${h(g.alvos)}`).join(' · ')}.</p>`:''})()}`:''}</div>`;
}
function modRow(scope,i,m){const at=scope==='f'?'f':'h';return `<div class="modrow"><select class="inp" data-${at}="mods.${i}.alvo" data-r>${modAlvos().map(([k,l])=>opt(k,l,m.alvo)).join('')}</select>
  <input class="inp num" type="number" inputmode="numeric" data-${at}="mods.${i}.valor" data-num data-r value="${h(m.valor)}" aria-label="Valor">${scope==='f'?`<button class="btn sm acc" data-act="modOk" aria-label="Aplicar bônus">Aplicar</button>`:''}<button class="btn sm ghost danger" data-act="modDel" data-scope="${scope}" data-i="${i}" aria-label="Remover">✕</button></div>`}
function drawStar(){
  const el=document.getElementById('star');const f=F();if(!el||!f)return;const r=calc(f);
  const pos={AGI:-90,INT:-18,VIG:54,PRE:126,FOR:198};const R=38;
  const pt=a=>[50+R*Math.cos(a*Math.PI/180),50+R*Math.sin(a*Math.PI/180)];
  const path=['AGI','VIG','FOR','INT','PRE','AGI'].map((k,i)=>(i?'L':'M')+pt(pos[k]).join(' ')).join(' ');
  el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="currentColor" stroke-width=".6"/><path d="${path}" fill="none" stroke="currentColor" stroke-width=".6"/></svg>`+
   ATTR.map(a=>{const [x,y]=pt(pos[a]);const ef=r.A[a]-f.atributos[a];return `<div class="attr" style="left:${x}%;top:${y}%"><div class="disc" title="${ATTR_NOME[a]}">${f.atributos[a]}${ef?`<sup>${sgn(ef)}</sup>`:''}</div><span class="lbl">${a}</span>
    <div class="pm"><button data-act="attr" data-a="${a}" data-d="-1" aria-label="Reduzir ${ATTR_NOME[a]}">−</button><button data-act="attr" data-a="${a}" data-d="1" aria-label="Aumentar ${ATTR_NOME[a]}">+</button></div></div>`}).join('');
}

/* ---------- Perícias ---------- */
function panePericias(f,r){
  const grupos=escolhasClasse(r.c);const P=pericias();
  const chip=(l,o)=>`<span class="chip ${o.max&&o.usado>o.max?'over':o.max&&o.usado===o.max?'ok':''}" ${o.doPoder?`title="Inclui ${o.doPoder} do poder Treinamento em Perícia"`:''}>${l} ${o.usado}/${o.max}${o.doPoder?` <small>(+${o.doPoder} poder)</small>`:''}</span>`;
  return `<div class="sec"><div class="sec-h"><h2>Treinamento</h2></div>
   ${r.treinPoder&&r.treinPoder.n?`<p class="hint" style="margin:0">Treinamento em Perícia ×${r.treinPoder.n}: +${r.treinPoder.graus} graus para distribuir: novas perícias treinadas${f.nex>=35?', subir treinada para veterano':''}${f.nex>=70?' ou veterano para expert':''}. Os contadores abaixo já somam esses graus onde você os usou.</p>`:''}
   <div class="chips">${chip('Treinadas à escolha',r.trein)}${f.nex>=35?chip('Veterano',r.vet):'<span class="chip">Veterano a partir de NEX 35%</span>'}${f.nex>=70?chip('Experiente',r.exp):''}</div>
   ${grupos.length?`<div class="grid">${grupos.map((g,i)=>`<div class="row"><span class="hint">Classe, escolha uma:</span>${g.map(id=>`<button class="btn sm" aria-pressed="${f.escolhas[i]===id}" data-act="escolha" data-i="${i}" data-id="${id}">${h(perNome(id))}</button>`).join('')}</div>`).join('')}</div>`:''}
   ${(r.semProfProt||[]).length||(r.cargaPenItens||[]).length?`<div class="alert">${(r.semProfProt||[]).map(i=>`<p class="warnline" style="margin:0">Sem proficiência com ${h(i.nome)}: −2d20 em todos os testes de Força e Agilidade (já descontado abaixo).</p>`).join('')}${(r.cargaPenItens||[]).map(x=>`<p style="margin:0"><b>${h(x.nome)}:</b> ${x.v} nas perícias com penalidade de carga (marcadas com C; já descontado).</p>`).join('')}</div>`:''}
   <p class="hint">Clique no nome da perícia para ver tudo o que ela permite fazer (usos, DTs e grau exigido). Clique no dado para rolar: atributo em d20 (fica com o maior) + bônus. Condições somam ou tiram dados automaticamente; abaixo de 1 dado, rola 2 (ou mais) e fica com o pior. Bônus de interlúdio (Ler, Exercitar) aparecem no resultado para você somar.</p></div>
  <div class="tbl-wrap per-tbl"><table><thead><tr><th></th><th>Perícia</th><th>Dados</th><th>Grau</th><th>Outros</th><th style="text-align:right">Total</th></tr></thead><tbody>
  ${P.map(p=>{const x=r.per[p.id];return `<tr class="${x.grau?'tr':''}"><td style="width:36px"><button class="roll" data-act="rollPer" data-id="${p.id}" aria-label="Rolar ${h(p.nome)}">${D20}</button></td>
   <td>${r.perito&&!['luta','pontaria'].includes(p.id)?`<button class="mini perito ${(f.perito||[]).includes(p.id)?'on':''}" data-act="perito" data-id="${p.id}" title="Perito (escolha duas perícias)" aria-pressed="${(f.perito||[]).includes(p.id)}">★</button>`:''}<button class="linkbtn" data-act="perInfo" data-id="${p.id}" title="Ver o que ${h(p.nome)} pode fazer">${h(p.nome)}</button> <span class="badge">${x.attr}</span>${p.somenteTreinada?' <span class="badge" title="Somente treinada">T</span>':''}${p.carga?` <span class="badge ${(r.cargaPenItens||[]).length||r.sobrecarga?'warnb':''}" title="Penalidade de carga${(r.cargaPenItens||[]).length?': '+r.cargaPenItens.map(x=>x.nome+' '+x.v).join(', '):''}${r.sobrecarga?' · sobrecarga −5':''}">C</span>`:''}${(r.semProfProt||[]).length&&(x.attr==='FOR'||x.attr==='AGI')?' <span class="badge warnb" title="Proteção sem proficiência: −2d20">−2d20</span>':''}${x.auto?` <span class="badge acc">${x.auto}</span>`:''}${x.extra2?` <span class="badge acc" title="Já era treinado: +2">+${x.extra2}</span>`:''}${p._hb?' <span class="badge hb">homebrew</span>':''}</td>
   <td class="dice ${x.dm<0?'neg':x.dm>0?'pos':''}" title="${x.dm?`Atributo ${x.base} ${sgn(x.dm)} dado(s) de condições/bônus`:''}">${x.dados<1?(2-x.dados)+'d20↓':x.dados+'d20'}</td>
   <td><select class="inp" data-f="pericias.${p.id}" data-num data-r aria-label="Grau em ${h(p.nome)}">${Object.entries(GRAU).map(([v,l])=>opt(v,l+' (+'+v+')',x.grau)).join('')}</select></td>
   <td style="width:72px"><input class="inp num" type="number" data-f="outros.${p.id}" data-num value="${h(f.outros[p.id]??'')}" placeholder="0" aria-label="Outros bônus em ${h(p.nome)}"></td>
   <td class="tot" data-d="per-${p.id}">${sgn(x.bonus)}</td></tr>`}).join('')}
  </tbody></table></div>`;
}

/* ---------- Habilidades ---------- */
function paneHab(f,r){
  const c=r.c,o=r.o,t=r.t;
  const card=(nome,desc,extra='',locked=false,badge='',fim='')=>`<div class="card ${locked?'locked':''}" data-dtk="hab:${h(slug(nome||''))}"><h4>${h(nome)} ${badge}</h4>${extra}${desc?`<p>${h(desc)}</p>`:''}${fim}</div>`;
  const extraHab=(dono,x)=>{if(+x.nex>r.prog)return '';const k=r.hk(dono,x);let o2='';
    if(x.treinaOu2==='pericia'){const lista=x.escolhaPericias||pericias().map(p=>p.id);o2+=`<label class="fld"><span>Perícia escolhida</span><select class="inp" data-habesc="${h(k)}">${opt('','Escolha…',(f.habEscolhas||{})[k])}${lista.map(id=>opt(id,perNome(id),(f.habEscolhas||{})[k])).join('')}</select></label>`}
    if(x.nome==='Versatilidade'&&dono===c){const esc=(f.habEscolhas||{})[k]||'';
      const outras=cat('trilhas').filter(tr=>tr.classe===c.id&&tr.id!==f.trilha&&(tr.habilidades||[]).length);
      o2+=`<label class="fld"><span>Escolha</span><select class="inp" data-habesc="${h(k)}">${opt('',`Um poder de ${c.nome} (padrão)`,esc)}${outras.map(tr=>opt('trilha:'+tr.id,`${tr.nome}: ${tr.habilidades[0].nome}`,esc)).join('')}</select></label>
       <p class="hint">${r.versHab?`Você recebeu ${h(r.versHab.x.nome)}, da trilha ${h(r.versHab.t.nome)} (aparece na seção Trilha).`:`Conta como +1 poder no limite de poderes.`}</p>`}
    if(dono.id==='piloto_drone'&&x.aliado==='drone'){const tem=f.inventario.filter(droneItem);
      o2+=`<div class="row" style="flex-wrap:wrap;gap:6px">${tem.length?`<span class="hint">Drone no inventário: ${tem.map(d=>h(d.nome)+(d.equipado?' (equipado, nos Aliados)':' (equipe para virar aliado)')).join(', ')}.</span>`:''}${!tem.length||(r.droneLivres2&&tem.length<2)?`<button class="btn sm acc" data-act="droneReceber">${tem.length?'Receber 2º drone (Mestre dos Drones)':'Receber o drone'}</button>`:''}</div>`}
    if(MONSTRO_ACAO[dono.id]&&dono===r.t&&x===(dono.habilidades||[])[0]){const feito=(f.bonus||[]).find(b=>b.monstro);const e=f.trilhaElemento;
      o2+=!e?`<p class="hint">Escolha o elemento da trilha no Dossiê para fazer o ritual diário.</p>`
        :`<div class="row monstro-dia" style="flex-wrap:wrap;gap:6px;align-items:center"><button class="btn sm acc" data-act="monstroDia" title="Ação completa consumindo um componente de ${h(ELEM[e])}">${dono.id==='monstruoso'&&r.nTrilha>=4?(feito?'Reaplicar':'Ativar')+' efeitos permanentes (Ser Aterrorizante)':(feito?'Refazer':'Fazer')+': '+h(MONSTRO_ACAO[dono.id])} (${h(ELEM[e])})</button>${feito?`<span class="badge ok">${feito.dur==='perm'?'Ativo':'Feito hoje'}</span><button class="btn sm ghost" data-act="rmBonus" data-id="${h(feito.uid)}">Encerrar</button>`:'<span class="hint">Sem o ritual de hoje: efeitos de fome e sede.</span>'}</div>`}
    if(x.acao){const idx=Math.max(0,r.nTrilha-1);const pe=Array.isArray(x.acao.pe)?x.acao.pe[Math.min(idx,x.acao.pe.length-1)]:x.acao.pe;const cura=Array.isArray(x.acao.cura)?x.acao.cura[Math.min(idx,x.acao.cura.length-1)]:x.acao.cura;
      o2+=`<div class="row"><button class="btn sm acc" data-act="usarHab" data-k="${h(k)}" ${x.acao.lembrete?`title="${h(x.acao.lembrete)}"`:''}>${h(x.acao.rotulo||'Usar')}${pe?` (−${pe} ${r.det?'PD':'PE'})`:''}${cura?' → cura '+h(cura):''}</button></div>`}
    return o2};
  const marcos=r.est?[1,2,3,4,5]:NEX_LIST;
  return `<div class="sec"><div class="sec-h"><h2>Progressão</h2><span class="hint">${r.est?'Estágio':'Nível'} ${r.lv}</span></div>
   <div class="timeline"><div class="tl" style="grid-template-columns:repeat(${marcos.length},minmax(62px,1fr));min-width:${marcos.length*64}px">${marcos.map(n=>{const ev=r.est?[]:[...(MARCOS[n]||[])];
     (c&&c.habilidades||[]).filter(x=>+x.nex===n&&(r.est||n!==5)).forEach(x=>ev.push(x.nome));(t&&t.habilidades||[]).filter(x=>+x.nex===n).forEach(x=>{const i=ev.indexOf('Trilha');if(i>=0)ev.splice(i,1);ev.push(x.nome)});
     const p=r.prog;return `<div class="${n<=p?'done':''} ${n===p?'now':''}"><b>${r.est?'E'+n:n+'%'}</b>${ev.map(e=>`<span>${h(e)}</span>`).join('')}</div>`}).join('')}</div></div></div>
  <div class="sec"><div class="sec-h"><h2>Origem e classe</h2></div>
   <div class="cards">
    ${o?card(o.poderNome||'Poder de origem',o.poderDesc,`<div class="meta">Origem: ${h(o.nome)} · Perícias: ${r.og.per.map(perNome).join(', ')||'à escolha'}${o.periciasNota?' '+h(o.periciasNota):''}</div>`,false,fonteBadge(o)):'<div class="empty">Escolha uma origem no Dossiê.</div>'}
    ${c?(c.habilidades||[]).map(x=>card(x.nome,x.desc,`<div class="meta">${h(c.nome)} · ${r.est?'Estágio '+x.nex:'NEX '+x.nex+'%'}</div>`,+x.nex>r.prog,'',extraHab(c,x))).join('')+card('Proficiências',c.proficiencias+(()=>{const t=slug(c.proficiencias||'');const N={'arma:simples':'armas simples','arma:tatica':'armas táticas','arma:pesada':'armas pesadas','arma:tatica:fogo':'armas táticas de fogo','arma:tatica:corpo':'armas táticas corpo a corpo','arma:tatica:disparo':'armas táticas de disparo','protecao:leve':'proteções leves','protecao:pesada':'proteções pesadas'};const x=[...(r.prof||[])].filter(k=>!t.includes(slug(N[k]||k)));return x.length?' Por poderes e habilidades: '+x.map(k=>N[k]||k).join(', ')+'.':''})(),`<div class="meta">${h(c.nome)}</div>`):''}
   </div></div>
  <div class="sec"><div class="sec-h"><h2>Trilha${t?': '+h(t.nome):''}</h2>${t?fonteBadge(t):''}</div>
   ${t?`${t.desc?`<p class="hint">${h(t.desc)}</p>`:''}<div class="cards">${(t.habilidades||[]).map(x=>card(x.nome,x.desc,`<div class="meta">${r.est?'Estágio '+x.nex:'NEX '+x.nex+'%'}${(x.mods||[]).length?' · '+x.mods.map(m=>sgn(+m.valor)+' '+alvoNome(m.alvo)).join(', '):''}</div>`,+x.nex>r.prog,'',extraHab(t,x))).join('')}</div>`
     :`<div class="empty">${!r.est&&f.nex<10?'A trilha é escolhida em NEX 10%.':'Escolha uma trilha no Dossiê.'}</div>`}
   ${(()=>{const extras=[];if(r.versHab)extras.push({...r.versHab,via:'Versatilidade'});Object.values(r.dominar||{}).forEach(dm=>{if(dm.x)extras.push({...dm,via:'Dominar Habilidade Ritualística'})});
     if(!extras.length)return '';
     return `<div class="sec-h" style="margin-top:10px"><h2>De outras trilhas</h2></div><div class="cards">${extras.map(e=>card(e.x.nome,e.x.desc,`<div class="meta">${h(e.via)} · trilha ${h(e.t.nome)} · NEX ${e.x.nex}%${(e.x.mods||[]).length?' · '+e.x.mods.map(m=>sgn(+m.valor)+' '+alvoNome(m.alvo)).join(', '):''}</div>`,!!e.bloq,`<span class="badge acc">${h(e.via)}</span>`,e.bloq?`<p class="warnline">Vale a partir de NEX ${e.x.nex}%.</p>`:extraHab(e.t,e.x))).join('')}</div>`})()}</div>
  <div class="sec"><div class="sec-h"><h2>Poderes</h2><span class="chip ${r.poderes.usado>r.poderes.max?'over':''}">Poderes ${r.poderes.usado}/${r.poderes.max}</span>
    <div class="row"><button class="btn acc sm" data-act="pick" data-type="poderes">+ Poder</button><button class="btn sm" data-act="pick" data-type="transcender" title="Recebe um poder paranormal e perde a Sanidade deste NEX">+ Transcender</button></div></div>
   ${f.poderes.length?podGrupos(f,r)
     :'<div class="empty">Nenhum poder ainda. Poderes chegam em NEX 15%, 30%, 45%, 60%, 75% e 90%. Para um poder paranormal, use “Transcender”: a perda de Sanidade (ou de PD) é aplicada sozinha.</div>'}</div>`;
}
/* Poderes da ficha agrupados por tipo (classe, gerais, paranormais por elemento), com filtros liga/desliga. */
function podGrupos(f,r){
  const it0=f.poderes.map(p=>{const d=byId('poderes',p.ref)||{};const t=d.tipo||'';const k=t==='paranormal'?'p:'+(d.elemento||''):t==='geral'?'geral':t?'classe':'outros';return {p,d,k,el:d.elemento||''}});
  const livros=filtroLivros(it0,'hab',x=>fonteChave(x.d));const it=porLivro(it0,'hab',x=>fonteChave(x.d));
  const ord=k=>k==='classe'?0:k==='geral'?1:k.startsWith('p:')?2+ordEl(k.slice(2)):20;
  const nome=k=>k==='classe'?'Poderes de classe':k==='geral'?'Poderes gerais':k.startsWith('p:')?'Paranormais · '+(k.slice(2)?ELEM[k.slice(2)]:'Qualquer elemento'):'Outros';
  const ks=[...new Set(it.map(x=>x.k))].sort((a,b)=>ord(a)-ord(b));
  /* Grupos liga/desliga (chave 'hab:grp'): de classe, gerais e cada elemento paranormal. */
  const curto=k=>k==='classe'?'De classe':k==='geral'?'Gerais':k.startsWith('p:')?(k.slice(2)?ELEM[k.slice(2)]:'Paranormal sem elemento'):'Outros';
  const chips=chipsTog('hab:grp','Mostrar',ks.map(k=>[k,curto(k),k.startsWith('p:')&&k.slice(2)?'el el-'+k.slice(2):'',it.filter(x=>x.k===k).length]));
  const vis=ks.filter(k=>ligado('hab:grp',k));
  if(!vis.length&&ks.length)return livros+chips+'<p class="hint">Todos os grupos estão desligados no filtro.</p>';
  return livros+chips+vis.map(k=>{const l=it.filter(x=>x.k===k);return `${ks.length>1?`<div class="grp-h"><h3>${h(nome(k))}</h3><span class="hint">${l.length} poder${l.length>1?'es':''}</span></div>`:''}<div class="cards">${l.map(x=>poderCard(x.p,f,r)).join('')}</div>`}).join('');
}
function tipoPoderNome(t){if(t==='geral')return 'Poder geral';if(t==='paranormal')return 'Poder paranormal';const c=byId('classes',t);return c?'Poder de '+c.nome:t}
function poderCard(p,f,r){
  const d=byId('poderes',p.ref);if(!d)return `<div class="card"><h4>Poder indisponível <span class="row"><button class="btn sm ghost danger" data-act="rmPoder" data-id="${p.uid}">Remover</button></span></h4><p class="hint">A fonte deste poder está desligada na aba Mesa ou ele foi removido.</p></div>`;
  if(p.afinDe)return poderAfinCard(p,d,f,r);
  const el=elemPoder(d,p);const afin=r.afinPod.has(p.uid);const temCopia=f.poderes.some(x=>x.afinDe===p.uid);const sanN=r.det?((D.extras.classesExtra[f.classe]||{}).pdNex||0):(r.c?+r.c.sanNex:0);
  const precisaEscolha=d.treinaOu2==='pericia'||d.escolheDadoPericia||d.escolheElemento;
  return `<div class="card ${d.elemento?'el el-'+d.elemento:''}" data-dtk="pod:${h(d.id)}"><h4>${h(d.nome)} ${elBadge(d.elemento)} ${fonteBadge(d)}<span class="row"><button class="btn sm ghost danger" data-act="rmPoder" data-id="${p.uid}" aria-label="Remover ${h(d.nome)}">✕</button></span></h4>
   <div class="meta"><span>${h(tipoPoderNome(d.tipo))}</span>${d.prereq?`<span>Pré-req.: ${h(d.prereq)}</span>`:''}${(d.mods||[]).map(m=>`<span>${sgn(+m.valor)} ${h(alvoNome(m.alvo))}</span>`).join('')}</div>
   ${d.desc?`<p>${h(d.desc)}</p>`:''}${d.afinidade?`<p class="${afin?'afin':'hint'}"><b>Afinidade${afin?' (ativa)':''}:</b> ${h(d.afinidade)}</p>
     ${regraOn('afinidade_automatica')?'':!temCopia&&el&&f.afinidade===el?`<div class="row"><button class="btn sm" data-act="podAfin" data-id="${p.uid}">Escolher de novo para a afinidade</button><span class="hint">Conta como um novo poder.</span></div>`
      :!temCopia&&el?`<p class="hint">Para o benefício de afinidade: ter afinidade com ${h(ELEM[el]||el)} e escolher este poder uma segunda vez.</p>`:''}`:''}
   ${d.id==='par_expansao_de_conhecimento'?expansaoSel(p,f,'escolha','subEscolha')+(afin&&!temCopia&&regraOn('afinidade_automatica')?'<p class="hint" style="margin:6px 0 0"><b>Afinidade:</b> segundo poder</p>'+expansaoSel(p,f,'escolha2','subEscolha2'):''):''}
   ${(()=>{const ac=acaoPoder(d,afin);return ac?`<div class="row"><button class="btn sm acc" data-act="usarPoder" data-id="${p.uid}">${h(ac.rotulo||'Usar')}${ac.pe?` (−${ac.pe} ${r.det?'PD':'PE'})`:''}${ac.pv?` (−${ac.pv} PV)`:''}${ac.pvTemp?' → PV temporários '+h(ac.pvTemp):''}${ac.peTemp?' → PE temporários '+h(ac.peTemp):''}${ac.cura?' → cura '+h(ac.cura):''}${ac.dano?' → dano '+h(ac.dano):''}</button></div>`:''})()}
   ${d.id==='ocu_dominar_habilidade_ritualistica'?(()=>{const dm=r.dominar[p.uid];const outras=cat('trilhas').filter(tr=>tr.classe==='ocultista'&&tr.id!==f.trilha&&(tr.habilidades||[]).length);
     return `<label class="fld"><span>Trilha</span><select class="inp" data-pod="${p.uid}" data-k="escolha">${opt('','Escolha…',p.escolha)}${outras.map(tr=>opt(tr.id,tr.nome,p.escolha)).join('')}</select></label>
      ${!p.escolha?'<p class="warnline">Escolha a trilha para receber a habilidade.</p>':''}${dm&&dm.x?`<div class="afin"><b>${h(dm.x.nome)}</b> <span class="hint">(${h(dm.t.nome)}, NEX ${dm.x.nex}%)</span>${dm.bloq?` <span class="badge warnb">precisa de NEX ${dm.x.nex}%</span>`:''}<br>${h(dm.x.desc||'')}${dm.bloq?'':'<br><span class="hint">Aparece também na seção Trilha.</span>'}</div>`:dm&&!dm.x?`<p class="warnline">Você já tem todas as habilidades dessa trilha.</p>`:''}`})():''}
   ${d.id==='esp_flashback'?(()=>{const os=cat('origens').filter(o=>o.id!==f.origem);const ob=p.escolha&&byId('origens',p.escolha);
     return `<label class="fld"><span>Origem do flashback</span><select class="inp" data-pod="${p.uid}" data-k="escolha">${opt('','Escolha uma origem…',p.escolha)}${grupoFonte(os,p.escolha)}</select></label>${ob?`<p class="afin"><b>${h(ob.poderNome||'Poder de origem')}</b> <span class="hint">(${h(ob.nome)})</span>: ${h(ob.poderDesc||'')}</p>`:'<p class="hint">Escolha a origem para receber o poder dela; os bônus automáticos entram na ficha.</p>'}`})():''}
   ${d.id==='ger_habilidade_aprimorada'?aprimoradaSel(p,f,r):''}
   ${precisaEscolha?`<label class="fld"><span>Escolha</span><select class="inp" data-pod="${p.uid}" data-k="escolha">${opt('','—',p.escolha)}${d.escolheElemento?Object.entries(ELEM).filter(([k])=>k&&k!=='medo'&&k!=='transmissao').map(([k,v])=>opt(k,v,p.escolha)).join(''):pericias().map(x=>opt(x.id,x.nome,p.escolha)).join('')}</select></label>`:''}
   ${d.tipo==='paranormal'?`<div class="row" style="font-size:12px"><label class="row" style="gap:4px"><input type="checkbox" data-pod="${p.uid}" data-k="transcender" ${p.transcender?'checked':''}> Via Transcender (−${sanN} ${r.det?'PD':'SAN'})</label>
     ${regraOn('transcender_itens')?`<label class="row" style="gap:4px"><input type="checkbox" data-pod="${p.uid}" data-k="viaItem" ${p.viaItem?'checked':''}> Via item amaldiçoado (sem custo)</label>`:''}
     <label class="row" style="gap:4px"><input type="checkbox" data-pod="${p.uid}" data-k="extra" ${p.extra?'checked':''}> Não conta no limite</label></div>`
     :`<label class="row" style="gap:4px;font-size:12px"><input type="checkbox" data-pod="${p.uid}" data-k="extra" ${p.extra?'checked':''}> Não conta no limite (veio da origem, trilha etc.)</label>`}
</div>`;
}
/* Ação do poder: acaoAfin substitui campos quando a afinidade está ativa (ex.: Engolir Sangue cura mais). */
function acaoPoder(d,afin){if(!d.acao&&!(afin&&d.acaoAfin))return null;return {...(d.acao||{}),...(afin&&d.acaoAfin||{})}}
/* Expansão de Conhecimento: escolha de um poder de classe que não seja da sua classe. */
function expansaoSel(p,f,k,kSub){const lista=cat('poderes').filter(x=>x.tipo!==f.classe&&byId('classes',x.tipo));const sub=p[k]&&byId('poderes',p[k]);
  const precisa=sub&&(sub.treinaOu2==='pericia'||sub.escolheDadoPericia);
  return `<label class="fld"><span>Poder de outra classe</span><select class="inp" data-pod="${p.uid}" data-k="${k}">${opt('','Escolha…',p[k])}${[...new Set(lista.map(x=>x.tipo))].map(t=>`<optgroup label="${h(tipoPoderNome(t))}">${lista.filter(x=>x.tipo===t).map(x=>opt(x.id,x.nome,p[k])).join('')}</optgroup>`).join('')}</select></label>
   ${!p[k]?'<p class="warnline">Escolha o poder que você aprende.</p>':''}
   ${sub?`<div class="afin"><b>${h(sub.nome)}</b> <span class="hint">${h(tipoPoderNome(sub.tipo))}${sub.prereq?' · pré-req.: '+h(sub.prereq)+' (confira se cumpre)':''}</span><br>${h(sub.desc||'')}${(sub.mods||[]).length?`<br><span class="hint">${sub.mods.map(m=>sgn(+m.valor)+' '+alvoNome(m.alvo)).join(', ')} (já somado na ficha)</span>`:''}${acaoPoder(sub,false)?`<div class="row"><button class="btn sm acc" data-act="usarPoder" data-id="${p.uid}${k==='escolha2'?'#exp2':'#exp'}">Usar ${h(sub.nome)}</button></div>`:''}</div>
     ${precisa?`<label class="fld"><span>Escolha do poder aprendido</span><select class="inp" data-pod="${p.uid}" data-k="${kSub}">${opt('','—',p[kSub])}${pericias().map(x=>opt(x.id,x.nome,p[kSub])).join('')}</select></label>`:''}`:''}`}
/* 2ª escolha de um poder paranormal, para o benefício de afinidade. */
function poderAfinCard(p,d,f,r){const b=f.poderes.find(x=>x.uid===p.afinDe);const bd=b&&byId('poderes',b.ref);const el=bd?elemPoder(bd,b):'';const ativa=!!b&&r.afinPod.has(b.uid);
  const sanN=r.det?((D.extras.classesExtra[f.classe]||{}).pdNex||0):(r.c?+r.c.sanNex:0);
  return `<div class="card ${el?'el el-'+el:''}"><h4>${h(d.nome)}: afinidade ${elBadge(el)}<span class="row"><button class="btn sm ghost danger" data-act="rmPoder" data-id="${p.uid}" aria-label="Remover a afinidade de ${h(d.nome)}">✕</button></span></h4>
   <p class="${ativa?'afin':'warnline'}"><b>${ativa?'Ativa':'Inativa'}:</b> ${h(d.afinidade||'')}${ativa?'':!b?' (a primeira escolha deste poder foi removida)':` (precisa de afinidade com ${h(ELEM[el]||el||'o elemento')})`}</p>
   ${d.id==='par_expansao_de_conhecimento'&&ativa?expansaoSel(p,f,'escolha','subEscolha'):''}
   <div class="row" style="font-size:12px"><label class="row" style="gap:4px"><input type="checkbox" data-pod="${p.uid}" data-k="transcender" ${p.transcender?'checked':''}> Via Transcender (−${sanN} ${r.det?'PD':'SAN'})</label>
    <label class="row" style="gap:4px"><input type="checkbox" data-pod="${p.uid}" data-k="extra" ${p.extra?'checked':''}> Não conta no limite</label></div></div>`}

/* ---------- Rituais ---------- */
function paneRit(f,r){
  const rits=f.rituais.map(id=>byId('rituais',id)||{id,nome:'Ritual indisponível',_gone:true}).concat((r.ritConcedidos||[]).filter(id=>!f.rituais.includes(id)).map(id=>({...(byId('rituais',id)||{id,nome:id}),_conc:true})));
  return `<div class="sec"><div class="sec-h"><h2>Rituais</h2>
    <span class="chip" title="10 + limite de PE + ${r.dtAttr}${(r.dtSoma||[]).map(x=>' + '+x.attr+' ('+h(x.nome)+')').join('')}">DT ${r.dt}</span><span class="chip">Até o ${r.circ}º círculo</span>${r.rit.max?`<span class="chip ${r.rit.usado>r.rit.max?'over':''}" ${r.ritGrimorio?`title="Inclui ${r.ritGrimorio} do Grimório Ritualístico"`:''}>Conhecidos ${r.rit.usado}/${r.rit.max}${r.ritGrimorio?` <small>(+${r.ritGrimorio} grimório)</small>`:''}</span>`:''}${r.ritCircLivre?'':(r.ritCirc||[]).map(x=>`<span class="chip ${x.usado>x.max?'over':x.usado===x.max&&x.max?'ok':''}" title="Rituais de ${x.c}º círculo ou maior que o NEX permite ter aprendido">${x.c}º+ ${x.usado}/${x.max}</span>`).join('')}
    <div class="row"><button class="btn acc sm" data-act="pick" data-type="rituais">+ Aprender ritual</button></div></div>
   <p class="hint">“Conjurar” desconta ${r.det?'PD':'PE'} (incluindo penalidades de condições) e, se ligado na Mesa, faz sozinho o teste do Custo do Paranormal (Ocultismo DT 20 + custo) e aplica a perda de ${r.det?'PD':'Sanidade'}. Rituais de Medo sempre cobram Sanidade. Efeitos em você mesmo vão para a aba Bônus.</p>
   ${(f.retidos||[]).length?`<div class="alert"><p><b>Rituais retidos</b> — ${r.retido} ${r.det?'PD':'PE'} presos (fora do atual e do máximo). Soltar encerra o efeito; o máximo volta, o atual não. Ou faça Ocultismo (DT 20 + custo) para recuperar também o atual.</p>${f.retidos.map((x,i)=>`<div class="row"><b>${h(x.nome||(byId('rituais',x.rit)||{}).nome||'ritual')}</b> · ${x.pe} ${r.det?'PD':'PE'} <button class="btn sm" data-act="soltarRet" data-i="${i}">Soltar</button><button class="btn sm" data-act="soltarRetRec" data-i="${i}">Soltar e recuperar (Ocultismo DT ${20+x.pe})</button></div>`).join('')}</div>`:''}
   ${r.ritCircLivre?'':(r.ritCirc||[]).filter(x=>x.usado>x.max).map(x=>`<p class="warnline">${x.usado} ritua${x.usado>1?'is':'l'} de ${x.c}º círculo ou maior, mas o NEX só permite ${x.max}: cada NEX dá um ritual do círculo liberado <i>naquele</i> NEX (2º a partir de 25%, 3º de 55%, 4º de 85%). Rituais concedidos por trilha, poder ou item não contam.</p>`).join('')}
   ${rits.length&&r.ritGrimorio?(()=>{const g=(f.grimorio||[]).filter(id=>f.rituais.includes(id));const n=g.length;
     return `<div class="row grim-info"><span class="chip ${n>r.ritGrimorio?'over':n===r.ritGrimorio?'ok':''}" title="Grimório Ritualístico: Intelecto rituais de 1º/2º círculo, +1 por círculo novo">No grimório ${n}/${r.ritGrimorio}</span><span class="hint">Rituais do grimório não ficam na memória: para conjurar, empunhe o grimório (1 espaço) e gaste uma ação completa folheando.</span></div>${n>r.ritGrimorio?`<p class="warnline">Há ${n-r.ritGrimorio} ritual(is) a mais no grimório do que a habilidade permite.</p>`:''}`})():''}
   ${rits.length?filtroLivros(rits,'rit')+(r.ritGrimorio?chipsTog('rit:onde','Onde',[['mem','Memória','',rits.filter(x=>!(f.grimorio||[]).includes(x.id)).length],['grim','Grimório','',rits.filter(x=>(f.grimorio||[]).includes(x.id)).length]]):'')+ritFiltros(porLivro(rits,'rit').filter(x=>!r.ritGrimorio||ligado('rit:onde',(f.grimorio||[]).includes(x.id)?'grim':'mem')))+ritGrupos(porLivro(rits,'rit').filter(x=>!r.ritGrimorio||ligado('rit:onde',(f.grimorio||[]).includes(x.id)?'grim':'mem')),r):'<div class="empty">Nenhum ritual aprendido. Ocultistas começam com 3 rituais de 1º círculo; outras classes aprendem com o poder Aprender Ritual.</div>'}</div>`;
}
const ORD_EL=['sangue','morte','conhecimento','energia','medo',''];
const ordEl=e=>{const i=ORD_EL.indexOf(e||'');return i<0?9:i};
const elsDe=x=>(x.elementos||[x.elemento]).filter(Boolean);
/* Rituais da ficha: filtro de elemento liga/desliga (chave 'rit:el'). */
const elsRit=x=>{const e=elsDe(x);return e.length?e:['_']};
function ritFiltros(rits){const ok=rits.filter(x=>!x._gone);const els=[...new Set(ok.flatMap(elsRit))].sort((a,b)=>ordEl(a==='_'?'':a)-ordEl(b==='_'?'':b));
  return chipsTog('rit:el','Elemento',els.map(e=>[e,e==='_'?'Varia':ELEM[e],'el el-'+(e==='_'?'x':e),ok.filter(x=>elsRit(x).includes(e)).length]))}
function ritGrupos(rits,r){
  const vis=rits.filter(x=>x._gone||elsRit(x).some(e=>ligado('rit:el',e)));
  const porC={};vis.forEach(x=>(porC[x._gone?0:+x.circulo]=porC[x._gone?0:+x.circulo]||[]).push(x));
  return Object.keys(porC).map(Number).sort((a,b)=>(a||9)-(b||9)).map(c=>{const l=porC[c].sort((a,b)=>ordEl(a.elemento)-ordEl(b.elemento)||String(a.nome).localeCompare(b.nome));
    return `<div class="grp-h"><h3>${c?c+'º círculo':'Indisponíveis'}</h3><span class="hint">${c?CUSTO_CIRC[c]+' '+(r.det?'PD':'PE')+' · ':''}${l.length} ritua${l.length>1?'is':'l'}</span></div>
     <div class="cards">${l.map(x=>x._gone?`<div class="card"><h4>${h(x.nome)}<span class="row"><button class="btn sm ghost danger" data-act="rmRit" data-id="${h(x.id)}" data-confirma="Excluir?">Remover</button></span></h4><p class="hint">A fonte deste ritual está desligada na Mesa.</p></div>`:ritCard(x,r)).join('')}</div>`}).join('')||'<p class="hint">Nenhum ritual desse elemento.</p>';
}
function ritCard(x,r){const custo=ritCustoAj(r,x,CUSTO_CIRC[+x.circulo]||0);const el=(x.elementos||[x.elemento]).filter(Boolean);const f=F();const retido=(f.retidos||[]).some(y=>y.rit===x.id);
  return `<div class="card el el-${x.elemento||'x'}"><h4>${h(x.nome)} ${el.map(elBadge).join('')||'<span class="badge">Varia</span>'} ${fonteBadge(x)}${x._conc?'<span class="badge acc" title="Concedido pela trilha; não conta no limite">trilha</span>':''}${retido?'<span class="badge warnb">retido</span>':''}${(f.grimorio||[]).includes(x.id)?'<span class="badge grim" title="Guardado no grimório: empunhe-o e gaste uma ação completa folheando para conjurar">grimório</span>':''}${x._conc?'':`<span class="row"><button class="btn sm ghost danger" data-act="rmRit" data-id="${x.id}" data-confirma="Esquecer mesmo?" aria-label="Esquecer ${h(x.nome)}">✕</button></span>`}</h4>
   <div class="meta"><span>${x.circulo}º círculo</span><span>${custo} ${r.det?'PD':'PE'}</span>${dtElemDe(r,x)?`<span>DT ${r.dt+dtElemDe(r,x)}</span>`:''}${['execucao','alcance','alvo','duracao','resistencia'].filter(k=>x[k]).map(k=>`<span>${h(x[k])}</span>`).join('')}</div>
   ${r.ritGrimorio&&!x._conc&&(!f._alheia||f._mestre)?`<label class="row grim-chk" style="gap:6px;font-size:13px"><input type="checkbox" data-act="ritGrim" data-id="${h(x.id)}" ${(f.grimorio||[]).includes(x.id)?'checked':''}> No grimório <span class="hint">(ação completa folheando para conjurar)</span></label>`:''}
   ${x.desc?`<p>${h(x.desc)}</p>`:''}${x.discente?`<p><b>Discente:</b> ${h(x.discente)}</p>`:''}${x.verdadeiro?`<p><b>Verdadeiro:</b> ${h(x.verdadeiro)}</p>`:''}
   <div class="row"><button class="btn sm acc" data-act="castModal" data-id="${x.id}">Conjurar…</button>${x.dano?`<button class="btn sm" data-act="ritDano" data-id="${x.id}">Dano ${h(ritDanoAj(r,x,x.dano))}</button>`:''}</div></div>`}

/* ---------- Inventário ---------- */
function paneInv(f,r){
  const lim=r.patente.lim;
  return `<div class="sec"><div class="sec-h"><h2>Inventário</h2><div class="row"><button class="btn acc sm" data-act="pick" data-type="itens">+ Do catálogo</button><button class="btn sm" data-act="itemNovo">+ Item personalizado</button></div></div>
   <div class="cap"><div class="bar" style="color:${r.sobrecarga?'var(--warn)':'var(--ink)'}"><i style="width:${Math.min(100,r.esp/Math.max(1,r.carga)*100)}%"></i></div>
    <div class="chips"><span class="chip ${r.sobrecarga?'over':''}">Espaços ${r.esp}/${r.carga}${r.sobrecarga?' · sobrecarregado: −5 Defesa, −3m, −5 em perícias de carga':''}</span>
    ${[1,2,3,4].map(k=>`<span class="chip ${r.catUso[k-1]>(lim[k-1]??0)?'over':''}">Cat. ${CAT_NOME[k]} ${r.catUso[k-1]}/${lim[k-1]??0}</span>`).join('')}<span class="chip">${h(r.patente.nome)} · crédito ${h(r.patente.credito)}</span></div>
    <p class="hint">Modificações e maldições sobem a categoria sozinhas (modificação +I; primeira maldição +II, as seguintes +I). ${S.assets?'Clique em “Imagem” para anexar uma foto ou arte ao item.':''}</p></div>
   ${f.inventario.length?invGrupos(f,r):'<div class="empty">Mochila vazia. Adicione itens do catálogo ou crie um item personalizado.</div>'}</div>`;
}
const ORD_TIPO=Object.keys(TIPO_ITEM);
function invGrupos(f,r){
  /* Filtros liga/desliga: livro ('livro:inv'), categoria ('inv:cat') e tipo ('inv:tipo'). */
  const livroDe=it=>{if(!it.ref)return 'manual';const c=byId('itens',it.ref);return c?fonteChave(c):it.fonte||'manual'};
  const inv=f.inventario.map((it,i)=>[it,i]);const livros=filtroLivros(f.inventario,'inv',livroDe);
  const cats=[...new Set(inv.map(([it])=>catItem(it,r)))].sort();const tiposT=[...new Set(inv.map(([it])=>it.tipo))].sort((a,b)=>(ORD_TIPO.indexOf(a)+99)%99-(ORD_TIPO.indexOf(b)+99)%99);
  const chipsCat=chipsTog('inv:cat','Categoria',cats.map(k=>[k,CAT_NOME[k],'',inv.filter(([it])=>catItem(it,r)===k).length]));
  const chips=chipsTog('inv:tipo','Tipo',tiposT.map(t=>[t,TIPO_ITEM[t]||h(t),'',inv.filter(([it])=>it.tipo===t).length]));
  const g={};inv.forEach(([it,i])=>{if(!ligado('livro:inv',livroDe(it))||!ligado('inv:cat',catItem(it,r))||!ligado('inv:tipo',it.tipo))return;(g[it.tipo]=g[it.tipo]||[]).push([it,i])});
  const tipos=tiposT.filter(t=>g[t]);
  if(!tipos.length)return livros+chipsCat+chips+'<p class="hint">Nenhum item com estes filtros.</p>';
  return livros+chipsCat+chips+tipos.map(t=>`<div class="grp-h"><h3>${TIPO_ITEM[t]||h(t)}</h3><span class="hint">${g[t].reduce((s,[it])=>s+espItem(it)*(+it.qtd||1),0)} esp.</span></div>
    <div class="items">${g[t].map(([it,i])=>itemRow(it,i,f,r)).join('')}</div>`).join('');
}
const imgDe=it=>it.img||(it.ref&&S.cfg.imgs[it.ref])||'';
function itemRow(it,i,f,r){const open=S.open[it.uid];const arma=it.tipo==='arma';const b=`inventario.${i}.`;
  const ai=arma?armaInfo(it,r,f):null;const ms=modsDoItem(it);const ci=catItem(it,r);const img=imgDe(it);
  const temEf=(it.efeitos||[]).some(e=>e&&e.t);const efQ=it.efQuando||'equipado';
  const usavel=it.consumivel||it.acao||it.cura||(temEf&&efQ==='usar');
  const equip=['protecao','acessorio','paranormal','amaldicoado','operacional','arma'].includes(it.tipo)||it.equipavel||(temEf&&efQ==='equipado');
  return `<div class="item ${it.equipado?'eq':''} ${it.elemento?'el el-'+it.elemento:''}"><div class="item-row">
   ${img?`<img class="thumb" src="/_blob/${h(img)}" alt="" loading="lazy">`:''}
   <span class="nm ${it.ref?'dica-alvo':''}" ${it.ref?`data-dica="itens:${h(it.ref)}"`:''}>${h(it.nome)}${(+it.qtd||1)>1?` ×${it.qtd}`:''}</span><span class="badge">${TIPO_ITEM[it.tipo]||h(it.tipo)}</span>${elBadge(it.elemento)}<span class="badge ${ci!==+it.cat?'acc':''}" ${ci<+it.cat?'title="Categoria reduzida"':''}>Cat. ${CAT_NOME[ci]||ci}</span>${it.foraLimite?'<span class="badge" title="Não conta no limite de categoria da patente">fora do limite</span>':''}${it.catFav&&catFavOk(it,r)?'<span class="badge acc">favorito</span>':''}<span class="badge">${Math.max(0,espItem(it)-(it.catFav&&(r.catFav||[]).some(x=>x.esp)?1:0))*(+it.qtd||1)} esp.</span>${fonteBadge(it)}
   ${arma&&ai.ocult?'<span class="badge acc" title="Lâmina Maldita">Ocultismo</span>':''}${arma&&ai.fav?'<span class="badge acc">favorita</span>':''}${arma?(f.bonus||[]).filter(b=>/^Ensaio/.test(b.nome||'')&&b.ef&&b.ef.margem).map(b=>`<span class="badge acc" title="${h(b.nome)}: até o próximo interlúdio">ensaio +${b.ef.margem} margem</span>`).join(''):''}${arma?`<span class="meta">${h(danoExpr(ai,false))} · ${ai.margem<20?ai.margem+'/':''}x${ai.mult} · ${ALCANCE[it.alcance]||h(it.alcance||'')}</span><button class="btn sm" data-act="atk" data-i="${i}">${D20} ${h(perNome(ai.per))} ${sgn(ai.atk)}</button><button class="btn sm" data-act="dmg" data-i="${i}">Dano</button>`:''}
   ${it.tipo==='protecao'?`<span class="meta">Defesa +${+it.defesa||0}</span>`:''}
   ${it.tipo==='acessorio'&&it.bonusPericia?`<span class="meta">${typeof it.bonusPericia==='number'?(it.pericia?`+${it.bonusPericia+ms.reduce((a,mm)=>a+(+(mm.efeitos||{}).bonusPericia||0),0)} em ${h(perNome(it.pericia))}`:'escolha a perícia em Detalhes'):''}${it.equipado?'':' (equipe para valer)'}</span>`:''}
   ${regraOn('contagem_municao')&&it.tipo==='municao'?`<span class="meta" title="Cada pacote tem munição para 20 ataques">Disparos no pacote <input class="inp num sm" type="number" min="0" data-f="${b}balas" data-num value="${it.balas??20}" style="width:56px" aria-label="Disparos restantes no pacote de ${h(it.nome)}"></span>`:''}
   ${regraOn('contagem_municao')&&arma&&(it.municao||it.forma==='fogo')?(()=>{const cap=+it.pente||0;const car=it.carregado??cap;
     return `<span class="meta pente ${cap&&car<=0?'vazio':''}" title="Balas no pente / capacidade (edite se sua mesa usa outro valor)">Pente <input class="inp num sm" type="number" min="0" data-f="${b}carregado" data-num value="${cap?car:(it.carregado??'')}" style="width:52px" aria-label="Balas carregadas em ${h(it.nome)}"> / <input class="inp num sm" type="number" min="0" data-f="${b}pente" data-num data-r value="${cap||''}" placeholder="?" style="width:52px" aria-label="Capacidade do pente de ${h(it.nome)}"></span><button class="btn sm" data-act="recarregar" data-i="${i}" title="Ação de movimento: enche o pente com um pacote de ${h(it.municao||'munição')}">Recarregar</button>`})():''}
   ${usavel?`<button class="btn sm acc" data-act="usarItem" data-i="${i}">Usar</button>`:''}
   ${equip?`<label class="row" style="gap:4px;font-size:12px"><input type="checkbox" data-f="${b}equipado" data-r ${it.equipado?'checked':''}> ${it.tipo==='arma'?'Empunhada':'Equipado'}</label>`:''}
   <button class="btn sm ghost" data-act="toggle" data-id="${it.uid}">${open?'Fechar':'Detalhes'}</button>${f._alheia&&!f._mestre?(f.mesa&&typeof pingSouMestre==='function'&&pingSouMestre(f.mesa)?`<button class="btn sm ghost danger" data-act="mestreRmItem" data-uid="${h(it.uid)}" data-confirma="Remover da ficha?" title="Remove o item da ficha do jogador">Remover</button>`:''):`<button class="btn sm ghost danger" data-act="rmItem" data-i="${i}" data-confirma="Excluir?" aria-label="Remover ${h(it.nome)}">✕</button>`}</div>
   ${(()=>{if(!f.classe)return '';const semP=it.tipo==='protecao'?!profItem(it,r):arma?ai.semProf:false;const pen=it.tipo==='protecao'&&(it.mods||[]).filter(mm=>mm.alvo==='carga_pen').reduce((a,mm)=>a+(+mm.valor),0);
     const qual=it.tipo==='protecao'?'proteções '+({leve:'leves',pesada:'pesadas'}[it.proficiencia]||it.proficiencia):'armas '+({simples:'simples',tatica:'táticas',pesada:'pesadas'}[it.proficiencia]||it.proficiencia);
     return (pen?`<p class="hint" style="margin:0">${it.equipado?'Vestida':'Se vestida'}: ${pen} em ${pericias().filter(p=>p.carga).map(p=>p.nome).join(', ')} (perícias com penalidade de carga).</p>`:'')
      +(semP||it.profOk?`<p class="${semP&&(it.equipado||arma)?'warnline':'hint'}" style="margin:0">${semP?`Sem proficiência com ${h(qual)}: ${arma?'−2d20 nos testes de ataque':'−2d20 em todos os testes de Força e Agilidade'+(it.equipado?'':' quando vestida')}.`:'Marcado como proficiente por outra fonte.'} <label class="row" style="display:inline-flex;gap:4px;font-size:12px"><input type="checkbox" data-f="${b}profOk" data-r ${it.profOk?'checked':''}> sou proficiente por outra fonte</label></p>`:'')})()}
   ${temEf?efItemResumo(it,i,b):''}
   ${ms.length?`<div class="chips">${ms.map((m,k)=>`<span class="chip ${m.maldicao?'curse':''}" title="${h(m.desc)}">${m.maldicao?'Maldição: ':''}${h(m.nome)} <button class="mini" data-act="rmMod" data-i="${i}" data-k="${k}" aria-label="Remover">✕</button></span>`).join('')}</div>`:''}
   ${open?`${it.desc?`<p class="hint" style="margin:0">${h(it.desc)}</p>`:''}<div class="grid g4">
    ${fld('Nome',inp(b+'nome',it.nome))}${fld('Tipo',`<select class="inp" data-f="${b}tipo" data-r>${Object.entries(TIPO_ITEM).map(([k,v])=>opt(k,v,it.tipo)).join('')}</select>`)}
    ${fld('Categoria base',`<select class="inp" data-f="${b}cat" data-num data-r>${CAT_NOME.slice(0,5).map((n,k)=>opt(k,n,it.cat)).join('')}</select>`)}${fld('Espaços',numInp(b+'esp',it.esp))}
    ${fld('Quantidade',numInp(b+'qtd',it.qtd))}
    ${arma?fld('Dano',inp(b+'dano',it.dano))+fld('Crítico',inp(b+'critico',it.critico))+fld('Alcance',`<select class="inp" data-f="${b}alcance" data-r>${opt('','—',it.alcance)}${Object.entries(ALCANCE).map(([k,v])=>opt(k,v,it.alcance)).join('')}</select>`)+fld('Forma',`<select class="inp" data-f="${b}forma" data-r>${[['corpo','Corpo a corpo'],['fogo','Arma de fogo'],['disparo','Disparo']].map(([k,v])=>opt(k,v,it.forma)).join('')}</select>`)+fld('Tipo de dano',inp(b+'tipoDano',it.tipoDano))+fld('Bônus de ataque',numInp(b+'atkBonus',it.atkBonus||0)):''}
    ${it.tipo==='protecao'?fld('Defesa',numInp(b+'defesa',it.defesa)):''}
    ${droneItem(it)?droneEditor(it,i,b,f,r):''}
    <label class="row span2" style="gap:6px;font-size:13px"><input type="checkbox" data-f="${b}foraLimite" data-r ${it.foraLimite?'checked':''}> Não conta no limite de categoria (item emprestado, da missão, presente do mestre…)</label>
    ${(r.catFav||[]).length?(()=>{const ok=catFavOk(it,r);const marcados=f.inventario.filter(x=>x.catFav).length;const fontes=r.catFav.map(x=>x.fonte).join(', ');
      return `<label class="row span2" style="gap:6px;font-size:13px"><input type="checkbox" data-f="${b}catFav" data-r ${it.catFav?'checked':''} ${ok?'':'disabled'}> Item favorito: categoria −I${r.catFav.some(x=>x.esp)?' e −1 espaço':''} <span class="hint">(${h(fontes)}${ok?'':'; só itens paranormais'})</span></label>${marcados>r.catFav.length&&it.catFav?`<p class="warnline span2" style="margin:0">${marcados} itens marcados como favoritos, mas suas habilidades permitem ${r.catFav.length}.</p>`:''}${it.catFav&&arma&&r.catFav.every(x=>!x.tipos)?'<p class="hint span2" style="margin:0">O texto do livro exclui armas: combine com o mestre.</p>':''}`})():''}
    ${arma&&r.favorita?`<label class="row span2" style="gap:6px;font-size:13px"><input type="checkbox" data-f="${b}favorita" data-r ${it.favorita?'checked':''}> Arma favorita (Aniquilador): categoria −${r.favorita}${r.favoritaMargem?`, +${r.favoritaMargem} na margem e +${r.favoritaDado} dado de dano`:''}</label>`:''}
    ${it.escolhePericia?fld('Perícia beneficiada',`<select class="inp" data-f="${b}pericia" data-r>${opt('','Escolha…',it.pericia)}${pericias().filter(p=>p.id!=='luta'&&p.id!=='pontaria').map(p=>opt(p.id,p.nome,it.pericia)).join('')}</select>`):''}
    ${ms.some(mm=>mm.id==='mod_funcao_adicional_acessorio')?fld('Perícia da Função Adicional (+2)',`<select class="inp" data-f="${b}periciaExtra" data-r>${opt('','Escolha…',it.periciaExtra)}${pericias().filter(p=>p.id!=='luta'&&p.id!=='pontaria').map(p=>opt(p.id,p.nome,it.periciaExtra)).join('')}</select>`):''}
    ${fld('Elemento',`<select class="inp" data-f="${b}elemento" data-r>${Object.entries(ELEM).map(([k,v])=>opt(k,v,it.elemento||'')).join('')}</select>`)}
    ${fld('Notas',`<textarea class="inp" data-f="${b}notas" style="min-height:44px">${h(it.notas||'')}</textarea>`,'span2')}</div>
    ${efItemEditor(it,i,b)}
    <div class="row"><button class="btn sm" data-act="pickMod" data-i="${i}">+ Modificação / maldição</button>
     ${S.assets?`<button class="btn sm" data-act="imgUp" data-i="${i}">${img?'Trocar imagem':'Imagem'}</button>${img?`<button class="btn sm ghost" data-act="imgRm" data-i="${i}">Tirar imagem</button>`:''}${it.ref?`<label class="row" style="gap:4px;font-size:12px"><input type="checkbox" data-act="imgTodos" data-i="${i}" ${it.ref&&S.cfg.imgs[it.ref]?'checked':''} ${img?'':'disabled'}> Usar esta imagem em todo “${h(it.nome)}”</label>`:''}`:'<span class="hint">Imagens: disponível para quem pode editar este artifact.</span>'}</div>
    ${img?`<img class="bigimg" src="/_blob/${h(img)}" alt="Imagem de ${h(it.nome)}">`:''}`:''}</div>`}

/* Efeitos automáticos do item: o que ele faz na ficha quando equipado, carregado ou usado. */
function efItemResumo(it,i,b){const l=(it.efeitos||[]).filter(e=>e&&e.t);const q=it.efQuando||'equipado';
  const ativo=q==='sempre'||(q==='equipado'&&it.equipado);const onde=q==='usar'?'ao usar':q==='sempre'?'no inventário':'equipado';
  if(it.efModo==='escolha'&&l.length>1)return `<div class="row ef-item"><span class="eyebrow">Efeito ${onde}</span><select class="inp sm" data-f="${b}efEscolha" data-num data-r aria-label="Qual efeito de ${h(it.nome)} vale agora">${l.map((e,k)=>opt(k,efItemTxt(e),+it.efEscolha||0)).join('')}</select>${q==='equipado'&&!it.equipado?'<span class="hint">(equipe para valer)</span>':''}</div>`;
  return `<div class="chips ef-item">${l.map(e=>`<span class="chip ${ativo?'ok':''}" title="Efeito ${onde}">${h(efItemTxt(e))}</span>`).join('')}${q==='equipado'&&!it.equipado?'<span class="hint">(equipe para valer)</span>':''}</div>`}
function efItemEditor(it,i,b){const l=it.efeitos||[];const q=it.efQuando||'equipado';
  const chave=(e,k)=>{const d=EF_ITEM[e.t]||{};const p=`${b}efeitos.${k}.k`;
    if(d.k==='attr')return `<select class="inp sm" data-f="${p}" data-r aria-label="Atributo">${opt('','Atributo…',e.k)}${Object.entries(ATTR_NOME).map(([a,n])=>opt(a,n,e.k)).join('')}</select>`;
    if(d.k==='per')return `<select class="inp sm" data-f="${p}" data-r aria-label="Perícia">${opt('','Perícia…',e.k)}${pericias().map(x=>opt(x.id,x.nome,e.k)).join('')}</select>`;
    if(d.k==='el')return `<select class="inp sm" data-f="${p}" data-r aria-label="Elemento">${Object.entries(ELEM).map(([a,n])=>opt(a,a?n:'Todos os elementos',e.k||'')).join('')}</select>`;
    if(d.k==='forma')return `<select class="inp sm" data-f="${p}" data-r aria-label="Armas">${Object.entries(EF_FORMA).map(([a,n])=>opt(a,'Armas: '+n,e.k||'')).join('')}</select>`;
    if(d.k==='tipo')return `<input class="inp sm" data-f="${p}" value="${h(e.k||'')}" placeholder="tipo (ex.: Morte, balístico)" style="width:150px" aria-label="Tipo de dano">`;
    return ''};
  const val=(e,k)=>{const d=EF_ITEM[e.t]||{};const p=`${b}efeitos.${k}.v`;
    return d.txt?`<input class="inp sm" data-f="${p}" data-r value="${h(e.v??'')}" placeholder="${h(d.ph||'')}" style="width:${e.t==='nota'?'220px':'110px'}" aria-label="Valor">`
      :`<input class="inp num sm" type="number" data-f="${p}" data-num data-r value="${h(e.v??'')}" placeholder="±n" style="width:64px" aria-label="Valor">`};
  return `<div class="ef-editor span4"><div class="row" style="gap:8px;flex-wrap:wrap"><span class="eyebrow">Efeitos automáticos</span>
    <select class="inp sm" data-f="${b}efQuando" data-r aria-label="Quando os efeitos valem">${[['equipado','Quando equipado / empunhado'],['sempre','Sempre (basta estar no inventário)'],['usar','Ao usar (vira efeito na aba Bônus)']].map(([k,v])=>opt(k,v,q)).join('')}</select>
    ${l.length>1?`<select class="inp sm" data-f="${b}efModo" data-r aria-label="Como os efeitos se combinam">${opt('todos','Todos valem juntos',it.efModo||'todos')}${opt('escolha','Um OU outro (escolho qual)',it.efModo||'todos')}</select>`:''}
    ${q==='usar'?`<select class="inp sm" data-f="${b}efDur" data-r aria-label="Duração do efeito ao usar">${Object.entries(DUR).filter(([k])=>k!=='retido'&&k!=='sust').map(([k,v])=>opt(k,v,it.efDur||'cena')).join('')}</select><label class="row" style="gap:4px;font-size:12px"><input type="checkbox" data-f="${b}consumivel" data-r ${it.consumivel?'checked':''}> Gasta 1 ao usar</label>`:''}</div>
    ${l.map((e,k)=>`<div class="row ef-linha" style="gap:6px;flex-wrap:wrap"><select class="inp sm" data-f="${b}efeitos.${k}.t" data-r aria-label="Tipo de efeito">${Object.entries(EF_ITEM).map(([t,d])=>opt(t,d.l,e.t)).join('')}</select>${chave(e,k)}${val(e,k)}<span class="hint">${h(efItemTxt(e))}</span><button class="btn sm ghost danger" data-act="efRm" data-i="${i}" data-k="${k}" aria-label="Remover efeito">✕</button></div>`).join('')}
    <div class="row"><button class="btn sm" data-act="efAdd" data-i="${i}">+ Efeito</button><span class="hint">Ex.: Colar de Ossos → “Custo de rituais · Morte · −1” e “Dano de rituais · Morte · +1d”, com “Um OU outro”. Valores negativos reduzem. Em dano, “+1d” soma um dado igual ao da arma ou ritual; “1d6” ou “2” somam como extra.</span></div></div>`}

/* Drone: tipos escolhidos no item (cada um além do primeiro é uma modificação: +I categoria, menos as gratuitas do Piloto de Drone). */
function droneEditor(it,i,b,f,r){const tipos=it.droneTipos||[];const livres=it.droneSegundo?r.droneLivres2:r.droneLivres;const mods=Math.max(0,tipos.length-1);
  return `<div class="fld span4"><span>Tipos do drone (${tipos.length})</span><div class="checks">${Object.entries(DRONE_TIPOS).map(([k,d])=>`<label title="${h(d.bonus)}${d.acao?' · '+d.acao.pe+' PE: '+h(d.acao.nome):''}"><input type="checkbox" data-act="droneTipo" data-i="${i}" data-id="${k}" ${tipos.includes(k)?'checked':''}> ${h(d.nome)}</label>`).join('')}</div>
   <span class="hint">O primeiro tipo vem com o drone; cada outro é uma modificação (+I categoria).${livres?` Piloto de Drone: ${livres} modificaç${livres>1?'ões':'ão'} sem aumentar a categoria (${Math.min(mods,livres)} usada${Math.min(mods,livres)===1?'':'s'}).`:''}${mods>livres&&livres?` ${mods-livres} além das gratuitas.`:''}</span>
   ${tipos.includes('utilitario')?`<label class="fld" style="max-width:260px"><span>Perícia do Utilitário (+1d20)</span><select class="inp" data-f="${b}droneUtil" data-r>${opt('','Escolha…',it.droneUtil)}${pericias().map(p=>opt(p.id,p.nome,it.droneUtil)).join('')}</select></label>`:''}
   ${r.droneLivres2&&f.inventario.filter(droneItem).length>1?`<label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-f="${b}droneSegundo" data-r ${it.droneSegundo?'checked':''}> Este é o 2º drone (Mestre dos Drones: 3 modificações gratuitas)</label>`:''}</div>`}
/* Aliados: drones equipados aparecem aqui com o que somam e os botões das habilidades de cada tipo. */
function droneAliados(f,r){const ds=f.inventario.map((it,i)=>[it,i]).filter(([it])=>droneItem(it));if(!ds.length)return '';
  return `<div class="cards">${ds.map(([it,i])=>{const tipos=(it.droneTipos||[]).filter(k=>DRONE_TIPOS[k]);
    return `<div class="card npc ${it.equipado?'on':''}"><h4>${h(it.nome)} <span class="badge">do inventário</span>${tipos.map(k=>`<span class="badge acc">${h(DRONE_TIPOS[k].nome)}</span>`).join('')}</h4>
     ${it.equipado?(tipos.length?`<ul style="margin:4px 0;padding-left:18px">${tipos.map(k=>{const d=DRONE_TIPOS[k];return `<li>${h(d.nome)}: ${h(d.bonus)}${k==='utilitario'?(it.droneUtil?` (${h(perNome(it.droneUtil))})`:' <i>(escolha a perícia no item)</i>'):''}</li>`}).join('')}</ul>
       <div class="row" style="flex-wrap:wrap;gap:6px">${tipos.filter(k=>DRONE_TIPOS[k].acao).map(k=>{const a=DRONE_TIPOS[k].acao;return `<button class="btn sm" data-act="droneAcao" data-i="${i}" data-id="${k}">${h(DRONE_TIPOS[k].nome)}: ${h(a.nome)} (−${a.pe} ${r.det?'PD':'PE'})</button>`}).join('')}</div>`
       :'<p class="hint">Escolha os tipos do drone em Inventário → Detalhes.</p>'):'<p class="hint">Equipe o drone no Inventário para ele virar aliado e somar os bônus.</p>'}
     <p class="hint" style="margin:0">Câmera: Investigação e Percepção à distância. Consertar: 1 ação de interlúdio (com as peças); novo: 2 ações.</p></div>`}).join('')}</div>`}

/* ---------- Aliados & NPCs ---------- */
function paneAliados(f,r){
  const al=f.aliados||[];
  return `<div class="sec"><div class="sec-h"><h2>Aliados & NPCs</h2><div class="row"><button class="btn acc sm" data-act="pick" data-type="aliados">+ Aliado do catálogo</button><button class="btn sm" data-act="npcNovo">+ NPC personalizado</button></div></div>
   <p class="hint">Marque um aliado como <b>ativo</b> para somar o bônus dele à ficha (perícias treinadas, dados extras, deslocamento). NPCs têm PV próprios com o mesmo campo de dano: digite −10 e aperte Enter.</p>
   ${droneAliados(f,r)}
   ${al.length?`<div class="cards">${al.map((a,i)=>npcCard(a,i,f,r)).join('')}</div>`:'<div class="empty">Nenhum aliado ou NPC. Adicione um do catálogo (Acólito, Socorrista, Mascarados, Pássaros…) ou crie um NPC do zero.</div>'}</div>`;
}
function npcCard(a,i,f,r){const d=a.ref?byId('aliados',a.ref):null;const b=`aliados.${i}.`;const open=S.open[a.uid];
  const be=d&&d.bonusEf||{};
  return `<div class="card npc ${a.ativo?'on':''}"><h4>${a.img?`<img class="thumb" src="/_blob/${h(a.img)}" alt="">`:''}<input class="inp ttl" data-f="${b}nome" value="${h(a.nome)}" aria-label="Nome">${d?fonteBadge(d):'<span class="badge">NPC</span>'}
    <span class="row"><button class="btn sm ghost" data-act="toggle" data-id="${a.uid}">${open?'Fechar':'Editar'}</button><button class="btn sm ghost danger" data-act="rmNpc" data-i="${i}" aria-label="Remover">✕</button></span></h4>
   ${d?`<label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-f="${b}ativo" data-r ${a.ativo?'checked':''}> Ativo (bônus aplicado)</label>
     <p><b>Bônus:</b> ${h(d.bonus)}</p><p><b>Habilidade:</b> ${h(d.habilidade)}</p>
     ${be.treinaEscolha?`<div class="row">${Array.from({length:be.treinaEscolha},(_,k)=>`<select class="inp" style="width:auto" data-f="${b}escolhas.${k}" data-r>${opt('','Perícia…',(a.escolhas||[])[k])}${pericias().filter(p=>!['luta','pontaria'].includes(p.id)).map(p=>opt(p.id,p.nome,(a.escolhas||[])[k])).join('')}</select>`).join('')}</div>`:''}
     <div class="row">${d.habPE||d.habDado||d.habCura?`<button class="btn sm acc" data-act="habAliado" data-i="${i}">Usar habilidade${d.habPE?` (−${d.habPE} ${r.det?'PD':'PE'})`:''}${d.habDado?' · '+h(d.habDado):''}${d.habCura?' · cura '+h(d.habCura):''}</button>`:''}</div>`:''}
   ${!d||open?`<div class="grid g3">${fld('Papel / descrição',inp(b+'desc',a.desc||''),'span2')}${fld('Defesa',numInp(b+'defesa',a.defesa))}
     ${fld('PV máx.',numInp(b+'pvMax',a.pvMax))}${fld('Ataque (bônus)',numInp(b+'atk',a.atk))}${fld('Dano',inp(b+'dano',a.dano||''))}
     ${fld('Notas',`<textarea class="inp" data-f="${b}notas" rows="2">${h(a.notas||'')}</textarea>`,'span2')}</div>
     ${S.assets?`<div class="row"><button class="btn sm" data-act="npcImg" data-i="${i}">${a.img?'Trocar retrato':'Retrato'}</button></div>`:''}`:''}
   ${+a.pvMax?`<div class="vit" style="--c:var(--pv)"><div class="vit-h"><b>PV</b><span class="vnum">${a.pv??a.pvMax}/${a.pvMax}</span></div><div class="bar"><i style="width:${Math.max(0,Math.min(100,(a.pv??a.pvMax)/a.pvMax*100))}%"></i></div>
     <div class="vit-in"><input class="inp" data-npcdmg="${i}" placeholder="−10 ou +5" aria-label="Alterar PV do NPC"><button class="btn sm" data-act="npcDmgGo" data-i="${i}">Aplicar</button></div></div>`:''}
   ${a.atk||a.dano?`<div class="row">${a.atk!=null&&a.atk!==''?`<button class="btn sm" data-act="npcAtk" data-i="${i}">${D20} Ataque ${sgn(+a.atk||0)}</button>`:''}${a.dano?`<button class="btn sm" data-act="npcDano" data-i="${i}">Dano ${h(a.dano)}</button>`:''}</div>`:''}
  </div>`}

/* ---------- Interlúdio ---------- */
function acoesInterludio(f,r){
  const base=clone(D.interludio);
  const tem=id=>r.flags.some(x=>x.id===id);
  const extra=[];
  if(r.flags.some(x=>x.interludioAcao==='meditar'))extra.push({id:'meditar',nome:'Meditação',desc:'Recupera PE igual ao dobro do limite de PE (Meditação Ocultista).',opcoes:[['precaria','Precária',.5],['normal','Normal',1],['confortavel','Confortável',1.5],['luxuosa','Luxuosa',2]].map(([id,nome,m])=>({id,nome,desc:'×'+m,efeito:{meditar:m}}))});
  if(r.flags.some(x=>x.interludioAcao==='ensaiar'))extra.push({id:'ensaiar',nome:'Ensaiar combate',desc:'+1 na margem de ameaça (+2 em NEX 40%, +3 em 65%, +4 em 99%) até o próximo interlúdio.'});
  r.pods.filter(x=>!x.afinCopia).forEach(({p,d})=>{if(d.interludio)extra.push({id:'pod_'+d.id,nome:d.nome,desc:d.desc,pe:d.interludio.pe})});
  f.inventario.forEach((it,i)=>{if(it.interludioPE)extra.push({id:'item_'+it.uid,nome:'Usar '+it.nome,desc:it.desc,itemIdx:i})});
  if(regraOn('aprendizado_campo'))extra.push({id:'estudar',nome:'Estudar ritual (aprendizado em campo)',desc:'Ocultismo DT 20/25/30/35 conforme o círculo. Se passar, escolha o ritual na aba Rituais.'});
  if(regraOn('transcender_itens'))extra.push({id:'transc_item',nome:'Transcender com item',desc:'Responda à entidade e receba um poder paranormal do elemento do item (sem perda de Sanidade). Escolha o poder em Habilidades.'});
  if(regraOn('folgas'))extra.push({id:'folga',nome:'Folga (entre missões)',desc:'Relacionamento, trabalho, lazer (+2 ou +5 PE máximos na próxima missão) ou busca pessoal.'});
  extra.push({id:'outra',nome:'Outra ação',desc:'Qualquer ação narrativa (anote no campo de texto).'});
  return base.concat(extra);
}
/* Ensaio: escolher quem da campanha ensaia junto (recebe o mesmo bônus na margem de ameaça). */
function ensaioComHtml(f,e){if(!f.mesa||!(S.conta&&S.conta.usuario))return '<p class="hint" style="margin:4px 0 0">Ligue o agente a uma campanha para ensaiar junto com o grupo.</p>';
  const g=S.grupo[f.mesa];if(!g){grupoBuscar(f.mesa);return '<p class="hint">Carregando o grupo…</p>'}const l=((g.r&&g.r.membros)||[]).filter(x=>x.id&&x.id!==f.id);
  if(!l.length)return '<p class="hint" style="margin:4px 0 0">Nenhum outro agente na campanha (ou o mestre escondeu o grupo).</p>';const com=e.com||[];
  return `<div class="fld" style="margin-top:6px"><span>Ensaiam junto (recebem o mesmo bônus)</span><div class="checks">${l.map(x=>`<label><input type="checkbox" data-act="ensaioCom" data-id="${h(x.id)}" ${com.includes(x.id)?'checked':''}> ${h(x.nome)} <small class="hint">${h(x.usuario||'')}</small></label>`).join('')}</div></div>`}
function paneInterludio(f,r){
  const acoes=acoesInterludio(f,r);const I=f.interludio||(f.interludio={acoes:[],participantes:0});
  const livre=id=>(id==='exercitar'&&r.flags.some(x=>x.exercitarGratis))||(id==='alimentar'&&r.flags.some(x=>x.alimentarGratis));
  const usadas=I.acoes.filter(a=>!livre(a.id)).length;const max=+cfgR().acoesInterludio||2;
  const escolhida=id=>I.acoes.find(a=>a.id===id);
  const ativos=(f.bonus||[]).filter(b=>b.tipo==='dado');
  return `<div class="sec"><div class="sec-h"><h2>Interlúdio</h2><span class="chip ${usadas>max?'over':usadas===max?'ok':''}">Ações ${usadas}/${max}</span>
     <div class="row"><button class="btn acc" data-act="interConcluir" ${I.acoes.length?'':'disabled'}>Concluir interlúdio</button></div></div>
   <p class="hint">Escolha as ações e as opções; ao concluir, o app recupera PV, ${r.det?'PD':'PE e Sanidade'} pelo limite de ${r.det?'PD':'PE'} (${r.peLim}), cria os bônus de Ler e Exercitar na aba Bônus e encerra bônus que duravam até o próximo interlúdio.${r.det?' Com Determinação, dormir recupera só PV e relaxar recupera PD.':''}</p>
   <div class="cards">${acoes.map(a=>{const e=escolhida(a.id);return `<div class="card act ${e?'on':''}"><h4>${h(a.nome)}${livre(a.id)?' <span class="badge acc">sem gastar ação</span>':''}${a.pe?` <span class="badge">${a.pe} PE</span>`:''}
      <span class="row"><button class="btn sm ${e?'pri':''}" data-act="interToggle" data-id="${a.id}">${e?'Escolhida':'Escolher'}</button></span></h4><p>${h(a.desc||'')}</p>
      ${a.opcoes&&e?`<div class="row">${a.opcoes.map(o=>`<button class="btn sm" aria-pressed="${e.opcao===o.id}" data-act="interOpt" data-id="${a.id}" data-o="${o.id}" title="${h(o.desc)}">${h(o.nome)}</button>`).join('')}</div>`:''}
      ${e&&a.id==='ensaiar'?ensaioComHtml(f,e):''}
      ${e&&(a.id==='outra'||a.id==='revisar'||a.id==='manutencao')?`<input class="inp" data-inter="${a.id}" value="${h(e.nota||'')}" placeholder="Anotação">`:''}
      ${e&&a.id==='relaxar'?`<label class="fld"><span>Outros personagens relaxando junto</span><input class="inp num" type="number" min="0" data-f="interludio.participantes" data-num value="${I.participantes||0}"></label>`:''}
     </div>`}).join('')}</div></div>
   <div class="sec"><div class="sec-h"><h2>Bônus de interlúdio guardados</h2></div>
    ${ativos.length?`<div class="chips">${ativos.map(b=>`<span class="chip ok">${h(b.nome)}: ${b.usos}× ${h(b.valor)}${b.attrs?' ('+b.attrs.join('/')+')':''}</span>`).join('')}</div>`:'<p class="hint">Nada guardado. Ler e Exercitar-se criam dados de bônus que ficam até o fim da missão.</p>'}</div>
   <div class="sec"><div class="sec-h"><h2>Registro</h2></div>
    ${(f.interludios||[]).length?`<div class="log">${f.interludios.slice().reverse().map(x=>`<div><b>${new Date(x.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</b> ${h(x.txt)}</div>`).join('')}</div>`:'<p class="hint">Os interlúdios concluídos ficam registrados aqui.</p>'}</div>`;
}

/* ---------- Bônus ---------- */
function paneBonus(f,r){
  const bs=f.bonus||[];const grp=k=>bs.filter(b=>b.tipo===k);
  const durSel=(i,v)=>{const ri=(f.retidos||[]).findIndex(x=>x.bonus===bs[i].uid);if(v==='retido'&&ri>=0)return `<div class="row"><span class="badge warnb">Retido</span><button class="btn sm" data-act="soltarRet" data-i="${ri}">Soltar</button></div>`;
    return `<select class="inp sm" data-f="bonus.${i}.dur" data-r aria-label="Duração">${Object.entries(DUR).filter(([k])=>k!=='retido'&&k!=='sust').map(([k,l])=>opt(k,l,v)).join('')}</select>`};
  const idx=b=>bs.indexOf(b);
  const OCULTO=['acumula','semEquip','attr','nota','acoes','cont','dadosRit','dadosBonus','pvTempTipo','imune'];
  const efTxt=(e,nm,b)=>Object.entries(e||{}).filter(([k])=>!OCULTO.includes(k)).map(([k,v])=>k==='testesAttr'?Object.entries(v).map(([a,n])=>`+${n} em testes de ${ATTR_NOME[a]}`).join(', '):k==='deslocamento'?`+${v}m de deslocamento`:k==='danoArma'?`+${v} de dano ${/^Amaldiçoar Arma/.test(nm||'')?'na arma ou munição (corpo a corpo e à distância)':'corpo a corpo'}`:k==='defesa'?`+${v} Defesa`:k==='ataque'?`+${v} no ataque`:k==='margem'?`+${v} margem de ameaça`:k==='mult'?`+${v} multiplicador`:k==='pericias'?`+${v} em perícias`:k==='resistPar'?`+${v} resistência a paranormal`:k==='dt'?`+${v} DT de rituais`:k==='rd'?`RD ${v}`:k==='pvTemp'?`${v} PV temporários`:k==='valor'?(()=>{const at=(b&&b.attrEscolhido)||String(e.attr).split('|')[0];return `+${v} em ${ATTR_NOME[at]||at} (+${v}d20 nos testes)`})():k==='pericia'?`+${v.valor} ${perNome(v.id)}`:k==='pericias'?'':k==='dadosPer'?Object.entries(v).map(([p,n])=>`${n>0?'+':'−'}${Math.abs(n)}d20 ${perNome(p)}`).join(', '):`${k} ${typeof v==='object'?JSON.stringify(v):v}`).filter(Boolean)
    .concat(e&&e.acumula?['acumula com outros rituais']:[],e&&e.semEquip?['não acumula com Defesa de equipamento']:[],e&&e.imune?['imune a '+e.imune.map(id=>(byId('condicoes',id)||{nome:id}).nome.toLowerCase()).join(', ')]:[]).join(' · ');
  const extrasEf=b=>{const e=b.ef||{};let o='';
    if((b.itemEf||[]).length)o+=`<div class="chips">${b.itemEf.map(x=>`<span class="chip ok">${h(efItemTxt(x))}</span>`).join('')}</div>`;
    if(e.nota)o+=`<p class="hint" style="margin:0">${h(e.nota)}</p>`;
    if(b.cont&&e.cont)o+=`<div class="row"><span class="badge acc">${b.cont.atual}/${e.cont.max} ${h(e.cont.nome)}</span><button class="btn sm" data-act="bCont" data-id="${b.uid}" data-d="-1" aria-label="Menos ${h(e.cont.nome)}">−</button><button class="btn sm" data-act="bCont" data-id="${b.uid}" data-d="1" aria-label="Mais ${h(e.cont.nome)}">+</button></div>`;
    if(e.dadosRit&&b.dadosRit)o+=`<div class="row"><span class="badge acc">${b.dadosRit.resta}× ${h(e.dadosRit.dado)}</span><button class="btn sm acc" data-act="dadoRit" data-id="${b.uid}" ${b.dadosRit.resta>0?'':'disabled'}>Rolar 1 dado e somar</button><span class="hint">tirar o máximo custa ${e.dadosRit.san} ${r.det?'PD':'SAN'}</span></div>`;
    if((e.acoes||[]).length)o+=`<div class="row">${e.acoes.map((a,k)=>`<button class="btn sm" data-act="ritAcao" data-id="${b.uid}" data-k="${k}">${h(a.nome)}</button>`).join('')}</div>`;
    return o};
  const susta=b=>b.dur==='sust'?`<div class="row"><span class="badge warnb">Sustentado</span><button class="btn sm acc" data-act="sustManter" data-id="${b.uid}">Manter (−1 ${r.det?'PD':'PE'})</button><button class="btn sm" data-act="rmBonus" data-id="${b.uid}">Encerrar</button></div>`:'';
  const lembretes=[];
  r.pods.filter(x=>!x.afinCopia&&!x.via).forEach(({p,d})=>{if(acaoPoder(d,r.afinPod.has(p.uid)))lembretes.push(`<button class="btn sm" data-act="usarPoder" data-id="${p.uid}">${h(d.nome)}</button>`)});
  return `<div class="sec"><div class="sec-h"><h2>Bônus ativos</h2><div class="row"><button class="btn sm" data-act="bonusNovo">+ Bônus temporário</button><button class="btn sm ghost" data-act="fimCena">Fim de cena</button><button class="btn sm ghost" data-act="fimMissao">Fim de missão</button></div></div>
   <p class="hint">Um lembrete de tudo que está valendo agora. Bônus numéricos já entram nas contas; dados de bônus (como +1d6 de Ler) aparecem no resultado das rolagens para você somar com um clique.</p></div>
  <div class="sec"><div class="sec-h"><h2>Dados de bônus</h2></div>
   ${grp('dado').length?`<div class="cards">${grp('dado').map(b=>`<div class="card"><h4>${h(b.nome)} <span class="badge acc">${b.usos}× ${h(b.valor)}</span><span class="row"><button class="btn sm ghost danger" data-act="rmBonus" data-id="${b.uid}">✕</button></span></h4>
      <div class="meta"><span>${b.qualquer?'Qualquer perícia':b.attrs?'Testes de '+b.attrs.join(', '):'Qualquer teste'}</span>${b.max?`<span>Máximo ${b.max} (${r.A[b.max]})</span>`:''}<span>${DUR[b.dur]||''}</span></div>
      <div class="row"><button class="btn sm acc" data-act="useBonus" data-id="${b.uid}" ${b.usos>0?'':'disabled'}>Rolar ${h(b.valor)} e gastar</button><button class="btn sm" data-act="bonusUsos" data-id="${b.uid}" data-d="-1">−</button><button class="btn sm" data-act="bonusUsos" data-id="${b.uid}" data-d="1">+</button></div></div>`).join('')}</div>`:'<p class="hint">Nenhum. Ler (+1d6 em Int/Pre, até seu Intelecto) e Exercitar-se (+1d6 em Agi/For/Vig, até seu Vigor) vêm do Interlúdio.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Efeitos de rituais e itens</h2></div>
   ${r.ef.naoAcumula.length?`<div class="alert"><p><b>Não acumulam:</b> rituais que dão bônus ao mesmo alvo (o agente ou a arma) na mesma coisa não se somam; vale só o maior. “+X em todos os testes” conta como a mesma coisa que “+X no ataque” ou numa perícia. Bônus em alvos diferentes (Arma Atroz na arma + Ódio Incontrolável no agente) ou em coisas diferentes (margem, Defesa, dano em dados) continuam somando, assim como equipamentos e poderes.</p>${r.ef.naoAcumula.map(z=>`<p>• ${h(nomeStat(z.stat))}: vale ${h(valStat(z.stat,z.vale.v))} de <b>${h(z.vale.nome)}</b>; ${h(valStat(z.stat,z.ignorado.v))} de ${h(z.ignorado.nome)} ignorado.</p>`).join('')}</div>`:''}
   ${grp('efeito').length?`<div class="cards">${grp('efeito').map(b=>`<div class="card"><h4>${h(b.nome)}<span class="row"><button class="btn sm ghost danger" data-act="rmBonus" data-id="${b.uid}">✕</button></span></h4>
      ${(()=>{const e=b.cont&&b.ef.cont?{...b.ef,...Object.fromEntries(Object.entries(b.ef.cont.por||{}).map(([k,v])=>[k,(+b.cont.atual||0)*v]))}:b.ef;const t=efTxt(e,b.nome,b);return t?`<div class="meta"><span>${h(t)}</span></div>`:''})()}${extrasEf(b)}${(()=>{const ig=r.ef.naoAcumula.filter(z=>z.ignorado.nome===b.nome);const se=r.defSemEquip&&r.defSemEquip.nomes.includes(b.nome)&&r.defSemEquip.equip>0?`<p class="warnline">Não acumula com a Defesa do equipamento (+${r.defSemEquip.equip}): vale ${r.defSemEquip.vale==='ritual'?'o ritual (+'+r.defSemEquip.v+')':'o equipamento'}.</p>`:'';return se+(ig.length?`<p class="warnline">Não acumula em ${ig.map(z=>h(nomeStat(z.stat))).join(', ')} (vale ${ig.map(z=>h(z.vale.nome)).join(', ')}).</p>`:'')})()}${b.ef&&b.ef.attr&&String(b.ef.attr).includes('|')?`<div class="row">${String(b.ef.attr).split('|').map(a=>`<button class="btn sm" aria-pressed="${(b.attrEscolhido||String(b.ef.attr).split('|')[0])===a}" data-act="efAttr" data-id="${b.uid}" data-a="${a}">${a}</button>`).join('')}</div>`:''}${b.dur==='sust'?susta(b):durSel(idx(b),b.dur)}</div>`).join('')}</div>`:'<p class="hint">Rituais conjurados em você mesmo (Armadura de Sangue, Aprimorar Físico…) aparecem aqui e somam na ficha até o fim da cena. Rituais sustentados e os que deixam ações para os próximos turnos (Chamas do Caos, Tentáculos de Lodo…) também aparecem aqui como lembrete, mesmo conjurados em outro alvo.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Bônus fixos temporários</h2></div>
   ${grp('fixo').length?grp('fixo').map(b=>{const i=idx(b);return `<div class="modrow" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) 70px minmax(0,1fr) auto"><input class="inp" data-f="bonus.${i}.nome" value="${h(b.nome)}" aria-label="Nome"><select class="inp" data-f="bonus.${i}.alvo" data-r>${modAlvos().map(([k,l])=>opt(k,l,b.alvo)).join('')}</select><input class="inp num" type="number" data-f="bonus.${i}.valor" data-num data-r value="${h(b.valor)}"> ${durSel(i,b.dur)}<button class="btn sm ghost danger" data-act="rmBonus" data-id="${b.uid}">✕</button></div>`}).join(''):'<p class="hint">Use “+ Bônus temporário” para algo como “+2 Defesa até o fim da cena”.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Também valendo</h2></div>
   <div class="chips">${[...r.conds.values()].filter(x=>Object.keys(x.c.efeitos||{}).length).map(x=>`<span class="chip warn" title="${h(x.c.desc)}">${h(x.c.nome)}</span>`).join('')}
   ${r.aliados.map(({d})=>`<span class="chip ok">${h(d.nome)}: ${h(d.bonus)}</span>`).join('')}
   ${f.formaSuprema?'<span class="chip ok">Forma suprema: +20 PV, +10 PE, +10 Defesa, +5 testes e DT</span>':''}
   ${f.inventario.filter(i=>i.equipado).map(i=>{const t=itemBonusTxt(i);return t?`<span class="chip">${h(i.nome)}: ${h(t)}</span>`:''}).join('')}</div>
   ${lembretes.length?`<p class="hint">Poderes com uso rápido: ${lembretes.join(' ')}</p>`:''}</div>`;
}
/* Bônus que um item equipado dá de verdade, já com modificações e maldições (ex.: Aprimorado +3). */
function itemBonusTxt(it){
  const ms=modsDoItem(it);const ef=k=>ms.reduce((a,m)=>a+(+(m.efeitos||{})[k]||0),0);const out=[];
  const extra=ef('bonusPericia');
  if(typeof it.bonusPericia==='number')out.push(`+${it.bonusPericia+extra} ${it.pericia?perNome(it.pericia):'(escolha a perícia)'}`);
  else if(it.bonusPericia&&typeof it.bonusPericia==='object')Object.entries(it.bonusPericia).forEach(([k,v])=>out.push(`+${v+extra} ${perNome(k)}`));
  if(it.periciaExtra&&ms.some(m=>m.id==='mod_funcao_adicional_acessorio'))out.push(`+2 ${perNome(it.periciaExtra)}`);
  const def=(it.tipo==='protecao'?+it.defesa||0:0)+ef('defesa');if(def)out.push(`+${def} Defesa`);
  if(it.rd)out.push(`RD ${typeof it.rd==='object'?Object.entries(it.rd).map(([k,v])=>v+' '+k).join(', '):it.rd}`);
  ms.forEach(m=>{const e=m.efeitos||{};if(e.pericia&&e.pericia.id)out.push(`+${e.pericia.valor} ${perNome(e.pericia.id)}`);
    Object.entries(e.attr||{}).forEach(([k,v])=>out.push(`+${v} ${k}`));if(e.pv)out.push(`+${e.pv} PV`);if(e.pe)out.push(`+${e.pe} PE`);if(e.dt)out.push(`+${e.dt} DT de rituais`);if(e.deslocamento)out.push(`+${e.deslocamento}m deslocamento`)});
  (it.mods||[]).forEach(m=>{if(m&&m.alvo&&+m.valor)out.push(`${sgn(+m.valor)} ${nomeStat(m.alvo)}`)});
  return out.join(', ');
}
function paneNotas(f){
  const ta=(k,l)=>fld(l,`<textarea class="inp" data-f="${k}" rows="5">${h(f[k])}</textarea>`);
  return `<div class="grid g2">${ta('historia','História')}${ta('aparencia','Aparência')}${ta('personalidade','Personalidade')}${ta('anotacoes','Anotações da missão')}</div>${fxNotasExtra(f)}`;
}

/* ============================== MESA (fontes e regras) ============================== */
function renderMesa(){
  const t=S.mesaTab;const tabs=[['fontes','Livros e suplementos'],['regras','Regras opcionais'],['auto','Automação']];
  let body='';const trava='';
  if(t==='fontes'){
    const pk=pacotesHB();
    body=`<p class="hint">Ligue os livros e suplementos usados na sua mesa. Origens, classes, trilhas, poderes, rituais, itens, aliados e regras de cada um só aparecem quando ele está ligado. Vale para todas as fichas.</p>
     <div class="toggles">${D.fontes.filter(x=>!x.viaRegra).map(x=>tgl(`fonte-${x.id}`,x.nome,x.desc,fonteOn(x.id),x.fixa?'disabled':`${trava}data-act="tglFonte" data-id="${x.id}"`,x.sigla,contaFonte(x.id))).join('')}</div>
     <div class="sec-h" style="margin-top:8px"><h2>Pacotes de homebrew</h2></div>
     ${pk.length?`<div class="toggles">${pk.map(p=>tgl('pk-'+slug(p),p,'Conteúdo criado na aba Homebrew.',pacoteOn(p),`data-act="tglPacote" data-id="${h(p)}"`,'★',HB_TYPES.reduce((s,[k])=>s+(S.hb[k]||[]).filter(x=>(x.pacote||'Minha mesa')===p).length,0))).join('')}</div>`:'<p class="hint">Você ainda não criou homebrew. Na aba Homebrew, cada criação pertence a um pacote com nome; os pacotes aparecem aqui para ligar e desligar.</p>'}`;
  }else if(t==='regras'){
    const grupos={};D.regras.forEach(x=>{if(!fonteOn(x.fonte))return;(grupos[x.fonte]=grupos[x.fonte]||[]).push(x)});
    body=`<p class="hint">Regras de “uso de perícia” aparecem dentro da perícia correspondente (clique no nome dela) quando ligadas. As demais mudam cálculos ou liberam botões quando ligadas (por exemplo, Determinação troca PE e Sanidade por PD).</p>`+
     Object.entries(grupos).map(([fid,list])=>`<div class="sec-h" style="margin-top:6px"><h2>${h(FONTE(fid).nome)}</h2></div><div class="toggles">${list.map(x=>tgl('r-'+x.id,x.nome,x.desc,regraOn(x.id),`${trava}data-act="tglRegra" data-id="${x.id}"`,x.efeito?'automático':/novo uso de/i.test(x.nome)?'uso de perícia':'referência',x.requer?'Complementa: '+regraRotulo(x.requer):'')).join('')}</div>`).join('');
  }else{
    const a=cfgR().auto;
    body=`<div class="toggles">
     ${tgl('a-cp','Custo do Paranormal automático','Ao conjurar, rola Ocultismo (DT 20 + custo) e desconta a Sanidade (ou PD) perdida, incluindo a perda permanente ao falhar por 5 ou mais.',a.custoParanormal,trava+'data-act="tglAuto" data-id="custoParanormal"')}
     ${tgl('a-tr','Transcender automático','Poderes paranormais escolhidos com “Transcender” reduzem a Sanidade máxima (ou os PD) do agente.',a.transcender,trava+'data-act="tglAuto" data-id="transcender"')}
     ${tgl('a-ml','Lembrete do preço das maldições','Ao rolar um teste do atributo ligado a um item amaldiçoado equipado, mostra um botão para descontar 2 de Sanidade por maldição se falhar.',a.maldicao,trava+'data-act="tglAuto" data-id="maldicao"')}
     ${tgl('a-dm','Aviso de dano massivo','Ao perder metade ou mais dos PV de uma vez, lembra do teste de Fortitude.',a.massivo,trava+'data-act="tglAuto" data-id="massivo"')}
    </div>
    <div class="grid g4" style="margin-top:10px">${fld('Ações por interlúdio',`<input class="inp num" type="number" min="1" max="6" data-cfg="acoesInterludio" value="${+cfgR().acoesInterludio||2}" ${trava}>`)}</div>`;
  }
  return `<div class="sheet"><div class="sheet-head"><div class="name"><span class="eyebrow">Configuração da campanha</span><h2 class="bigh">Mesa</h2></div></div>
   <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button class="tab" role="tab" aria-selected="${t===k}" data-act="mesaTab" data-v="${k}">${l}</button>`).join('')}</div>
   <div class="pane">${regrasCampanhaHtml()}${body}</div></div>`;
}
function regraRotulo(id){const y=D.regras.find(z=>z.id===id);return y?`${y.nome} (${FONTE(y.fonte).sigla})`:id}
function contaFonte(id){const n=['origens','trilhas','poderes','rituais','itens'].reduce((s,k)=>s+(D[k]||[]).filter(x=>x.fonte===id).length,0);return n+' itens'}
function tgl(id,nome,desc,on,attrs,tag='',extra=''){
  return `<label class="tgl ${on?'on':''}" for="${id}"><input type="checkbox" id="${id}" ${on?'checked':''} ${attrs}><span class="sw" aria-hidden="true"></span><span class="tx"><span class="tl-h"><b>${h(nome)}</b>${tag?` <span class="badge">${h(tag)}</span>`:''}${extra?` <span class="badge acc">${h(extra)}</span>`:''}</span><small>${h(desc)}</small></span></label>`}

/* ---------- DT calculada nos textos ----------
   “DT Agi”, “DT Int+5”, “DT Pre” etc. em descrições de itens, poderes e habilidades ganham o valor ao lado:
   10 + limite de PE + atributo (+ bônus escrito). Vale para a ficha aberta. */
const DT_ATTR={agi:'AGI',agilidade:'AGI',for:'FOR','força':'FOR',forca:'FOR',int:'INT',intelecto:'INT',pre:'PRE','presença':'PRE',presenca:'PRE',vig:'VIG',vigor:'VIG'};
const DT_RE=/\bDT\s*(Agilidade|Agi|Força|For|Intelecto|Int|Presença|Pre|Vigor|Vig)\b(\s*\+\s*(\d+))?/gi;
/* Habilidade Aprimorada: escolhe um ritual conhecido ou uma habilidade/poder/origem que tenha DT no texto. */
function aprimoradaSel(p,f,r){const temDT=t=>/\bDT\b/.test(String(t||''));const com=[],sem=[];const pus=(o,dt)=>(dt?com:sem).push(o);
  const rits=[...new Set([...(f.rituais||[]),...(r.ritConcedidos||[])])].map(id=>byId('rituais',id)).filter(Boolean).sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
  rits.forEach(x=>com.push(['rit:'+x.id,'Ritual: '+x.nome]));
  if(r.o)pus(['hab:'+slug(r.o.poderNome||'Poder de origem'),'Origem: '+(r.o.poderNome||r.o.nome)],temDT(r.o.poderDesc));
  /* Todas as habilidades da classe e da trilha (as que ainda não chegaram mostram o NEX). */
  const habsDe=(dono,rot)=>(dono&&dono.habilidades||[]).forEach(x=>{if(!x.nome||['Aumento de Atributo','Grau de Treinamento','Versatilidade','Trilha'].includes(x.nome))return;
    const fut=!r.habs.includes(x);pus(['hab:'+slug(x.nome),`${rot}: ${x.nome}${fut?` (${r.est?'estágio '+x.nex:'NEX '+x.nex+'%'})`:''}`],temDT(x.desc))});
  habsDe(r.t,'Trilha');habsDe(r.c,'Classe');
  (r.habs||[]).filter(x=>!(r.t&&(r.t.habilidades||[]).includes(x))&&!(r.c&&(r.c.habilidades||[]).includes(x))).forEach(x=>pus(['hab:'+slug(x.nome),'Habilidade: '+x.nome],temDT(x.desc)));
  f.poderes.map(q=>byId('poderes',q.ref)).filter(d=>d&&d.id!=='ger_habilidade_aprimorada').forEach(d=>pus(['pod:'+d.id,'Poder: '+d.nome],temDT(d.desc)||temDT(d.afinidade)));
  const uniq=l=>l.filter((o,i)=>l.findIndex(y=>y[0]===o[0])===i);const v=r.dtAprim&&p.escolha?r.dtAprim[p.escolha]:0;
  return `<label class="fld"><span>DT aprimorada de</span><select class="inp" data-pod="${p.uid}" data-k="escolha">${opt('','Escolha…',p.escolha)}
    ${uniq(com).map(([k,l])=>opt(k,l,p.escolha)).join('')}
    ${uniq(sem).filter(([k])=>k===p.escolha&&!com.some(c=>c[0]===k)).map(([k,l])=>opt(k,l,p.escolha)).join('')}</select></label>
   ${p.escolha?`<p class="hint" style="margin:0">+${v} na DT${v===5?' (escolhida duas vezes)':''}.</p>`:'<p class="hint" style="margin:0">Rituais e habilidades com DT. Escolha a mesma duas vezes (pegando o poder de novo) para +5.</p>'}`}
function dtAplicar(raiz){
  const f=F();if(!raiz||!f||!f.classe)return;let r;try{r=calc(f)}catch(e){return}
  const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('input,textarea,select,option,script,style,.dt-calc'))return NodeFilter.FILTER_REJECT;
    DT_RE.lastIndex=0;return DT_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  const nos=[];let n;while((n=w.nextNode()))nos.push(n);
  nos.forEach(no=>{if(no.nextSibling&&no.nextSibling.classList&&no.nextSibling.classList.contains('dt-calc'))return;
    const txt=no.nodeValue;const frag=document.createDocumentFragment();let ult=0;DT_RE.lastIndex=0;let m;
    while((m=DT_RE.exec(txt))){const at=DT_ATTR[m[1].toLowerCase()];if(!at)continue;const extra=+(m[3]||0);const k=(no.parentElement.closest('[data-dtk]')||{}).dataset;const ap=k&&k.dtk?(r.dtAprim||{})[k.dtk]||0:0;const v=10+(r.peLim||0)+(r.A[at]||0)+extra+ap;
      frag.appendChild(document.createTextNode(txt.slice(ult,m.index+m[0].length)));
      const sp=document.createElement('span');sp.className='dt-calc';sp.textContent=` (${v})`;sp.title=`DT ${v} = 10 + limite de PE (${r.peLim||0}) + ${at} (${r.A[at]||0})${extra?' + '+extra:''}${ap?' + '+ap+' (Habilidade Aprimorada)':''}`;frag.appendChild(sp);ult=m.index+m[0].length}
    if(!ult)return;frag.appendChild(document.createTextNode(txt.slice(ult)));no.parentNode.replaceChild(frag,no)});
}
