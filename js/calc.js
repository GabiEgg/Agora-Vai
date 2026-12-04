/* ============================== CÁLCULOS ============================== */
function modos(f){
  const c=byId('classes',f.classe);
  return {c,det:efeitoRegra('determinacao'),pat:regraOn('evolucao_patentes'),nivelSep:regraOn('nex_experiencia'),est:!!(c&&c.estagios)};
}
function patenteIdx(f){let i=0;PATENTES.forEach((p,k)=>{if((+f.pp||0)>=p.pp)i=k});return i}
/* Progresso usado para liberar habilidades: estágio (Sobrevivente) ou NEX. */
const progresso=(f,m)=>m.est?(+f.estagio||1):f.nex;
function nivelDe(f,m){if(m.est)return Math.max(1,Math.min(5,+f.estagio||1));if(m.nivelSep)return Math.max(1,Math.min(20,+f.nivel||1));return nivelNex(f.nex)}
function escolhasClasse(c){if(!c||!c.periciasEscolha)return [];
  return String(c.periciasEscolha).split(';').map(g=>g.split('|').map(s=>resolvePer(s.trim())).filter(Boolean)).filter(g=>g.length)}
function resolvePer(s){if(!s)return null;const n=slug(s);const p=pericias().find(x=>x.id===s||slug(x.nome)===n);return p?p.id:null}
function origemDe(f){const o=byId('origens',f.origem);if(!o)return {o:null,per:[],mods:[]};
  const op=o.opcoes&&o.opcoes[+f.origemOpcao||0];
  return {o,op,per:op?op.pericias:(o.pericias||[]),mods:(o.mods||[]).concat(op?op.mods||[]:[])}}
/* Itens: categoria efetiva com modificações e maldições. */
/* Elemento do poder (Resistir a Elemento conta como poder do elemento escolhido). */
const elemPoder=(d,p)=>d.escolheElemento?(p&&p.escolha)||'':d.elemento;
function modsDoItem(it){return (it.modsAplicadas||[]).map(id=>byId('modificacoes',id)).filter(Boolean)}
const TIPOS_GERAIS=['acessorio','explosivo','operacional','medicamento','geral'];
/* Item favorito (Ferramenta Favorita, Mochila de Utilidades, Ferramentas Paranormais): −I categoria. */
/* Drone de combate tático (AS#09): tipos e o que cada um dá ao agente enquanto o drone está equipado (como aliado). */
const DRONE_TIPOS={atirador:{nome:'Atirador',bonus:'+1d20 em testes de ataque',dados:{luta:1,pontaria:1},acao:{pe:2,nome:'+2d8 de dano balístico',dano:'2d8'}},
  espiao:{nome:'Espião',bonus:'+1d20 em Investigação e Percepção; visão no escuro',dados:{investigacao:1,percepcao:1},acao:{pe:2,nome:'visão térmica e captar rádio'}},
  hacker:{nome:'Hacker',bonus:'+1d20 em Tecnologia; hackeia à distância',dados:{tecnologia:1}},
  inteligente:{nome:'Inteligente',bonus:'opera por comando de voz',acao:{pe:2,nome:'braços que carregam 5 espaços'}},
  medico:{nome:'Médico',bonus:'treinado em Medicina (ou +1d20)',medicina:true,acao:{pe:2,nome:'cura 2d8+2',cura:'2d8+2'}},
  protetor:{nome:'Protetor',bonus:'+5 Defesa',defesa:5,acao:{pe:2,nome:'+5 em um teste de resistência'}},
  utilitario:{nome:'Utilitário',bonus:'+1d20 na perícia escolhida',util:true,acao:{pe:3,nome:'repetir um teste que falhou'}}};
const droneItem=it=>!!(it&&it.aliado);
const catFavOk=(it,r)=>(r.catFav||[]).some(x=>!x.tipos||x.tipos.includes(it.tipo));
function catItem(it,r){const ms=modsDoItem(it);let c=+it.cat||0;if(droneItem(it)&&Array.isArray(it.droneTipos)){const ext=Math.max(0,it.droneTipos.length-1);c+=Math.max(0,ext-(r&&!it.droneSegundo?r.droneLivres||0:r&&it.droneSegundo?r.droneLivres2||0:0))} /* cada modificação: outro tipo e +I; as do Piloto de Drone não contam */let mald=0;ms.forEach(m=>{if(m.maldicao){c+=mald?1:2;mald++}else c+=1});
  if(r){if(r.catRedGeral&&TIPOS_GERAIS.includes(it.tipo))c-=r.catRedGeral;if(it.favorita&&r.favorita)c-=r.favorita;if(it.catFav&&catFavOk(it,r))c-=1}
  return Math.max(0,c)}
function espItem(it){const ms=modsDoItem(it);return Math.max(0,(+it.esp||0)+ms.reduce((s,m)=>s+((m.efeitos||{}).esp||0),0))}
function aplicaMod(m,it){const a=m.aplica;if(m.id==='mod_aprimorado_acessorio'&&it.ref==='it_mochila_militar'&&regraOn('mochila_aprimorada'))return true;if(a==='arma')return it.tipo==='arma';if(a==='paranormal')return it.tipo==='paranormal';if(a==='corpo')return it.tipo==='arma'&&it.forma==='corpo';
  if(a==='fogo')return it.tipo==='arma'&&(it.forma==='fogo'||it.forma==='disparo');if(a==='granada')return it.tipo==='explosivo';if(a==='lancachamas')return it.ref==='it_lanca_chamas'||/lança-chamas/i.test(it.nome||'');return it.tipo===a}

function condicoesAtivas(f,r){
  const imune=r.imuneCond||new Set();const set=new Map();const add=(id,orig)=>{if(set.has(id)||imune.has(id))return;const c=byId('condicoes',id);if(!c)return;set.set(id,{c,orig});(c.inclui||[]).forEach(x=>add(x,c.nome))};
  (f.condicoes||[]).forEach(x=>add(x.id||x,null));
  if(r.pvMax){if(r.pv<=0)add('morrendo','auto');else if(r.pv<=r.pvMax/2)add('machucado','auto')}
  if(!r.det&&r.sanMax){if(r.san<=0)add('enlouquecendo','auto');else if(r.san<r.sanMax/2)add('perturbado','auto')}
  return set;
}

/* Calcula com as regras desta ficha (gerais, próprias ou da campanha). */
function calc(f){const p=S._cfgCtx;S._cfgCtx=cfgFicha(f);try{return calc0(f)}finally{S._cfgCtx=p}}
function calc0(f){
  const M=modos(f);const {c,det}=M;const prog=progresso(f,M);const lv=nivelDe(f,M);
  const og=origemDe(f);const o=og.o;const t=byId('trilhas',f.trilha);
  const r={c,o,og,t,lv,prog,det,pat:M.pat,est:M.est,nivelSep:M.nivelSep,alertas:[]};
  const mods=[];const add=(list,fonte)=>(list||[]).forEach(m=>m&&m.alvo&&mods.push({alvo:m.alvo,valor:+m.valor||0,attr:m.attr,mult:m.mult,fonte}));
  const flags=[];const flag=(x,fonte)=>{if(x)flags.push({...x,_fonte:fonte})};
  add(og.mods,o?(o.poderNome||o.nome):'');flag(o,o&&o.poderNome);
  const habs=[];
  const hk=(dono,x)=>dono.id+':'+x.nome;r.hk=hk;
  let nTrilha=0;
  if(c)(c.habilidades||[]).forEach(x=>{if(+x.nex<=prog){habs.push(x);add(x.mods,x.nome);flag({...x,escolha:(f.habEscolhas||{})[hk(c,x)]},x.nome)}});
  if(t)(t.habilidades||[]).forEach(x=>{if(+x.nex<=prog){nTrilha++;habs.push(x);add(x.mods,x.nome);flag({...x,escolha:(f.habEscolhas||{})[hk(t,x)]},x.nome)}});
  /* Versatilidade (NEX 50%): um poder de classe a mais ou a primeira habilidade de outra trilha da classe. */
  r.versPoder=false;r.versHab=null;
  const vers=c&&(c.habilidades||[]).find(x=>x.nome==='Versatilidade'&&+x.nex<=prog);
  if(vers){const esc=(f.habEscolhas||{})[hk(c,vers)]||'';const t2=esc.startsWith('trilha:')?byId('trilhas',esc.slice(7)):null;const x2=t2&&t2.id!==(t&&t.id)&&(t2.habilidades||[])[0];
    if(x2){habs.push(x2);add(x2.mods,x2.nome);flag({...x2,escolha:(f.habEscolhas||{})[hk(t2,x2)]},x2.nome);r.versHab={t:t2,x:x2}}else r.versPoder=true}
  r.nTrilha=nTrilha;
  r.habs=habs;
  /* Poderes. Afinidade (livro, p. 114): com afinidade no elemento, o poder paranormal pode ser escolhido
     uma segunda vez para receber o benefício "Afinidade". Essa 2ª escolha é uma cópia com afinDe = uid da 1ª.
     Expansão de Conhecimento concede poderes de outra classe (escolha na 1ª cópia e, com afinidade, na 2ª). */
  const pods0=f.poderes.map(p=>({p,d:byId('poderes',p.ref)})).filter(x=>x.d);
  r.afinPod=new Set();const pods=[];
  pods0.forEach(x=>{if(x.p.afinDe){const b=pods0.find(y=>y.p.uid===x.p.afinDe&&!y.p.afinDe);x.afinCopia=true;x.base=b||null;
      x.ativa=!!b&&!!f.afinidade&&elemPoder(b.d,b.p)===f.afinidade;if(x.ativa)r.afinPod.add(b.p.uid)}
    pods.push(x)});
  /* Regra da casa "Afinidade automática": o benefício vale já na 1ª escolha. */
  if(regraOn('afinidade_automatica')&&f.afinidade)pods0.forEach(x=>{if(!x.afinCopia&&x.d.afinidade&&elemPoder(x.d,x.p)===f.afinidade&&!r.afinPod.has(x.p.uid)){x.autoAfin=true;r.afinPod.add(x.p.uid)}});
  pods0.filter(x=>x.d.id==='par_expansao_de_conhecimento'&&(!x.afinCopia||x.ativa)).forEach(x=>{const sub=x.p.escolha&&byId('poderes',x.p.escolha);
    if(sub)pods.push({p:{uid:x.p.uid+'#exp',ref:sub.id,escolha:x.p.subEscolha,extra:true},d:sub,via:x.p.uid});
    const sub2=x.autoAfin&&x.p.escolha2&&byId('poderes',x.p.escolha2);
    if(sub2)pods.push({p:{uid:x.p.uid+'#exp2',ref:sub2.id,escolha:x.p.subEscolha2,extra:true},d:sub2,via:x.p.uid})});
  r.pods=pods;
  pods.forEach(x=>{const {p,d}=x;
    if(x.afinCopia){if(x.ativa){add(d.modsAfinidade,d.nome+' (afinidade)');if(d.afin)flag({...d.afin,escolha:x.base.p.escolha,_afin:true},d.nome+' (afinidade)')}return}
    add(d.mods,d.nome);flag({...d,escolha:p.escolha},d.nome);
    /* Flashback (Especialista): recebe o poder da origem escolhida, com os bônus automáticos dela. */
    if(d.id==='esp_flashback'&&p.escolha){const ob=byId('origens',p.escolha);if(ob&&ob.id!==f.origem){const nm=(ob.poderNome||ob.nome)+' (Flashback)';add(ob.mods,nm);flag({...ob,escolha:p.escolhaOrigem},nm)}}
    if(x.autoAfin){add(d.modsAfinidade,d.nome+' (afinidade)');if(d.afin)flag({...d.afin,escolha:p.escolha,_afin:true},d.nome+' (afinidade)')}});
  /* Dominar Habilidade Ritualística: a próxima habilidade (respeitando o NEX) de outra trilha de ocultista;
     conta a já recebida por Versatilidade e as cópias anteriores do poder para a mesma trilha. */
  r.dominar={};{const cont={};if(r.versHab)cont[r.versHab.t.id]=1;
    pods.filter(({d})=>d.id==='ocu_dominar_habilidade_ritualistica').forEach(({p})=>{const t3=p.escolha&&byId('trilhas',p.escolha);if(!t3||t3.id===(t&&t.id))return;
      const i=cont[t3.id]||0;cont[t3.id]=i+1;const x3=(t3.habilidades||[])[i];if(!x3){r.dominar[p.uid]={t:t3,x:null};return}
      if(+x3.nex>prog){r.dominar[p.uid]={t:t3,x:x3,bloq:true};return}
      habs.push(x3);add(x3.mods,x3.nome);flag({...x3,escolha:(f.habEscolhas||{})[hk(t3,x3)]},x3.nome);r.dominar[p.uid]={t:t3,x:x3}})}
  const inv=f.inventario;
  inv.forEach(it=>{if(!it.equipado)return;const n0=mods.length;add(it.mods,it.nome);modsDoItem(it).forEach(m=>{const e=m.efeitos||{};
    if(e.defesa)mods.push({alvo:'defesa',valor:e.defesa,fonte:m.nome,equip:true});if(e.deslocamento)mods.push({alvo:'deslocamento',valor:e.deslocamento,fonte:m.nome});
    if(e.pericia&&e.pericia.id)mods.push({alvo:'per:'+e.pericia.id,valor:+e.pericia.valor||0,fonte:m.nome});
    else if(e.pericia&&typeof e.pericia==='object')Object.entries(e.pericia).forEach(([k,v])=>mods.push({alvo:'per:'+k,valor:v,fonte:m.nome}));
    if(e.bonusPericia&&it.ref==='it_mochila_militar'&&regraOn('mochila_aprimorada'))mods.push({alvo:'carga',valor:e.bonusPericia,fonte:m.nome+' (mochila)'});
    if(e.pv)mods.push({alvo:'pv',valor:e.pv,fonte:m.nome});if(e.pe)mods.push({alvo:'pe',valor:e.pe,fonte:m.nome});if(e.dt)mods.push({alvo:'dtRitual',valor:e.dt,fonte:m.nome})});
    mods.slice(n0).forEach(x=>x.equip=true)});
  /* Monstruoso (Especialista/Ocultista): penalidade em Diplomacia, Enganação e Intuição. Vale só a maior
     (–2 → –5 → –1d20 → –2d20), numa linha só. */
  {const pd=flags.filter(x=>x.penSocD),pn=flags.filter(x=>x.penSoc);
   if(pd.length){const x=pd.reduce((a,b)=>b.penSocD<a.penSocD?b:a);flags.push({dadosPer:Object.fromEntries(['diplomacia','enganacao','intuicao'].map(k=>[k,x.penSocD])),_fonte:x._fonte});
     ['diplomacia','enganacao','intuicao'].forEach(k=>mods.push({alvo:'per:'+k,valor:0,txt:x.penSocD+'d20',fonte:x._fonte}))}
   else if(pn.length){const x=pn.reduce((a,b)=>b.penSoc<a.penSoc?b:a);['diplomacia','enganacao','intuicao'].forEach(k=>mods.push({alvo:'per:'+k,valor:x.penSoc,fonte:x._fonte}))}}
  /* Habilidade Aprimorada (AS#01): +2 na DT da habilidade ou ritual escolhido; escolhido duas vezes, +5. */
  {const n={};pods.forEach(({p,d})=>{if(d.id==='ger_habilidade_aprimorada'&&p.escolha)n[p.escolha]=(n[p.escolha]||0)+1});
   r.dtAprim=Object.fromEntries(Object.entries(n).map(([k,c])=>[k,c>=2?5:2]))}
  /* Piloto de Drone: modificações gratuitas (fora do limite de categoria): 1 em NEX 40%, 3 em 65%, 6 em 99% (ou um 2º drone com 3). */
  r.droneLivres=t&&t.id==='piloto_drone'?[0,0,1,3,6][Math.min(4,nTrilha)]:0;r.droneLivres2=t&&t.id==='piloto_drone'&&nTrilha>=4?3:0;
  r.drones=inv.filter(it=>droneItem(it)&&it.equipado);
  r.drones.forEach(it=>(it.droneTipos||[]).forEach(k=>{const d=DRONE_TIPOS[k];if(!d)return;const fonte=`${it.nome} (${d.nome})`;
    if(d.dados)flags.push({dadosPer:{...d.dados},_fonte:fonte});if(d.defesa)mods.push({alvo:'defesa',valor:d.defesa,fonte});
    if(d.util&&it.droneUtil)flags.push({dadosPer:{[it.droneUtil]:1},_fonte:fonte});
    if(d.medicina){if((+f.pericias.medicina||0)>=5)flags.push({dadosPer:{medicina:1},_fonte:fonte});else flags.push({treinaOu2:'medicina',treinaValor:0,_fonte:fonte})}}));
  /* Efeitos personalizados dos itens (editor "Efeitos automáticos" no item). */
  const ie={ataque:0,margem:0,arma:[],ritCusto:[],ritDano:[],ritDt:{},attr:{},rd:[],notas:[]};r.ie=ie;
  itemEfAtivos(f).forEach(e=>{const v=+e.v||0;const d=EF_ITEM[e.t]||{};
    if(d.alvo)mods.push({alvo:d.alvo,valor:v,fonte:e.fonte,equip:true});
    else if(e.t==='per'){if(e.k)mods.push({alvo:'per:'+e.k,valor:v,fonte:e.fonte})}
    else if(e.t==='attr'){if(e.k)ie.attr[e.k]=(ie.attr[e.k]||0)+v}
    else if(e.t==='ataque')ie.ataque+=v;else if(e.t==='margem')ie.margem+=v;
    else if(e.t==='danoArma'){if(String(e.v||'').trim())ie.arma.push({k:e.k||'',v:String(e.v).trim(),fonte:e.fonte})}
    else if(e.t==='ritCusto'){if(v)ie.ritCusto.push({k:e.k||'',v,fonte:e.fonte})}
    else if(e.t==='ritDano'){if(String(e.v||'').trim())ie.ritDano.push({k:e.k||'',v:String(e.v).trim(),fonte:e.fonte})}
    else if(e.t==='ritDt'){if(e.k)ie.ritDt[e.k]=(ie.ritDt[e.k]||0)+v;else mods.push({alvo:'dtRitual',valor:v,fonte:e.fonte})}
    else if(e.t==='rd'){if(v)ie.rd.push(`${e.k||'RD'} ${v} (${e.fonte})`)}
    else if(e.t==='nota'){if(e.v)ie.notas.push({v:String(e.v),fonte:e.fonte})}});
  const aliados=(f.aliados||[]).filter(a=>a.ativo&&a.ref).map(a=>({a,d:byId('aliados',a.ref)})).filter(x=>x.d);r.aliados=aliados;
  aliados.forEach(({a,d})=>{const b=d.bonusEf||{};add(b.mods,d.nome);if(b.per)Object.entries(b.per).forEach(([k,v])=>mods.push({alvo:'per:'+k,valor:v,fonte:d.nome}));if(b.deslocamento)mods.push({alvo:'deslocamento',valor:b.deslocamento,fonte:d.nome})});
  add(f.mods,'Manual'); /* Bônus permanentes manuais (Dossiê → Modificadores) */
  if(regraOn('idade'))(f.desvantagens||[]).forEach(id=>{const dv=D.desvantagensIdade.find(x=>x.id===id);if(dv)add(dv.mods,dv.nome)});
  // bônus e efeitos ativos (aba Bônus)
  const ef={defesa:0,ataque:0,dano:0,margem:0,mult:0,pericias:0,attr:{},per:{},dadosPer:{},danoArma:[],danoArmaDist:[],rd:[],resistPar:0,testes:0,dt:0,testesAttr:{},desloc:0};
  // Efeitos de rituais só acumulam se forem em alvos diferentes (arma × agente) ou em estatísticas
  // diferentes; na mesma estatística e no mesmo alvo vale o maior. Equipamento e poderes sempre somam.
  // ef.acumula: o efeito soma com outros rituais (ex.: Armadura de Sangue); ef.semEquip: não soma com a Defesa de equipamento (vale o maior).
  const contrib=[];const poe=(stat,v,b)=>{const rit=b.ritual!==false;const e={...((ritualDe(b)||{}).ef||{}),...(b.ef||{})};
    if(e.semEquip&&stat==='defesa'){defSemEquip.push({v,nome:b.nome});return}
    contrib.push({stat:rit?alvoEf(b)+'|'+stat:stat,v,nome:b.nome,ritual:rit&&!e.acumula})};
  const defSemEquip=[];const imuneEf=new Set();
  (f.bonus||[]).forEach(b=>{
    if(b.alvo&&!isNaN(+b.valor)&&b.tipo==='fixo'){mods.push({alvo:b.alvo,valor:+b.valor,fonte:b.nome})}
    let e=b.ef;if(!e)return;
    if(b.cont&&e.cont){e={...e};Object.entries(e.cont.por||{}).forEach(([k,v])=>e[k]=(+b.cont.atual||0)*v)} /* ex.: Embaralhar, +2 Defesa por cópia restante */
    if(e.imune)e.imune.forEach(id=>imuneEf.add(id));
    if(e.dt)ef.dt+=+e.dt;
    ['defesa','ataque','margem','mult','pericias','resistPar'].forEach(k=>{if(e[k])poe(k,+e[k],b)});
    if(e.attr&&e.valor)poe('attr:'+(b.attrEscolhido||String(e.attr).split('|')[0]),+e.valor,b);
    if(e.pericia)poe('per:'+e.pericia.id,+e.pericia.valor,b);
    if(e.dadosPer)Object.entries(e.dadosPer).forEach(([k,v])=>poe('dadosPer:'+k,+v,b));
    if(e.testesAttr)Object.entries(e.testesAttr).forEach(([k,v])=>poe('testesAttr:'+k,+v,b));
    if(e.deslocamento)poe('desloc',+e.deslocamento,b);
    if(e.danoArma)poe('danoArma:'+(/d/i.test(String(e.danoArma))?'dados':'fixo'),e.danoArma,b); /* dado elemental e dano fixo acumulam entre si */
    if(e.rd)String(e.rd).split(/[,;]/).forEach(t=>{const mm=t.trim().match(/^(.*?)\s*(\d+)$/);if(mm)poe('rd:'+mm[1].trim(),+mm[2],b);else poe('rdTxt:'+t.trim(),t.trim(),b)});
  });
  const peso=v=>typeof v==='number'?v:String(v).split('+').reduce((s,t)=>{const d=t.match(/(\d*)d(\d+)/);return s+(d?(+(d[1]||1))*(+d[2]+1)/2:(+t||0))},0);
  const melhor={};const naoAcumula=[];const somados=[];
  const disputa=(stat,c,x)=>{if(peso(c.v)>peso(x.v)){naoAcumula.push({stat,vale:c,ignorado:x});return c}naoAcumula.push({stat,vale:x,ignorado:c});return x};
  contrib.forEach(c=>{if(!c.ritual){somados.push(c);return}const x=melhor[c.stat];melhor[c.stat]=x?disputa(c.stat,c,x):c});
  // "+X em todos os testes" do agente disputa com "+X no ataque" e "+X numa perícia" de outro ritual do agente.
  const tod=melhor['agente|pericias'];ef.fonte={};
  if(tod){Object.keys(melhor).filter(k=>(k==='agente|ataque'||k.startsWith('agente|per:'))&&melhor[k].nome!==tod.nome).forEach(k=>{const x=melhor[k];
    disputa(k,x,tod)})}
  ef.ataqueArma=0;ef.fonte.pericias=tod?tod.nome:'';
  Object.entries(melhor).map(([stat,c])=>[stat,c.v,c.nome]).concat(somados.map(c=>[c.stat,c.v,c.nome])).forEach(([stat,v,nome])=>{
    const cat=stat.includes('|')?stat.split('|')[0]:'';const [k,sub]=stat.replace(/^[a-z]+\|/,'').split(/:(.*)/);
    if(k==='ataque'&&cat==='arma')ef.ataqueArma+=v;
    else if(['defesa','ataque','margem','mult','pericias','resistPar'].includes(k)){ef[k]+=v;if(k==='ataque'&&cat)ef.fonte.ataque=nome}
    else if(k==='attr')ef.attr[sub]=(ef.attr[sub]||0)+v;else if(k==='per'){ef.per[sub]=(ef.per[sub]||0)+v;if(cat)ef.fonte['per:'+sub]=nome}
    else if(k==='dadosPer')ef.dadosPer[sub]=(ef.dadosPer[sub]||0)+v;else if(k==='testesAttr')ef.testesAttr[sub]=(ef.testesAttr[sub]||0)+v;else if(k==='desloc')ef.desloc+=v;else if(k==='danoArma'){ef.danoArma.push(v);if(/^Amaldiçoar Arma/.test(nome||''))ef.danoArmaDist.push(v)}
    else if(k==='rd')ef.rd.push(sub+' '+v);else if(k==='rdTxt')ef.rd.push(v)});
  ef.naoAcumula=naoAcumula;
  if(f.formaSuprema&&regraOn('mascaras')){ef.defesa+=10;ef.testes+=5;ef.dt+=5}
  r.ef=ef;r.mods=mods;r.flags=flags;
  // Efeitos automáticos de habilidades (definidos em build.js: HAB, HAB_CLASSE, POD)
  const somaF=k=>flags.reduce((s2,x)=>s2+(+x[k]||0),0),maxF=k=>flags.reduce((s2,x)=>Math.max(s2,+x[k]||0),0);
  r.margemTodos=somaF('margem');r.margemCorpo=somaF('margemCorpo');r.multTodos=somaF('mult');
  r.favorita=maxF('favorita');r.favoritaMargem=maxF('favoritaMargem');r.favoritaDado=maxF('favoritaDado');
  r.danoForma={};flags.forEach(x=>Object.entries(x.danoForma||{}).forEach(([k,v])=>r.danoForma[k]=(r.danoForma[k]||0)+v));
  r.danoAttrForma={};flags.forEach(x=>Object.assign(r.danoAttrForma,x.danoAttrForma||{}));
  r.danoAttrMunicao=flags.filter(x=>x.danoAttrMunicao).map(x=>x.danoAttrMunicao);
  r.dtElem={};flags.forEach(x=>{if(x.dtElem&&x.escolha)r.dtElem[x.escolha]=(r.dtElem[x.escolha]||0)+x.dtElem});Object.entries(ie.ritDt).forEach(([k,v])=>r.dtElem[k]=(r.dtElem[k]||0)+v);flags.forEach(x=>{if(x.dtElemTrilha&&f.trilhaElemento)r.dtElem[f.trilhaElemento]=(r.dtElem[f.trilhaElemento]||0)+x.dtElemTrilha});
  r.ritDanoAttrs=flags.filter(x=>x.ritDanoAttr).map(x=>x.ritDanoAttr);
  r.imuneCond=new Set([...flags.flatMap(x=>x.imuneCond||[]),...imuneEf]);
  r.bonusTeste=flags.filter(x=>x.bonusTeste).flatMap(x=>[].concat(x.bonusTeste));
  r.ritConcedidos=[...new Set(flags.flatMap(x=>(x.ritConcedido||[]).concat(x.ritConcedidoElem&&f.trilhaElemento?x.ritConcedidoElem[f.trilhaElemento]||[]:[])).concat(f.inventario.filter(i=>i.equipado&&i.ritConcedido).flatMap(i=>i.ritConcedido)))];
  r.ataqueOcultismo=flags.some(x=>x.ataqueOcultismo);r.gladiador=maxF('gladiador');r.critMaxFogo=flags.some(x=>x.critMaxFogo);
  r.furtivo=flags.some(x=>x.furtivo);r.ataqueEspecial=flags.some(x=>x.ataqueEspecial);r.perito=flags.some(x=>x.perito);r.peritoMax=2+flags.filter(x=>x.peritoExtra).length;
  r.catFav=flags.filter(x=>x.catFav).map(x=>({...x.catFav,fonte:x._fonte}));  r.catRedGeral=maxF('catRedGeral');r.castExtra=flags.flatMap(x=>x.castExtra||[]);
  r.flagelo=flags.filter(x=>x.flagelo).reduce((a,x)=>Math.min(a,x.flagelo),99);if(r.flagelo===99)r.flagelo=0;
  r.resistParHab=somaF('resistPar');r.peLimAcao=maxF('peLimAcao');
  r.rdHab=flags.filter(x=>x.rdTexto&&!(!x._afin&&flags.some(y=>y._afin&&y.rdTexto&&y._fonte===x._fonte+' (afinidade)'))).map(x=>x.rdTexto);
  const rdEl=flags.filter(x=>x.rdElem&&x.escolha).reduce((o2,x)=>(o2[x.escolha]=Math.max(o2[x.escolha]||0,x.rdElem),o2),{});
  Object.entries(rdEl).forEach(([k,v])=>r.rdHab.push(`${ELEM[k]} ${v}`));
  const m=k=>mods.filter(x=>x.alvo===k).reduce((s,x)=>s+x.valor+(x.attr&&r.A?Math.floor((r.A[x.attr]||0)*(x.mult||1)):0),0);r.m=m;
  // atributos
  const el=t&&t.elementoEscolha?f.trilhaElemento:'';r.trilhaElemento=el;
  const Abase={...f.atributos};inv.forEach(it=>{if(it.equipado)modsDoItem(it).forEach(mm=>Object.entries((mm.efeitos||{}).attr||{}).forEach(([k,v])=>Abase[k]=(Abase[k]||0)+v))});Object.entries(ie.attr).forEach(([k,v])=>Abase[k]=(Abase[k]||0)+v);flags.forEach(x=>{if(x.attrBonus)Object.entries(x.attrBonus).forEach(([k,v])=>Abase[k]=(Abase[k]||0)+v);
    if(el&&x.attrElem&&x.attrElem[el])Object.entries(x.attrElem[el]).forEach(([k,v])=>Abase[k]=(Abase[k]||0)+v)});
  const A={...Abase};Object.entries(ef.attr).forEach(([k,v])=>A[k]=(A[k]||0)+v);r.Abase=Abase;r.A=A;
  let peAttr=(flags.find(x=>x.peAttr)||{}).peAttr||'PRE',dtAttr='PRE';
  flags.forEach(x=>{if(el&&x.peAttrElem)peAttr=x.peAttrElem[el];if(el&&x.dtAttrElem)dtAttr=x.dtAttrElem[el]});r.peAttr=peAttr;r.dtAttr=dtAttr;
  // PV / PE / SAN / PD
  const ce=c&&D.extras.classesExtra[c.id]||{};const pIdx=patenteIdx(f);r.patIdx=pIdx;
  const por10=Math.floor((+f.nex||0)/10);
  const nTrans=pods.filter(x=>x.p.transcender&&!x.p.viaItem).length;r.nTrans=nTrans;
  if(c){
    if(M.pat&&ce.pat){r.pvMax=ce.pat.pv[0]+Abase.VIG+pIdx*(ce.pat.pv[1]+Abase.VIG)}
    else r.pvMax=+c.pvBase+Abase.VIG+(lv-1)*(+c.pvNex+Abase.VIG);
    r.pvMax+=m('pv')+m('pvBase')+m('pvNex')*lv+m('pvPor10')*por10;
    flags.forEach(x=>{if(x.pvEstagio&&M.est)Object.entries(x.pvEstagio).forEach(([e,v])=>{if(lv>=+e)r.pvMax+=v})}); /* Durão: +2 PV no 3º estágio */
    let pe=+c.peBase+Abase[peAttr]+(lv-1)*(+c.peNex+Abase[peAttr]);
    pe+=m('pe')+m('peNex')*lv+m('pePor10')*por10;
    if(flags.some(x=>x.peNexImpar))pe+=NEX_LIST.filter(n=>n<=f.nex&&n>5&&(n/5)%2===1).length;
    flags.forEach(x=>{if(x.peSomaAttr)pe+=Abase[x.peSomaAttr]||0});
    let san=+c.sanBase+(lv-1)*(+c.sanNex)+m('san')+m('sanNex')*lv;
    if(flags.some(x=>x.metadeSanInicial))san-=Math.floor(+c.sanBase/2);
    san-=nTrans*(+c.sanNex||0);san-=+f.sanPerm||0;
    if(det){
      let pd;
      if(M.pat&&ce.pat)pd=ce.pat.pd[0]+Abase.PRE+pIdx*(ce.pat.pd[1]+Abase.PRE);
      else pd=(ce.pdBase??(+c.peBase+2))+Abase[peAttr]+(lv-1)*((ce.pdNex??+c.peNex)+(ce.pdSemPre?0:Abase[peAttr]));
      pd+=m('pe')+m('peNex')*lv+m('pePor10')*por10;
      pd-=nTrans*(ce.pdNex??(+c.sanNex||0));pd-=+f.sanPerm||0;
      r.peMax=pd;r.sanMax=0;
    }else{r.peMax=pe;r.sanMax=san}
  }else{r.pvMax=r.peMax=r.sanMax=0}
  const retido=(f.retidos||[]).reduce((s,x)=>s+(+x.pe||0),0);r.retido=retido;r.peMax-=retido;
  if(f.formaSuprema&&regraOn('mascaras')){r.pvMax+=20;r.peMax+=10}
  ['pv','pe','san'].forEach(k=>{r[k+'Max']=Math.max(0,r[k+'Max']);r[k]=f[k]==null?r[k+'Max']:Math.min(f[k],r[k+'Max'])});
  r.pvTemp=+f.pvTemp||0;r.peTemp=+f.peTemp||0;
  // condições
  const conds=condicoesAtivas(f,r);r.conds=conds;
  const condEf={defesa:0,custoPE:0,desloc:null,dados:{}};
  conds.forEach(({c:cd})=>{const e=cd.efeitos||{};condEf.defesa+=+e.defesa||0;condEf.custoPE+=+e.custoPE||0;
    if(e.desloc!=null){if(e.desloc===0)condEf.desloc=0;else if(condEf.desloc!==0)condEf.desloc=e.desloc}
    Object.entries(e.dados||{}).forEach(([k,v])=>condEf.dados[k]=Math.min(condEf.dados[k]||0,v)) /* mesma penalidade não acumula */});
  (f.condicoes||[]).forEach(x=>{if(x.attr&&(x.id==='ferimento_debilitante'))condEf.dados[x.attr]=Math.min(condEf.dados[x.attr]||0,-1)});
  r.condEf=condEf;
  r.machucadoEf=[];
  if(conds.has('machucado')||conds.has('morrendo')){let attrV={};flags.forEach(x=>{const sm=x.seMachucado;if(!sm)return;
    if(sm.defesa){condEf.defesa+=sm.defesa;r.machucadoEf.push(`+${sm.defesa} Defesa (${x._fonte})`)}
    if(sm.rd)r.machucadoEf.push(sm.rd);
    if(sm.attrValor){const a=x.escolha||(x.escolheAttr||['FOR'])[0];attrV[a]=Math.max(attrV[a]||0,sm.attrValor)}});
    Object.entries(attrV).forEach(([a,v])=>{A[a]=(A[a]||0)+v;r.machucadoEf.push(`+${v} ${ATTR_NOME[a]} (enquanto machucado)`)})}
  // carga
  r.esp=inv.reduce((s,i)=>{let e=espItem(i);if(i.catFav&&(r.catFav||[]).some(x=>x.esp))e=Math.max(0,e-1);if(flags.some(x=>x.cargaInt)&&e===0.5)e=0.25;return s+e*(+i.qtd||1)},0);
  r.esp=Math.round(r.esp*100)/100;
  const forCarga=A.FOR+(flags.some(x=>x.cargaIntForca)?A.INT:0);
  r.carga=(forCarga>0?5*forCarga:2)+m('carga')+(flags.some(x=>x.cargaInt)?A.INT:0);
  r.sobrecarga=r.esp>r.carga;if(r.esp>2*r.carga)r.alertas.push('Carga acima do dobro do limite: o agente não consegue se mover.');
  const armad=inv.filter(i=>i.equipado&&i.tipo==='protecao');
  /* Proficiências: texto da classe + poderes/habilidades com prof:[...] ('arma:simples', 'arma:tatica', 'arma:tatica:fogo', 'protecao:leve'...). */
  r.prof=new Set();{const t=slug(c?c.proficiencias:'');if(/simples/.test(t))r.prof.add('arma:simples');if(/armas_taticas/.test(t))r.prof.add('arma:tatica');if(/armas_pesadas/.test(t))r.prof.add('arma:pesada');
    if(/protecoes_leves/.test(t))r.prof.add('protecao:leve');if(/protecoes_pesadas/.test(t))r.prof.add('protecao:pesada');flags.forEach(x=>(x.prof||[]).forEach(k=>r.prof.add(k)))}
  r.semProfProt=c?armad.filter(i=>!profItem(i,r)):[];
  r.cargaPenItens=armad.filter(i=>(i.mods||[]).some(mm=>mm.alvo==='carga_pen')).map(i=>({nome:i.nome,v:(i.mods||[]).filter(mm=>mm.alvo==='carga_pen').reduce((a,mm)=>a+(+mm.valor),0)}));
  const prot=armad.reduce((s,i)=>s+(+i.defesa||0),0);
  // Defesa de equipamento × efeitos que não acumulam com equipamento: vale o maior.
  const defEquip=prot+mods.filter(x=>x.alvo==='defesa'&&x.equip).reduce((s,x)=>s+x.valor,0);
  const defSE=defSemEquip.reduce((s,x)=>s+x.v,0);let defEq=defEquip;r.defSemEquip=null;
  if(defSemEquip.length){defEq=Math.max(defEquip,defSE);r.defSemEquip={v:defSE,equip:defEquip,nomes:defSemEquip.map(x=>x.nome),vale:defSE>=defEquip?'ritual':'equipamento'}}
  r.defesa=10+A.AGI+defEq+m('defesa')-mods.filter(x=>x.alvo==='defesa'&&x.equip).reduce((s,x)=>s+x.valor,0)+condEf.defesa+ef.defesa-(r.sobrecarga?5:0);
  let desl=9+m('deslocamento')+ef.desloc-(r.sobrecarga?3:0);
  if(condEf.desloc===0)desl=0;else if(condEf.desloc==='metade')desl=Math.floor(desl/2/1.5)*1.5;else if(typeof condEf.desloc==='number')desl=Math.min(desl,condEf.desloc);
  r.desloc=desl;
  if(M.pat)r.peLim=LIM_PD_PATENTE[pIdx]+m('peLimite');else r.peLim=(c&&c.limitePE?+c.limitePE:lv)+m('peLimite');
  const plr=(flags.find(x=>x.peLimRitual)||{}).peLimRitual;r.peLimRit=r.peLim+(plr?A[plr]||0:0);
  r.dtSoma=flags.filter(x=>x.dtSomaAttr).map(x=>({attr:x.dtSomaAttr,v:A[x.dtSomaAttr]||0,nome:x._fonte}));r.dt=10+r.peLim+A[dtAttr]+m('dtRitual')+ef.dt+r.dtSoma.reduce((s,x)=>s+x.v,0);r.circ=M.est?1:circuloMax(f.nex);
  r.custoExtra=condEf.custoPE;
  r.rd=[...inv.filter(i=>i.equipado&&i.rd).map(i=>typeof i.rd==='number'?'RD '+i.rd+' ('+i.nome+')':i.rd+' ('+i.nome+')'),...ef.rd,...ie.rd,...r.rdHab,...r.machucadoEf.filter(x=>/^RD/.test(x))];
  r.resistPar=r.resistParHab+(ef.resistPar||0);
  // perícias
  const auto={};og.per.forEach(id=>auto[id]='origem');(c&&c.periciasFixas||[]).forEach(id=>auto[id]=auto[id]||'classe');
  escolhasClasse(c).forEach((g,i)=>{const pick=f.escolhas[i];if(pick&&g.includes(pick))auto[pick]=auto[pick]||'classe'});
  aliados.forEach(({a,d})=>{const b=d.bonusEf||{};(b.treina||[]).forEach(id=>auto[id]=auto[id]||'aliado');(a.escolhas||[]).forEach(id=>auto[id]=auto[id]||'aliado')});
  const extra2={};
  flags.forEach(x=>{let id=x.treinaOu2;if(!id)return;if(id==='pericia')id=x.escolha;if(!id)return;
    if(auto[id]||(+f.pericias[id]||0)>=5)extra2[id]=(extra2[id]||0)+(x.treinaValor??2);else auto[id]=x.treinaOu2==='pericia'?'escolha':'habilidade'});
  r.auto=auto;r.per={};
  const perAttr={};flags.forEach(x=>{if(x.perAttr)Object.assign(perAttr,x.perAttr)});
  const somaAttr={};flags.forEach(x=>{if(x.somaAttrPer)Object.assign(somaAttr,x.somaAttrPer)});
  const itemPer={};inv.forEach(it=>{if(!it.equipado&&!['acessorio'].includes(it.tipo))return;if(it.tipo==='acessorio'&&!it.equipado)return;
    const ms=modsDoItem(it);const extra=ms.reduce((a,mm)=>a+(+(mm.efeitos||{}).bonusPericia||0),0);const soma=(k,v)=>itemPer[k]=Math.max(itemPer[k]||0,v);
    if(typeof it.bonusPericia==='number'&&it.pericia)soma(it.pericia,it.bonusPericia+extra);
    else if(it.bonusPericia&&typeof it.bonusPericia==='object')Object.entries(it.bonusPericia).forEach(([k,v])=>soma(k,v+extra));
    if(it.periciaExtra&&ms.some(mm=>mm.id==='mod_funcao_adicional_acessorio'))soma(it.periciaExtra,2)});
  const origemBonus={};if(o&&o.escolhePericiaBonus&&f.origemEscolha)origemBonus[f.origemEscolha]=o.escolhePericiaBonus.valor;
  const dadosFixos={};if(o&&o.dadosPer)Object.assign(dadosFixos,o.dadosPer);
  flags.forEach(x=>{if(x.escolheDadoPericia&&x.escolha)dadosFixos[x.escolha]=(dadosFixos[x.escolha]||0)+1});
  aliados.forEach(({d})=>{const b=d.bonusEf||{};Object.entries(b.dadosPer||{}).forEach(([k,v])=>dadosFixos[k]=(dadosFixos[k]||0)+v)});
  Object.entries(ef.dadosPer).forEach(([k,v])=>dadosFixos[k]=(dadosFixos[k]||0)+v);
  flags.forEach(x=>Object.entries(x.dadosPer||{}).forEach(([k,v])=>dadosFixos[k]=(dadosFixos[k]||0)+v));
  const dadosAttrF={};flags.forEach(x=>Object.entries(x.dadosAttr||{}).forEach(([k,v])=>dadosAttrF[k]=(dadosAttrF[k]||0)+v));r.dadosAttrF=dadosAttrF;
  const dadosAtk=aliados.reduce((s,{d})=>s+((d.bonusEf||{}).dadosAtaque||0),0);r.dadosAtk=dadosAtk;
  const cargaPen=armad.reduce((s,i)=>s+(i.mods||[]).filter(mm=>mm.alvo==='carga_pen').reduce((a,mm)=>a+(+mm.valor),0),0);
  pericias().forEach(p=>{const manual=+f.pericias[p.id]||0;const grau=Math.max(manual,auto[p.id]?5:0);
    const attr=perAttr[p.id]||p.attr;
    let bonus=grau+(+f.outros[p.id]||0)+m('per:'+p.id)+(extra2[p.id]||0)+(itemPer[p.id]||0)+(origemBonus[p.id]||0)+ritPer(ef,p.id)+ef.testes+(ef.testesAttr[attr]||0);
    if(p.carga){if(r.sobrecarga)bonus-=5;bonus+=cargaPen}
    if(['fortitude','reflexos','vontade'].includes(p.id))bonus+=m('resist');
    if(somaAttr[p.id])bonus+=A[somaAttr[p.id]]||0;
    (f.condicoes||[]).forEach(x=>{if(x.id==='ferimento_investigacao'&&x.attr===attr)bonus-=2});
    const atk=p.id==='luta'||p.id==='pontaria';
    const dm=dadosMod(r,{per:p.id,attr,atk,corpo:p.id==='luta'})+(dadosFixos[p.id]||0)+(dadosAttrF[attr]||0)+(atk?dadosAtk:0);
    r.per[p.id]={rit:ritPer(ef,p.id),grau,manual,bonus,attr,base:A[attr]??1,dm,dados:(A[attr]??1)+dm,auto:auto[p.id],extra2:extra2[p.id],bloq:p.somenteTreinada&&!grau}});
  // contadores de escolhas
  const extraTrein=Object.entries(f.pericias).filter(([id,g])=>g>=5&&!auto[id]).length;
  r.trein={usado:extraTrein,max:c?(+c.periciasLivres+(c.id==='combatente'&&regraOn('combatente_qi')?2:0)+f.atributos.INT):0}; /* regra da casa: Combatente com +2 de QI */
  r.vet={usado:Object.values(r.per).filter(x=>x.grau>=10).length,max:(f.nex>=35&&c)?(+c.grau+f.atributos.INT):0};
  r.exp={usado:Object.values(r.per).filter(x=>x.grau>=15).length,max:(f.nex>=70&&c)?(+c.grau+f.atributos.INT):0};
  /* Treinamento em Perícia: cada cópia dá 2 graus, que viram perícias treinadas novas ou (NEX 35%+) veterano / (NEX 70%+) expert.
     Os graus vão primeiro para onde a ficha passou do limite; o que sobrar aparece como treinadas disponíveis. */
  {const n=pods.filter(x=>x.d.id==='ger_treinamento_em_pericia'&&!x.afinCopia).length;r.treinPoder={n,graus:2*n};
   if(n&&c){let livres=2*n;const usa=(o,ok)=>{if(!ok)return 0;const a=Math.min(Math.max(0,o.usado-o.max),livres);livres-=a;o.max+=a;o.doPoder=a;return a};
     usa(r.trein,true);usa(r.vet,f.nex>=35);usa(r.exp,f.nex>=70);r.trein.max+=livres;r.trein.doPoder=(r.trein.doPoder||0)+livres}}
  const At=f.atributos;const pts=ATTR.reduce((s,a)=>s+(At[a]-1),0),zeros=ATTR.reduce((s,a)=>s+(At[a]<1?1-At[a]:0),0);
  const baseAttr=(c&&c.estagios)||regraOn('nex0')&&c&&c.regra==='nex0'?3:4;
  const aum=M.est?((+f.estagio||1)>=3?1:0):aumentosAttr(f.nex);
  r.attr={usado:pts+zeros,max:baseAttr+aum+zeros,zeros,teto:M.est?3:(f.nex>=5?5:3)};
  const contaPoder=pods.filter(x=>!x.p.extra&&!x.via).length;
  r.poderes={usado:contaPoder,max:(M.est?0:poderesPermitidos(f.nex))+(regraOn('idade')&&f.faixa==='adulto'?1:0)+(r.versPoder?1:0)};
  let ritMax=0;if(c&&+c.ritInicial>0){const nexs=NEX_LIST.filter(n=>n>5&&n<=f.nex);
    ritMax=+c.ritInicial+(regraOn('aprendizado_campo')?0:regraOn('aprendizado_lento')?nexs.filter(n=>(n/5)%2===1).length:nexs.length*(+c.ritNex||0))}
  ritMax+=pods.filter(x=>x.d.aprendeRitual).length;
  /* Grimório Ritualístico (Graduado): Intelecto rituais de 1º/2º círculo, +1 por círculo liberado depois (3º e 4º). */
  const grimVagas=()=>{const v=[];for(let i=0;i<Math.max(0,r.A.INT||0);i++)v.push(2);for(let k=3;k<=r.circ;k++)v.push(k);return v};
  r.ritGrimorio=0;flags.forEach(x=>{if(x.ritExtra==='grimorio'){const n=grimVagas().length;r.ritGrimorio+=n;ritMax+=n}else if(x.ritExtra)ritMax+=x.ritExtra==='saberAmpliado'?r.circ:(+x.ritExtra||1)});
  r.rit={usado:f.rituais.length,max:ritMax};
  /* Limite por círculo: cada ritual aprendido ocupa uma "vaga" com o círculo máximo da época em que foi ganho.
     Ocultista: 3 de 1º no início e 1 por NEX com o círculo daquele NEX; Aprender Ritual segue o NEX atual; Saber Ampliado dá um por círculo.
     Rituais concedidos por trilha, poder ou item ficam de fora (não estão em f.rituais). */
  {const vagas=[];
   if(c&&+c.ritInicial>0&&!regraOn('aprendizado_campo')){for(let i=0;i<+c.ritInicial;i++)vagas.push(1);
     NEX_LIST.filter(n=>n>5&&n<=f.nex).filter(n=>!regraOn('aprendizado_lento')||(n/5)%2===1).forEach(n=>{for(let i=0;i<(+c.ritNex||0);i++)vagas.push(M.est?1:circuloMax(n))})}
   const capAR=f.nex>=75?3:f.nex>=45?2:1;
   pods.filter(x=>x.d.aprendeRitual).forEach(()=>vagas.push(f.classe==='ocultista'?r.circ:capAR));
   flags.forEach(x=>{if(x.ritExtra==='grimorio')vagas.push(...grimVagas());else if(x.ritExtra==='saberAmpliado'){for(let k=1;k<=r.circ;k++)vagas.push(k)}else if(x.ritExtra)for(let i=0;i<(+x.ritExtra||1);i++)vagas.push(r.circ)});
   const conh=f.rituais.map(id=>byId('rituais',id)).filter(Boolean);
   r.ritCirc=[2,3,4].filter(k=>k<=r.circ||conh.some(x=>+x.circulo>=k)).map(k=>({c:k,usado:conh.filter(x=>+x.circulo>=k).length,max:vagas.filter(v=>v>=k).length}));
   r.ritCircLivre=!vagas.length;}
  r.patente=PATENTES[pIdx];
  r.catUso=[1,2,3,4].map(k=>inv.filter(i=>!i.foraLimite&&catItem(i,r)===k).reduce((s,i)=>s+(+i.qtd||1),0));
  // preço das maldições: atributos ligados aos itens amaldiçoados equipados
  const pm={};inv.forEach(it=>{if(!it.equipado&&it.tipo!=='arma')return;const els=[];if(it.tipo==='amaldicoado'&&it.elemento)els.push(it.elemento);
    modsDoItem(it).forEach(mm=>{if(mm.maldicao&&mm.elemento)els.push(mm.elemento)});
    els.forEach(e=>(D.extras.precoMaldicao[e]||[]).forEach(a=>{(pm[a]=pm[a]||[]).push(it.nome)}))});
  r.precoMaldicao=pm;
  /* Reações defensivas (livro, cap. 4): Esquiva (treinado em Reflexos) soma o bônus de Reflexos à Defesa;
     Bloqueio (treinado em Fortitude) dá RD igual ao bônus de Fortitude contra um ataque corpo a corpo. */
  const rx=r.per.reflexos||{},fo=r.per.fortitude||{};
  const attrBlq=flags.filter(x=>x.bloqueioAttr||(x.bloqueioAttrElem&&f.trilhaElemento&&x.bloqueioAttrElem[f.trilhaElemento])).map(x=>x.bloqueioAttr||x.bloqueioAttrElem[f.trilhaElemento]);
  r.esquiva=rx.grau?r.defesa+rx.bonus+m('esquiva'):null;
  r.bloqueio=fo.grau?Math.max(0,fo.bonus)+m('bloqueio')+attrBlq.reduce((s,a)=>s+Math.max(0,A[a]||0),0):null;
  /* O que entra na conta e o que depende de escolha/situação (mostrado no Dossiê). */
  const temPod=id=>pods.find(x=>x.d.id===id&&!x.afinCopia);const habN=n=>habs.some(hh=>hh.nome===n);const eq=i=>i.equipado;
  r.esquivaFontes=[];r.bloqueioFontes=[];r.esquivaOpc=[];r.bloqueioOpc=[];
  mods.filter(x=>x.alvo==='esquiva').forEach(x=>r.esquivaFontes.push(`${sgn(x.valor)} ${x.fonte}${/Bastão policial/.test(x.fonte)?' (esquivando com ele)':''}`));mods.filter(x=>x.alvo==='bloqueio').forEach(x=>r.bloqueioFontes.push(`${sgn(x.valor)} ${x.fonte}`));
  attrBlq.forEach(a=>r.bloqueioFontes.push(`+${Math.max(0,A[a]||0)} ${a} (${a==='VIG'?'Casca Grossa':'Ser Amaldiçoado: Energia'})`));
  const cp=temPod('par_campo_protetor');if(cp&&r.esquiva!=null)r.esquivaOpc.push(`Campo Protetor: 1 ${r.det?'PD':'PE'} para +5 (Esquiva ${r.esquiva+5})${r.afinPod.has(cp.p.uid)?', +5 em Reflexos e Reflexos que reduziria à metade anula o dano':''}`);
  if(temPod('ger_esquiva_tatica'))r.esquivaOpc.push('Esquiva Tática: pode esquivar uma segunda vez na mesma rodada');
  if(inv.some(i=>eq(i)&&i.ref==='it_faixas_da_videncia_marcador'))r.esquivaOpc.push('Faixas da Vidência: o +10 só vale contra ataques de dentro do alcance médio');
  if((f.desvantagens||[]).includes('gota')&&regraOn('idade'))r.esquivaOpc.push('Gota: cada esquiva causa 1d6 de dano a você');
  if(temPod('ger_corpo_fechado'))r.bloqueioOpc.push('Corpo Fechado: pode bloquear uma segunda vez na mesma rodada');
  if(habN('Revidar'))r.bloqueioOpc.push(`Revidar: depois de bloquear, reação e 2 ${r.det?'PD':'PE'} para atacar o agressor corpo a corpo`);
  inv.filter(i=>eq(i)&&i.bloqueioSacrificio).forEach(i=>r.bloqueioOpc.push(`${i.nome}: 2 ${r.det?'PD':'PE'} e sacrificar o item para +${i.bloqueioSacrificio} de RD${r.bloqueio!=null?` (RD ${r.bloqueio+i.bloqueioSacrificio})`:''}`));
  ['bloqueio','esquiva'].forEach(k=>f.poderes.forEach(p=>{const d=byId('poderes',p.ref);if(d&&d[k+'Opc'])r[k+'Opc'].push(d.nome+': '+d[k+'Opc'])}));
  inv.filter(i=>eq(i)&&(i.modsAplicadas||[]).includes('mald_repulsora_arma')).forEach(i=>r.bloqueioOpc.push(`Repulsora (${i.nome}): ao bloquear, 2 ${r.det?'PD':'PE'} para +5 adicional`));
  const semReacao=['inconsciente','paralisado','atordoado','surpreendido','pasmo'].filter(c=>r.conds&&r.conds.has(c));
  r.semReacao=semReacao.map(c=>(byId('condicoes',c)||{nome:c}).nome);
  return r;
}
/* Bônus de rituais numa perícia: "+X em todos os testes" e "+X nesta perícia" de rituais diferentes não somam. */
function ritPer(ef,id){const a=ef.per[id]||0,t=ef.pericias||0;if(!a||!t)return a+t;return ef.fonte['per:'+id]&&ef.fonte['per:'+id]===ef.fonte.pericias?a+t:Math.max(a,t)}
/* Alvo de um efeito de ritual: a arma (Arma Atroz, Amaldiçoar Arma) ou o próprio agente. */
function ritualDe(b){return b.ritual===false?null:(D.rituais||[]).find(x=>String(b.nome||'').startsWith(x.nome))}
function alvoEf(b){if(b.alvoEf)return b.alvoEf;const rit=(D.rituais||[]).find(x=>String(b.nome||'').startsWith(x.nome));return rit&&/arma|muni/i.test(rit.alvo||'')?'arma':'agente'}
/* Nome legível da estatística de um efeito, para os avisos de "não acumula". */
function nomeStat(stat){const cat=stat.includes('|')?stat.split('|')[0]:'';const [k,sub]=stat.replace(/^[a-z]+\|/,'').split(/:(.*)/);const em=cat?(cat==='arma'?' da arma':' do agente'):'';
  return nomeStat0(k,sub)+em}
function nomeStat0(k,sub){
  return {defesa:'Defesa',ataque:'testes de ataque',margem:'margem de ameaça',mult:'multiplicador de crítico',pericias:'todas as perícias',resistPar:'resistência a paranormal',danoArma:sub==='fixo'?'dano fixo da arma':'dano extra em dados da arma'}[k]
    ||(k==='testesAttr'?'testes de '+(ATTR_NOME[sub]||sub):k==='desloc'?'deslocamento':k==='attr'?ATTR_NOME[sub]||sub:k==='per'?perNome(sub):k==='dadosPer'?'dados em '+perNome(sub):k==='rd'?'RD '+sub:sub)}
const valStat=(stat,v)=>typeof v==='number'?(stat.replace(/^[a-z]+\|/,'').startsWith('dadosPer')?`+${v}d20`:sgn(v)):'+'+v;
/* Dados extras/penalidades de condições num teste. */
/* Proficiência com um item (arma ou proteção). Sem tipo definido, ou marcado à mão na ficha, conta como proficiente. */
function profItem(it,r){if(!it||it.profOk)return true;const p=it.proficiencia;if(!p||!r.prof)return true;
  if(it.tipo==='protecao')return r.prof.has('protecao:'+p);
  if(it.tipo==='arma'){if(r.prof.has('arma:'+p))return true;const forma=(it.forma==='corpo'||it.alcance==='corpo')?'corpo':(it.forma||'fogo');return r.prof.has('arma:'+p+':'+forma)}
  return true}
function dadosMod(r,{per,attr,atk,corpo}){
  const d=r.condEf.dados;let n=0;const pick=k=>{if(d[k])n+=d[k]};
  if((attr==='FOR'||attr==='AGI')&&(r.semProfProt||[]).length)n-=2;
  pick('todos');if(per)pick('pericias');if(per)pick('per:'+per);if(attr)pick(attr);if(atk){pick('ataque');if(corpo)pick('ataqueCorpo')}
  return n;
}

/* ======================= EFEITOS DE ITENS ======================= */
/* Cada efeito: {t:tipo, k:chave (atributo, perícia, elemento, forma, tipo de dano), v:valor}.
   it.efQuando: 'equipado' (padrão) | 'sempre' (no inventário) | 'usar' (vira efeito na aba Bônus).
   it.efModo: 'todos' | 'escolha' (vale só o efeito it.efEscolha: "isto OU aquilo"). */
const EF_ITEM={
  attr:{l:'Atributo',k:'attr'},per:{l:'Perícia',k:'per'},
  defesa:{l:'Defesa',alvo:'defesa'},desloc:{l:'Deslocamento (m)',alvo:'deslocamento'},
  pv:{l:'PV máximo',alvo:'pv'},pe:{l:'PE/PD máximo',alvo:'pe'},san:{l:'SAN máxima',alvo:'san'},
  resist:{l:'Testes de resistência',alvo:'resist'},carga:{l:'Espaços de carga',alvo:'carga'},
  ataque:{l:'Testes de ataque'},margem:{l:'Margem de ameaça'},
  danoArma:{l:'Dano de armas',k:'forma',txt:true,ph:'+1d, 2 ou 1d6'},
  ritCusto:{l:'Custo de rituais',k:'el'},ritDano:{l:'Dano de rituais',k:'el',txt:true,ph:'+1d ou 1d6'},ritDt:{l:'DT de rituais',k:'el'},
  rd:{l:'Resistência a dano',k:'tipo'},nota:{l:'Outro (lembrete)',txt:true,ph:'texto'}};
const EF_FORMA={'':'todas','corpo':'corpo a corpo','dist':'à distância'};
const elsRitual=x=>elsCom(x.elementos||[x.elemento]);
/* Bônus de DT por elemento (Especialista em Elemento, itens, trilhas): numa fusão vale o maior dos componentes. */
const dtElemDe=(r,x)=>Math.max(0,...elsRitual(x).map(e=>(r.dtElem||{})[e]||0))+((r.dtAprim||{})['rit:'+x.id]||0); /* + Habilidade Aprimorada */
function itemEfLista(it){const l=(it.efeitos||[]).filter(e=>e&&e.t);if(it.efModo==='escolha'){const x=l[+it.efEscolha||0];return x?[x]:[]}return l}
function itemEfAtivos(f){const out=[];
  (f.inventario||[]).forEach(it=>{const q=it.efQuando||'equipado';if(q==='usar'||(q==='equipado'&&!it.equipado))return;itemEfLista(it).forEach(e=>out.push({...e,fonte:it.nome}))});
  (f.bonus||[]).forEach(b=>(b.itemEf||[]).forEach(e=>out.push({...e,fonte:b.nome})));return out}
function efItemTxt(e){const d=EF_ITEM[e.t]||{l:e.t};const n=+e.v||0;const sg=n>=0?'+'+n:'−'+Math.abs(n);
  const el=e.k&&typeof ELEM!=='undefined'?ELEM[e.k]:'';
  switch(e.t){case 'attr':return `${sg} ${e.k||'atributo'}`;case 'per':return `${sg} em ${e.k?perNome(e.k):'perícia'}`;
   case 'danoArma':return `${/^\+?\d*\s*d/i.test(e.v||'')&&!/d\d/i.test(e.v||'')?'+'+(parseInt(String(e.v).replace('+',''))||1)+' dado':'+'+String(e.v||'').replace(/^\+/,'')} de dano (armas ${EF_FORMA[e.k||'']})`;
   case 'ritCusto':return `${sg} no custo de rituais${el?' de '+el:''}`;
   case 'ritDano':return `${/^\+?\d*\s*d$/i.test(e.v||'')?'+'+(parseInt(String(e.v).replace('+',''))||1)+' dado':'+'+String(e.v||'').replace(/^\+/,'')} de dano em rituais${el?' de '+el:''}`;
   case 'ritDt':return `${sg} na DT de rituais${el?' de '+el:''}`;case 'rd':return `RD ${e.k||''} ${n}`.replace('  ',' ');
   case 'nota':return String(e.v||'');case 'margem':return `${sg} na margem de ameaça`;case 'desloc':return `${sg}m de deslocamento`;
   default:return `${sg} ${d.l}`}}
/* Ajustes dos itens em rituais: custo (mínimo 1) e dados de dano. */
const ritEfDe=(lista,x)=>{const els=elsRitual(x);return lista.filter(e=>!e.k||els.includes(e.k))};
function ritCustoAj(r,x,c){const l=ritEfDe((r.ie||{}).ritCusto||[],x);if(!l.length||!c)return c;return Math.max(1,c+l.reduce((a,e)=>a+e.v,0))}
function ritDanoAj(r,x,expr){if(!expr)return expr;let ex=String(expr);
  ritEfDe((r.ie||{}).ritDano||[],x).forEach(e=>{const md=e.v.match(/^\+?(\d*)\s*d(?:ado)?s?$/i);
    if(md&&/\d+d\d+/.test(ex))ex=ex.replace(/(\d+)d(\d+)/,(s,q,fc)=>(+q+(+(md[1]||1)))+'d'+fc);else if(!md)ex+='+'+e.v.replace(/^\+/,'')});return ex}

/* ===================== MONSTRUOSO: RITUAL DIÁRIO ===================== */
/* Trilhas Monstruoso (Combatente, Especialista e Ocultista): o ritual do dia (comer, experimento,
   escarificação) liga os efeitos do elemento até o fim do dia. n = habilidades da trilha já recebidas (1 a 4). */
const MONSTRO_ACAO={monstruoso:'Etapa ritualística do dia',monstruoso_especialista:'Experimento do dia',monstruoso_ocultista:'Escarificação do dia'};
function monstroDiario(tid,e,n,A){const o={ef:{},itemEf:[],notas:[],cura:'',pvTemp:'',pe:''};const nota=t=>o.notas.push(t);
  if(tid==='monstruoso'){const rd=[5,10,15,20][n-1]||5;const pen=n>=2?-2:-1;
    const tipos={sangue:['balístico','Sangue'],morte:['perfuração','Morte'],conhecimento:['balístico','Conhecimento'],energia:['corte','eletricidade','fogo','Energia'].concat(n>=3?['químico']:[])}[e]||[];
    o.ef.rd=tipos.map(t=>t+' '+rd).join(', ');
    o.ef.dadosPer=Object.fromEntries(({sangue:['ciencias','intuicao'],morte:['diplomacia','enganacao'],conhecimento:['atletismo','acrobacia'],energia:['investigacao','percepcao']}[e]||[]).map(k=>[k,pen]));
    if(e==='sangue'){nota('faro; soma Vigor no dano de contra-ataque');if(n>=2)nota('ação de movimento: cura 1d8 PV por PE gasto');if(n>=3)nota('50% de chance de ignorar críticos e ataques furtivos; mordida 1d8 (1 PE para ataque extra)')}
    if(e==='morte'){o.ef.imune=['fatigado'];if(A.FOR)o.itemEf.push({t:'pv',v:A.FOR});if(n>=2){o.ef.dadosPer.intimidacao=1;nota('só morre após 4 turnos morrendo')}if(n>=3)nota('ao morrer, Vigor DT 15 para levantar com 1 PV; recupera 2 PE em críticos e abates')}
    if(e==='conhecimento'){nota('visão no escuro');if(A.INT)o.ef.defesa=A.INT;if(n>=2)o.itemEf.push({t:'attr',k:'INT',v:1});if(n>=3)nota('troca uma perícia treinada por dados de bônus iguais ao Intelecto')}
    if(e==='energia'){nota('soma Agilidade na RD do bloqueio');if(n>=2)nota('ao acertar corpo a corpo: PE (até Agilidade) para +1d6 de Energia cada');if(n>=3)nota('drena PE de fontes elétricas')}}
  else if(tid==='monstruoso_especialista'){o.cura=`${n}d8+${n}`;
    if(n>=3)o.itemEf.push({t:'attr',k:{sangue:'FOR',morte:'VIG',conhecimento:'INT',energia:'AGI'}[e],v:n>=4?2:1});
    if(e==='sangue'){nota(n>=4?'tamanho Enorme':'tamanho Grande');if(n>=2){o.itemEf.push({t:'danoArma',k:'',v:'1d6'},{t:'rd',k:'',v:2});nota('dano de Sangue e RD aumentam por ponto de Intelecto devorado')}if(n>=3)nota('+1d8 em ataques corpo a corpo; ataque desarmado extra por 1 PE')}
    if(e==='morte'){o.pvTemp=n>=4?'4d6':'2d6';nota(n>=4?'duas ações padrão extras por cena':'uma ação padrão extra por cena');if(n>=2)nota('+1 turno morrendo; 2d8 PV temporários por cena (mais por Força necrosada)');if(n>=3)nota('3 PE: envelhece itens (50 de dano) ou vê o passado deles')}
    if(e==='conhecimento'){nota(n>=4?'expert em três perícias à escolha':'treinado em duas perícias à escolha');if(n>=2)nota('+1d6 em testes de Intelecto (mais por Agilidade inexistida)');if(n>=3)nota('3 PE: Detecção de Ameaças discente em si ou efeito mental em outro')}
    if(e==='energia'){o.itemEf.push({t:'desloc',v:n>=4?12:6});nota(n>=4?'saca 3 itens por rodada como ação livre':'saca 1 item por rodada como ação livre');if(n>=2){o.itemEf.push({t:'defesa',v:2});nota('+1d6 nos ataques (mais por Vigor queimado)')}if(n>=3)nota('efeitos caóticos do membro paranormal')}}
  else if(tid==='monstruoso_ocultista'){o.pe=['1d4','1d6','1d8','1d12'][n-1]||'1d4';nota('os efeitos da escarificação já estão na ficha; sem ela, fome e sede')}
  return o}

/* ============================== ARMAS ============================== */
/* Amaldiçoar Arma ativo (aba Bônus): a arma empunhada (ou a munição dela) conta como amaldiçoada. */
const amaldicoadaAtiva=f=>(f.bonus||[]).some(b=>b.tipo==='efeito'&&/^Amaldiçoar Arma/.test(b.nome||''));
function armaInfo(it,r,f){
  const ms=modsDoItem(it);const e=k=>ms.reduce((s,m)=>s+(+(m.efeitos||{})[k]||0),0);
  const corpo=it.forma==='corpo'||it.alcance==='corpo';const forma=corpo?'corpo':(it.forma||'fogo');
  let per=corpo&&!it._arremesso?'luta':'pontaria';
  // Lâmina Maldita: com a arma amaldiçoada pelo ritual, ataca com Ocultismo.
  const ocult=r.ataqueOcultismo&&f&&amaldicoadaAtiva(f); /* vale para corpo a corpo e à distância (no lugar de Luta ou Pontaria) */if(ocult)per='ocultismo';
  const p=r.per[per]||{bonus:0,dados:1};
  const crit=String(it.critico||'20');const mg=crit.match(/(\d{2})/);const mu=crit.match(/x(\d)/i);
  let margem=mg?+mg[1]:20,mult=mu?+mu[1]:2;
  const fav=it.favorita&&r.favorita;
  margem-=e('margem')+(r.ie?r.ie.margem:0)+r.ef.margem+r.margemTodos+(corpo?r.margemCorpo:0)+(fav?r.favoritaMargem:0);mult+=e('mult')+r.ef.mult+r.multTodos;
  if(ms.some(m=>(m.efeitos||{}).margemDobra)){const base=21-(mg?+mg[1]:20);margem=21-2*base}
  const ritAtk=r.ef.fonte.ataque&&r.ef.fonte.ataque===r.ef.fonte.pericias?r.ef.ataque:Math.max(0,r.ef.ataque-(p.rit||0));
  const atk=p.bonus+(r.ie?r.ie.ataque:0)+(+it.atkBonus||0)+e('atk')+ritAtk+r.ef.ataqueArma+(it.atk&&!isNaN(+it.atk)?+it.atk:0);
  const usaAgi=!ocult&&it.agil&&corpo&&r.A.AGI>r.A.FOR;
  let dadosAtk=(usaAgi?p.dados-r.A.FOR+r.A.AGI:p.dados)+(String(it.atk||'').includes('d20')?(parseInt(it.atk)||0):0);
  const semProf=!!(f&&f.classe)&&!profItem(it,r);if(semProf)dadosAtk-=2;
  let dano=String(it.dano||'');let extraDados=e('dados')+(fav?r.favoritaDado:0);
  const ieArma=(r.ie?r.ie.arma:[]).filter(x=>!x.k||x.k===(corpo?'corpo':'dist'));const ieFixo=[],ieExtras=[];
  ieArma.forEach(x=>{const md=x.v.match(/^\+?(\d*)\s*d(?:ado)?s?$/i);if(md)extraDados+=+(md[1]||1);else if(/^[+-]?\d+$/.test(x.v))ieFixo.push(+x.v);else ieExtras.push(x.v.replace(/^\+/,''))});
  if(extraDados&&/^\d+d\d+/.test(dano))dano=dano.replace(/^(\d+)d(\d+)/,(x,q,fc)=>(+q+extraDados)+'d'+fc);
  const somaFor=corpo||it.arremesso||it.somaFor;let fixo=e('dano')+(somaFor?(usaAgi?r.A.AGI:r.A.FOR):0);
  fixo+=ieFixo.reduce((a,b)=>a+b,0);const fontesDano=[];
  if(r.danoForma[forma]){fixo+=r.danoForma[forma];fontesDano.push(sgn(r.danoForma[forma]))}
  const af=r.danoAttrForma[forma];if(af){fixo+=r.A[af]||0;fontesDano.push(`+${af}`)}
  r.danoAttrMunicao.forEach(x=>{if(new RegExp(x.municao,'i').test(String(it.municao||'')+' '+String(it.desc||''))){fixo+=r.A[x.attr]||0;fontesDano.push(`+${x.attr}`)}});
  const extras=[];ms.forEach(m=>{if((m.efeitos||{}).danoExtra)extras.push(m.efeitos.danoExtra)});(corpo?r.ef.danoArma:r.ef.danoArmaDist).forEach(x=>extras.push(x)); /* Amaldiçoar Arma também vale para munição (armas à distância) */ieExtras.forEach(x=>extras.push(x));
  return {semProf,per,ocult,atk,dados:dadosAtk,dano,fixo,extras,margem:Math.max(2,margem),mult,corpo,forma,fav};
}
function danoExpr(ai,crit){
  let base=ai.dano;if(crit&&/^\d+d\d+/.test(base))base=base.replace(/^(\d+)d(\d+)/,(x,q,fc)=>(+q*ai.mult)+'d'+fc);
  return [base,ai.fixo?sgn(ai.fixo):'',...ai.extras.map(x=>'+'+x)].join('');
}

/* ============================== ROLAGENS ============================== */
function rollD20(dados){const n=dados<1?2-dados:dados;const rolls=Array.from({length:n},()=>rnd(20));const pick=dados<1?Math.min(...rolls):Math.max(...rolls);return {n,rolls,pick,pior:dados<1}}
function rollTest(label,dados,bonus,ctx={}){
  const x=rollD20(dados);
  const roll={t:label,v:x.pick+bonus,d:`${x.n}d20${x.pior?' (pior)':''} [${x.rolls.join(', ')}] ${bonus>=0?'+':'−'} ${Math.abs(bonus)}`,crit:x.pick>=(ctx.margem||20),nat:x.pick,acts:[]};
  const f=F();
  if(f&&ctx.attr){
    (f.bonus||[]).forEach(b=>{if(b.tipo==='dado'&&(+b.usos||0)>0&&(!b.attrs||b.attrs.includes(ctx.attr)||b.qualquer))roll.acts.push({l:`+${b.valor} ${b.nome} (${b.usos})`,a:'useBonus',id:b.uid})});
    if(cfgR().auto.maldicao){const r=calc(f);const its=r.precoMaldicao[ctx.attr];if(its&&its.length)roll.acts.push({l:`Falhou? Preço da maldição (−${2*its.length} SAN)`,a:'precoMald',n:its.length})}
  }
  /* bônus de origem que a pessoa escolhe somar (Saindo da Jaula, Destemido, Antes Só…) */
  if(f&&ctx.attr&&ctx.arma==null){const rb=calc(f);(rb.bonusTeste||[]).forEach(bt=>{if(bt.attrs&&!bt.attrs.includes(ctx.attr))return;if(ctx.per&&(bt.exceto||[]).includes(ctx.per))return;if(bt.pericias&&!bt.pericias.includes(ctx.per))return;
    const vv=/^(AGI|FOR|INT|PRE|VIG)$/.test(bt.valor)?(rb.A[bt.valor]||0):bt.valor;
    roll.acts.push({l:`${bt.nome}: +${vv}${bt.pe?` (${bt.pe} ${rb.det?'PD':'PE'})`:''}`,a:'bonusTeste',v:vv,pe:bt.pe,nome:bt.nome})})}
  if(ctx.arma!=null)roll.acts.push({l:roll.crit?'Rolar dano crítico':'Rolar dano',a:'dmgFrom',i:ctx.arma,crit:roll.crit});
  if(ctx.arma!=null&&f)roll.acts.push(...acoesAtaque({arma:ctx.arma,origem:(f.inventario[ctx.arma]||{}).nome,autor:f.nome}));
  pushRoll(roll);return roll;
}
/* meta: {tipos, origem, autor, autorChave}. Em combate, a rolagem ganha botões para mandar o dano a um alvo. */
function rollDano(label,expr,A,meta={}){const s=String(expr||'').trim();if(!s){toast('Sem dano definido.');return null}
  const x=rollExpr(s,A);const tipos=meta.tipos||tiposDe(label+' '+s);
  pushRoll({t:label,v:x.total,d:x.txt,acts:acoesAlvo(x.total,{...meta,tipos})});return x.total}
function maxExpr(expr,A={}){let s2=String(expr||'').replace(/\s/g,'').toUpperCase().replace(/(AGI|FOR|INT|PRE|VIG)/g,m=>String(A[m]??0));
  return s2.replace(/[X×]/g,'*').replace(/(\d*)D(\d+)/g,(x,q,fc)=>String((+q||1)*(+fc))).split(/(?=[+-])/).reduce((t,v)=>{const [a,b]=v.split('*');return t+(+a||0)*(b?+b:1)},0)}
function pushRoll(r){S.rolls.unshift(r);S.rolls=S.rolls.slice(0,3);renderRolls()}
function renderRolls(){const el=document.getElementById('dicelog');if(!el)return;const vis=S.rollsAbertos?S.rolls:S.rolls.slice(0,1);
  el.innerHTML=vis.map((r,i)=>`<div class="roll-card ${r.crit?'crit':''}" ${i?'style="opacity:.8"':''}><span class="t">${h(r.t)}</span><span class="d">${h(r.d)}</span><span class="v" ${typeof r.v==='string'?'style="font-size:24px"':''}>${h(r.v)}</span>
  ${i===0?`<div class="ra">${(r.acts||[]).map((a,k)=>`<button data-act="rollAct" data-k="${k}">${h(a.l)}</button>`).join('')}${S.rolls.length>1?`<button data-act="rollsTgl">${S.rollsAbertos?'Ocultar anteriores':'Anteriores ('+(S.rolls.length-1)+')'}</button>`:''}<button data-act="clearRolls" aria-label="Fechar rolagens">Fechar</button></div>`:''}</div>`).join('')}

/* ============================== AÇÕES SOBRE A FICHA ============================== */
/* Aplica "-15", "+8", "=20", "-2d6" a PV, PE (ou PD) e SAN. Pontos temporários absorvem perdas primeiro. */
function aplicarDelta(f,k,txt,opts={}){
  const s=String(txt||'').trim().replace(',','.');if(!s)return;
  const r=calc(f);let modo='-';let corpo=s;
  if(/^[=+\-]/.test(s)){modo=s[0];corpo=s.slice(1)}
  const x=rollExpr(corpo,r.A);if(!corpo||isNaN(x.total)){toast('Use algo como -15, +8, =20 ou -2d6.');return}
  const v=Math.max(0,x.total);const max=r[k+'Max'];let cur=r[k];const nome={pv:'PV',pe:r.det?'PD':'PE',san:'SAN'}[k];
  let msg='';
  if(modo==='='){f[k]=Math.min(max,v);msg=`${nome} = ${f[k]}`}
  else if(modo==='+'){f[k]=Math.min(max,cur+v);msg=`+${f[k]-cur} ${nome}${x.txt.includes('d')?' ('+x.txt+')':''}`}
  else{
    let dano=v;const tk=k+'Temp';
    if((k==='pv'||k==='pe')&&(+f[tk]||0)>0&&!opts.ignoraTemp){const abs=Math.min(+f[tk],dano);f[tk]=+f[tk]-abs;dano-=abs;if(k==='pv'&&abs){S._abs=S._abs||{};S._abs[f.id]=(S._abs[f.id]||0)+abs}if(abs)msg+=`${abs} absorvido(s) pelos ${nome} temporários. `}
    const novo=k==='pv'?Math.max(-r.pvMax,cur-dano):Math.max(0,cur-dano);f[k]=novo;
    msg+=`−${dano} ${nome}${x.txt.includes('d')?' ('+x.txt+')':''} → ${novo}/${max}`;
    if(k==='pv'&&cfgR().auto.massivo&&v>=Math.ceil(r.pvMax/2)&&r.pvMax&&cur>0&&novo>0)msg+=' · Dano massivo: Fortitude DT 15 ou cai a 0 PV.';
    if(k==='pv'&&cur>0&&novo<=0)msg+=' · Morrendo.';
    if(k==='pe'&&r.det&&opts.mental){if(dano>cur)addCond(f,'enlouquecendo');else if(novo<r.peMax/2)addCond(f,'perturbado')}
    if(k==='san'&&cur>=r.sanMax/2&&novo<r.sanMax/2&&novo>0)msg+=' · Perturbado: role um efeito de insanidade.';
    if(k==='san'&&cur>0&&novo<=0)msg+=' · Enlouquecendo.';
  }
  if(k==='pv'&&f.pv>0)delete (f.contadores||{}).morrendo;
  saveF(f);toast(msg);
}
function addCond(f,id,extra={}){if(!(f.condicoes||[]).some(x=>x.id===id))(f.condicoes=f.condicoes||[]).push({id,...extra})}
function gastarPE(f,n,motivo,op={}){const r=calc(f);const lim=op.ritual?r.peLimRit:r.peLim;const total=n+(n>0?r.custoExtra:0);const disp=r.pe+r.peTemp;const nm=r.det?'PD':'PE';
  if(total>disp){toast(`${nm} insuficiente: ${motivo} custa ${total} ${nm}.`);return false}
  if(total>lim)toast(`Atenção: ${total} ${nm} passa do limite por turno (${lim}).`);
  let resto=total;const tmp=Math.min(+f.peTemp||0,resto);f.peTemp=(+f.peTemp||0)-tmp;resto-=tmp;f.pe=r.pe-resto;return total}
function perderSan(f,n,perm=0){const r=calc(f);if(r.det){f.pe=Math.max(0,r.pe-n-perm)}else f.san=Math.max(0,r.san-n);if(perm)f.sanPerm=(+f.sanPerm||0)+perm}
function fimDeCena(f){f.pvTemp=0;f.peTemp=0;f.contadores={};f.bonus=(f.bonus||[]).filter(b=>b.dur!=='cena'&&b.dur!=='sust'&&b.dur!=='rodadas');f.inventario=f.inventario.filter(i=>!i.temporario);f.formaSuprema=false;saveF(f)}
function fimDeMissao(f){fimDeCena(f);f.bonus=(f.bonus||[]).filter(b=>b.dur!=='missao'&&b.dur!=='interludio');saveF(f)}
/* Adiciona (ou acumula) um bônus em dado de interlúdio, como Ler e Exercitar. */
function addBonusDado(f,b,r){
  const ex=(f.bonus||[]).find(x=>x.tipo==='dado'&&x.chave===b.chave);const max=b.max?Math.max(1,r.A[b.max]||0):99;
  if(ex){if(ex.usos>=max){return `${b.nome}: já no máximo (${max}).`}ex.usos++;ex.valor=b.valor;return `${b.nome}: agora ${ex.usos}× ${b.valor}.`}
  (f.bonus=f.bonus||[]).push({uid:uid(),tipo:'dado',usos:1,...b});return `${b.nome}: +${b.valor} disponível.`;
}
