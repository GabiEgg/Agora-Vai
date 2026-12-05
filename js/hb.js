/* ============================== HOMEBREW ============================== */
const MOD_APLICA={arma:'Qualquer arma',corpo:'Arma corpo a corpo',fogo:'Arma de fogo ou disparo',municao:'Munição',protecao:'Proteção',acessorio:'Acessório',granada:'Granada',lancachamas:'Lança-chamas',medicamento:'Medicamento',paranormal:'Item paranormal'};
const HB_SCHEMA={
 origens:[['nome','Nome'],['pericias','Perícias treinadas','perlist'],['poderNome','Nome do poder'],['poderDesc','Descrição do poder','area'],['mods','Modificadores','mods']],
 classes:[['nome','Nome'],['desc','Descrição','area'],['pvBase','PV iniciais (+VIG)','num'],['pvNex','PV por NEX (+VIG)','num'],['peBase','PE iniciais (+PRE)','num'],['peNex','PE por NEX (+PRE)','num'],
   ['sanBase','SAN inicial','num'],['sanNex','SAN por NEX','num'],['periciasFixas','Perícias fixas','perlist'],['periciasEscolha','Escolhas de perícia (ex.: Luta|Pontaria; Fortitude|Reflexos)'],
   ['periciasLivres','Perícias livres (+INT)','num'],['grau','Graus de treinamento em NEX 35/70 (+INT)','num'],['ritInicial','Rituais iniciais','num'],['ritNex','Rituais por NEX','num'],['proficiencias','Proficiências','area'],['habilidades','Habilidades de classe','habs']],
 trilhas:[['nome','Nome'],['classe','Classe','classe'],['desc','Descrição','area'],['habilidades','Habilidades da trilha','habs']],
 poderes:[['nome','Nome'],['tipo','Tipo','tipoPoder'],['elemento','Elemento','elem'],['prereq','Pré-requisitos'],['desc','Descrição','area'],['afinidade','Com afinidade (opcional)','area'],['mods','Modificadores','mods']],
 rituais:[['nome','Nome'],['elemento','Elemento','elem'],['circulo','Círculo','circ'],['execucao','Execução'],['alcance','Alcance'],['alvo','Alvo / área'],['duracao','Duração'],['resistencia','Resistência'],['desc','Efeito','area'],['discente','Discente (custo extra e efeito)','area'],['verdadeiro','Verdadeiro (custo extra e efeito)','area'],['dano','Dano (ex.: 3d6)'],['danoD','Dano discente'],['danoV','Dano verdadeiro'],['tipoDano','Tipo de dano']],
 itens:[['nome','Nome'],['tipo','Tipo','tipoItem'],['cat','Categoria','cat'],['esp','Espaços','num'],['elemento','Elemento (itens amaldiçoados)','elem'],['dano','Dano (ex.: 2d6+2)'],['critico','Crítico (ex.: 19/x3)'],['alcance','Alcance','alc'],['forma','Forma (corpo, fogo, disparo)'],['tipoDano','Tipo de dano'],['proficiencia','Proficiência'],['defesa','Bônus de Defesa','num'],['desc','Descrição','area'],['mods','Modificadores (quando equipado)','mods']],
 modificacoes:[['nome','Nome'],['aplica','Aplica-se a','aplica'],['maldicao','É uma maldição','bool'],['elemento','Elemento da maldição','elem'],['desc','Efeito','area']],
 aliados:[['nome','Nome'],['desc','Descrição','area'],['bonus','Bônus (texto)','area'],['habilidade','Habilidade (texto)','area'],['habPE','Custo da habilidade (PE)','num'],['habDado','Dado da habilidade (ex.: 1d8)'],['habCura','Cura da habilidade (ex.: 1d8+1)']],
 condicoes:[['nome','Nome'],['tipo','Tipo','tipoCond'],['desc','Descrição','area'],['efeitos.defesa','Modificador de Defesa','num'],['efeitos.dados.todos','Dados em todos os testes (ex.: −1)','num'],['efeitos.custoPE','PE extra por habilidade','num'],['danoTurno','Dano no início do turno (ex.: 1d6)']],
 pericias:[['nome','Nome'],['attr','Atributo','attr'],['somenteTreinada','Somente treinada','bool'],['carga','Sofre penalidade de carga','bool']],
 criaturas:[['nome','Nome']],
 elementos:[['nome','Nome'],['tipo','Tipo','tipoElem'],['componentes','Elementos que se fundem','elemlist'],['cor','Cor','cor'],['vence','É forte contra','elem'],['fraco','É fraco contra','elem'],['desc','Descrição (o que é, como se manifesta)','area'],['propriedades','Propriedades e efeitos (regras, interações, custos)','area'],['sintomas','Exposição e sinais (o que causa em quem tem contato)','area']]};
const HB_DEFAULT={origens:{pericias:[],poderNome:'',poderDesc:'',mods:[]},classes:{pvBase:16,pvNex:3,peBase:3,peNex:3,sanBase:16,sanNex:4,periciasFixas:[],periciasEscolha:'',periciasLivres:4,grau:3,ritInicial:0,ritNex:0,proficiencias:'',desc:'',habilidades:[]},
 trilhas:{classe:'',desc:'',habilidades:[{nex:10,nome:'',desc:''},{nex:40,nome:'',desc:''},{nex:65,nome:'',desc:''},{nex:99,nome:'',desc:''}]},poderes:{tipo:'geral',elemento:'',prereq:'',desc:'',afinidade:'',mods:[]},
 rituais:{elemento:'',circulo:1,execucao:'Padrão',alcance:'',alvo:'',duracao:'',resistencia:'',desc:'',discente:'',verdadeiro:''},itens:{tipo:'geral',cat:0,esp:1,dano:'',critico:'',alcance:'',tipoDano:'',proficiencia:'',defesa:0,desc:'',mods:[]},
 modificacoes:{aplica:'arma',maldicao:false,elemento:'',desc:'',efeitos:{}},aliados:{desc:'',bonus:'',habilidade:'',habPE:1},condicoes:{tipo:'',desc:'',efeitos:{}},pericias:{attr:'INT',somenteTreinada:false,carga:false},
 criaturas:{tipo:'criatura',elemento:'',elemento2:'',vd:20,tamanho:'Médio',presenca:'',percepcao:'1d20',sentidos:'',iniciativa:'1d20',defesa:12,fortitude:'1d20',reflexos:'1d20',vontade:'1d20',pv:20,resistencias:'',vulnerabilidades:'',imunidades:'',atributos:{AGI:1,FOR:1,INT:1,PRE:1,VIG:1},pericias:'',deslocamento:'9m',acoes:[{ataque:true,nome:'Ataque',alcance:'Corpo a corpo',teste:'1d20+5',dano:'1d6+1'}],enigma:'',desc:''},
 elementos:{tipo:'elemento',componentes:[],cor:'#3aa17e',vence:'',fraco:'',desc:'',propriedades:'',sintomas:''}};
const HB_NOVO={elementos:'elemento ou fusão',origens:'origem',classes:'classe',trilhas:'trilha',poderes:'poder',rituais:'ritual',itens:'item',modificacoes:'modificação',aliados:'aliado',condicoes:'condição',pericias:'perícia',criaturas:'criatura ou NPC'};
const hbCur=()=>S.hbSel&&(S.hb[S.hbType]||[]).find(x=>x.id===S.hbSel);

function renderHB(){
  const t=S.hbType;const hbl=S.hb[t]||[];const q=slug(S.hbQ);
  if(t==='criaturas'&&!S.cri)carregarCriaturas().catch(()=>{});
  const catBase=t==='criaturas'?(S.cri||[]):(D[t]||[]);
  const baseAll=catBase.filter(b=>!hbl.some(x=>x.id===b.id));const baseQ=q?baseAll.filter(x=>slug(x.nome).includes(q)):baseAll;const base=porLivro(baseQ,'hb:'+t);
  const cur=hbCur();const baseSel=!cur&&S.hbSel&&catBase.find(b=>b.id===S.hbSel);
  const grupos={};base.slice(0,400).forEach(x=>(grupos[x.fonte]=grupos[x.fonte]||[]).push(x));
  return `<div class="sheet"><div class="sheet-head"><div class="name"><span class="eyebrow">Conteúdo da sua mesa</span><h2 class="bigh">Homebrew</h2></div>
   <div class="row"><button class="btn sm" data-act="exportHB">Exportar pacotes</button><button class="btn sm" data-act="importar">Importar pacote</button></div></div>
   <div class="tabs" role="tablist">${HB_TYPES.map(([k,l])=>`<button class="tab" role="tab" aria-selected="${t===k}" data-act="hbType" data-v="${k}">${l}${(S.hb[k]||[]).length?` (${S.hb[k].length})`:''}</button>`).join('')}</div>
   <div class="pane"><div class="hb-layout"><div class="sec">
     <button class="btn pri" data-act="hbNew">+ Criar ${HB_NOVO[t]}</button>
     <input class="inp" id="hb-q" placeholder="Buscar no catálogo…" value="${h(S.hbQ)}">${filtroLivros(baseQ,'hb:'+t)}
     <div class="hb-list"><div class="grp">Seu homebrew</div>${hbl.length?hbl.map(x=>`<button data-act="hbSel" data-id="${h(x.id)}" aria-current="${S.hbSel===x.id}"><span>${h(x.nome||'Sem nome')}</span><span class="badge ${pacoteOn(x.pacote)?'hb':''}">${h(x.pacote||'Minha mesa')}</span>${catBase.some(b=>b.id===x.id)?'<span class="badge acc">ajuste</span>':''}</button>`).join(''):'<p class="hint" style="padding:4px 8px;margin:0">Nada criado ainda.</p>'}
      ${Object.entries(grupos).map(([fid,list])=>`<div class="grp">${h(FONTE(fid).sigla)}${fonteOn(fid)?'':' · desligado'}</div>${list.map(x=>`<button data-act="hbSel" data-id="${h(x.id)}" aria-current="${S.hbSel===x.id}"><span>${h(x.nome)}</span></button>`).join('')}`).join('')}</div></div>
    <div class="sec">${cur?(t==='criaturas'?criForm(cur):hbForm(t,cur)):baseSel?(t==='criaturas'?criBaseView(baseSel):hbBaseView(t,baseSel)):`<div class="empty">Crie um conteúdo novo ou selecione algo do catálogo para ver e ajustar.<br>Tudo que você cria fica num <b>pacote</b> com nome, que pode ser ligado e desligado na aba Mesa e exportado para outras pessoas.</div>`}</div>
   </div></div></div>`;
}
function hbBaseView(t,x){
  const lines=HB_SCHEMA[t].map(([k,l])=>{let v=getPath(x,k);if(v==null||v===''||(Array.isArray(v)&&!v.length))return '';
    if(k==='habilidades')v=v.map(hh=>`${hh.nex}: ${hh.nome}${hh.desc?' — '+hh.desc:''}`).join('\n');else if(k==='mods')v=v.map(m=>sgn(+m.valor)+' '+alvoNome(m.alvo)).join(', ');
    else if(k==='pericias'||k==='periciasFixas')v=v.map(perNome).join(', ');else if(k==='elemento')v=ELEM[v];else if(k==='classe')v=(byId('classes',v)||{}).nome||v;
    else if(typeof v==='boolean')v=v?'Sim':'Não';else if(typeof v==='object')v=JSON.stringify(v);
    return `<div class="fld"><span>${h(l)}</span><div style="white-space:pre-wrap">${h(v)}</div></div>`}).join('');
  return `<div class="sec-h"><h2>${h(x.nome)}</h2>${fonteBadge(x)||'<span class="badge">livro base</span>'}<div class="row"><button class="btn acc sm" data-act="hbOverride" data-id="${h(x.id)}">Ajustar para minha mesa</button><button class="btn sm" data-act="hbClone" data-id="${h(x.id)}">Usar como modelo</button></div></div>
   <div class="grid">${lines}</div><p class="hint">“Ajustar” cria uma versão sua que substitui esta nas fichas (enquanto o pacote estiver ligado). “Usar como modelo” cria um conteúdo novo a partir dela.</p>`;
}
function hbForm(t,x){
  const isOver=(D[t]||[]).some(b=>b.id===x.id);const pk=pacotesHB();
  const fields=HB_SCHEMA[t].map(([k,l,ty])=>{const v=getPath(x,k);const id=`hb-${k.replace(/\./g,'-')}`;
    switch(ty){
     case 'area':return fld(l,`<textarea class="inp" id="${id}" data-h="${k}" rows="3">${h(v)}</textarea>`,'span2');
     case 'num':return fld(l,`<input class="inp num" id="${id}" type="number" data-h="${k}" data-num value="${h(v??'')}">`);
     case 'bool':return `<label class="row" style="font-size:13px"><input type="checkbox" id="${id}" data-h="${k}" ${v?'checked':''}> ${h(l)}</label>`;
     case 'elem':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${Object.entries(ELEM).map(([a,b])=>opt(a,a?b:'Nenhum / varia',v)).join('')}</select>`);
     case 'circ':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-num data-r>${[1,2,3,4].map(n=>opt(n,n+'º ('+CUSTO_CIRC[n]+' PE)',v)).join('')}</select>`);
     case 'cat':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-num data-r>${CAT_NOME.slice(0,5).map((n,i)=>opt(i,n,v)).join('')}</select>`);
     case 'attr':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${ATTR.map(a=>opt(a,ATTR_NOME[a],v)).join('')}</select>`);
     case 'alc':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${opt('','—',v)}${Object.entries(ALCANCE).map(([a,b])=>opt(a,b,v)).join('')}</select>`);
     case 'aplica':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${Object.entries(MOD_APLICA).map(([a,b])=>opt(a,b,v)).join('')}</select>`);
     case 'tipoCond':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${Object.entries(TIPO_COND).map(([a,b])=>opt(a,b,v)).join('')}</select>`);
     case 'tipoItem':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${Object.entries(TIPO_ITEM).map(([a,b])=>opt(a,b,v)).join('')}</select>`);
     case 'classe':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${opt('','Escolha…',v)}${cat('classes').map(c=>opt(c.id,c.nome,v)).join('')}</select>`);
     case 'tipoPoder':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${opt('geral','Geral (qualquer classe)',v)}${opt('paranormal','Paranormal',v)}${cat('classes').map(c=>opt(c.id,'Classe: '+c.nome,v)).join('')}</select>`);
     case 'tipoElem':return fld(l,`<select class="inp" id="${id}" data-h="${k}" data-r>${opt('elemento','Elemento novo',v)}${opt('fusao','Fusão de elementos',v)}</select>`);
     case 'elemlist':return x.tipo!=='fusao'?'':`<div class="fld span2"><span>${h(l)}</span><div class="checks">${Object.entries(ELEM).filter(([a])=>a&&a!==x.id).map(([a,b])=>`<label><input type="checkbox" data-act="hbPer" data-k="${k}" data-id="${h(a)}" ${(v||[]).includes(a)?'checked':''}> ${elBadge(a)}</label>`).join('')}</div><span class="hint">Rituais desta fusão também contam como de cada elemento marcado (para bônus de DT, custo e dano de itens e habilidades).</span></div>`;
     case 'cor':return fld(l,`<div class="row"><input type="color" class="inp" id="${id}" data-h="${k}" data-r value="${h(v||'#3aa17e')}" style="width:64px;padding:2px">${elBadge(x.id)}</div>`);
     case 'perlist':return `<div class="fld span2"><span>${h(l)}</span><div class="checks">${pericias().map(p=>`<label><input type="checkbox" data-act="hbPer" data-k="${k}" data-id="${p.id}" ${(v||[]).includes(p.id)?'checked':''}> ${h(p.nome)}</label>`).join('')}</div></div>`;
     case 'mods':return `<div class="fld span2"><span>${h(l)}</span><div class="grid" style="gap:6px">${(v||[]).map((m,i)=>modRow('h',i,m)).join('')}<div><button class="btn sm" data-act="hbModAdd">+ Modificador</button> <span class="hint">Somados automaticamente na ficha (ex.: +2 Defesa, +1 PV por nível).</span></div></div></div>`;
     case 'habs':return `<div class="fld span2"><span>${h(l)}</span><div class="grid" style="gap:6px">${(v||[]).map((hh,i)=>`<div class="subrow"><input class="inp num" type="number" data-h="${k}.${i}.nex" data-num value="${h(hh.nex)}" aria-label="NEX"><input class="inp" data-h="${k}.${i}.nome" value="${h(hh.nome)}" placeholder="Nome da habilidade"><button class="btn sm ghost danger" data-act="hbHabDel" data-i="${i}" aria-label="Remover">✕</button><textarea class="inp full" data-h="${k}.${i}.desc" rows="2" placeholder="Descrição">${h(hh.desc)}</textarea></div>`).join('')}<div><button class="btn sm" data-act="hbHabAdd">+ Habilidade</button> <span class="hint">O primeiro campo é o NEX (%) em que ela é liberada.</span></div></div></div>`;
     default:return fld(l,`<input class="inp" id="${id}" data-h="${k}" value="${h(v??'')}">`);
    }}).join('');
  return `<div class="sec-h"><h2 data-d="hbNome">${h(x.nome||'Sem nome')}</h2>${isOver?'<span class="badge acc">ajuste de conteúdo oficial</span>':'<span class="badge hb">homebrew</span>'}
    <div class="row">${S.confirm==='hbDel'?`<span class="confirm">${isOver?'Restaurar o original?':'Excluir?'} <button class="btn sm danger" data-act="hbDelOk">${isOver?'Restaurar':'Excluir'}</button><button class="btn sm" data-act="cancel">Cancelar</button></span>`:`<button class="btn sm danger" data-act="hbDel">${isOver?'Restaurar original':'Excluir'}</button>`}</div></div>
   <div class="grid g2">${fld('Pacote (nome do homebrew)',`<input class="inp" data-h="pacote" list="pk-list" value="${h(x.pacote||'Minha mesa')}"><datalist id="pk-list">${pk.map(p=>`<option value="${h(p)}">`).join('')}</datalist>`)}${fields}</div>
   ${t==='elementos'?elemUso(x):''}
   <p class="hint">Salvo automaticamente. O pacote aparece na aba Mesa, onde pode ser ligado ou desligado para todas as fichas.</p>`;
}

/* Elemento do homebrew: o que já usa este elemento e atalhos para criar conteúdo dele. */
function elemUso(x){const tipos=[['rituais','Ritual','ritual'],['poderes','Poder','poder'],['itens','Item','item'],['modificacoes','Maldição','maldição'],['criaturas','Criatura','criatura']];
  const usa=it=>it&&(it.elemento===x.id||it.elemento2===x.id||(it.elementos||[]).includes(x.id));
  const lst=tipos.map(([k,l])=>{const hb=(S.hb[k]||[]).filter(usa);return hb.length?`<div><b>${l}${hb.length>1?'s':''}:</b> ${hb.map(y=>`<button class="btn sm ghost" data-act="hbIr" data-t="${k}" data-id="${h(y.id)}">${h(y.nome||'Sem nome')}</button>`).join(' ')}</div>`:''}).join('');
  return `<div class="card" style="margin-top:12px"><h4>Conteúdo de ${h(x.nome||'este elemento')}</h4>${lst||'<p class="hint">Nada criado com este elemento ainda.</p>'}
   <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">${tipos.map(([k,,n])=>`<button class="btn sm acc" data-act="hbElemCriar" data-t="${k}" data-el="${h(x.id)}">+ ${h(n)} de ${h(x.nome||'elemento')}</button>`).join('')}</div>
   <p class="hint">O elemento aparece nas listas de elemento de rituais, poderes, itens, maldições e criaturas, nos filtros e como afinidade. A cor vale para as etiquetas e os cartões.</p></div>`}

/* ============================== GUIA ============================== */
function renderGuia(){
  const s=(t,body)=>`<div class="sec"><div class="sec-h"><h2>${t}</h2></div>${body}</div>`;
  return `<div class="sheet"><div class="sheet-head"><div class="name"><span class="eyebrow">Como usar</span><h2 class="bigh">Guia</h2></div></div><div class="pane guia">
  ${s('Começando',`<ol><li>Na aba <b>Mesa</b>, ligue os livros e suplementos da sua campanha (Sobrevivendo ao Horror e cada Arquivo Secreto aparecem pelo nome) e as regras opcionais que vocês usam.</li>
   <li>Em <b>Fichas</b>, crie um agente e preencha o Dossiê: origem, classe, NEX, trilha e atributos (botões + e − na estrela).</li>
   <li>Perícias, Habilidades, Rituais e Inventário calculam bônus sozinhos. Clique no dado (${D20}) para rolar.</li></ol>`)}
  ${s('Vida, esforço e sanidade',`<p>A faixa de estado no topo da ficha está sempre visível. No campo de cada barra, digite e aperte <b>Enter</b>:</p>
   <ul><li><code>-15</code> ou só <code>15</code> perde 15 · <code>+8</code> recupera 8 · <code>=20</code> define o valor · <code>-2d6</code> rola o dano para você.</li>
   <li>Os pontos <b>temporários</b> (campo “temp”) são gastos primeiro e somem no <b>Fim de cena</b>.</li>
   <li>Chegar a 0 PV marca <i>morrendo</i>; abaixo de metade da Sanidade, <i>perturbado</i>; com 0, <i>enlouquecendo</i>. Use os contadores de turno.</li></ul>`)}
  ${s('Retrato do agente',`<p>Ao lado das barras fica o <b>retrato</b>. Ele muda sozinho com o estado: <i>normal</i>, <i>machucado</i> (metade dos PV), <i>perturbado</i>, <i>caído</i> (morrendo ou inconsciente), <i>enlouquecendo</i> e <i>morto</i> (marcado à mão).</p>
   <ul><li>Clique no retrato para abri-lo grande e enviar uma arte para cada estado. Sem arte própria, o estado usa a mais próxima com um efeito por cima (caído escurece e inclina, enlouquecendo distorce as cores…).</li>
   <li>As barras se mexem e piscam quando você perde ou recupera pontos.</li>
   <li>Embaixo dele aparecem as vezes que o agente <b>caiu</b> (entrou em morrendo) e <b>enlouqueceu</b> nesta sessão. “Nova sessão” zera esses números e guarda o total.</li>
   <li>Numa campanha, o mestre vê o retrato e os contadores de cada jogador no Escudo → Agentes.</li><li>Os jogadores veem os colegas na faixa <b>Grupo</b>, abaixo das barras: retrato, estado e contadores. O mestre escolhe em Escudo → Agentes se aparecem também as barras com números, só as barras, nenhuma barra, ou se o grupo fica escondido. Atributos, perícias e inventário continuam só para o mestre.</li><li>No Escudo → Agentes o mestre pode <b>esconder uma ficha do grupo</b> (os outros jogadores deixam de vê-la), <b>zerar caídas e enlouquecimentos</b> de um ou de todos, e abrir a <b>janela do grupo</b> (só do mestre): retratos, PV, PE, SAN ou PD e o ícone do estado, atualizados sozinhos. Clique num número para alterar os pontos do agente (−15, +8, =20 ou 2d6): vale na ficha do jogador na hora. O estilo “Transmissão” com fundo transparente serve de overlay no OBS.</li></ul>`)}
  ${s('Ping',`<p>Com a conta no servidor e uma campanha, aparece o botão <b>Ping</b> no canto da tela. Ele manda um aviso rápido que surge como pop-up, com som, para quem recebe:</p>
   <ul><li>O jogador manda para o mestre; o mestre manda para todos os jogadores ou para um só.</li>
   <li>Há mensagens prontas (“Posso agir agora?”, “Sua vez!”…) ou escreva a sua. “Urgente” toca mais forte e chacoalha o aviso.</li>
   <li>“Responder” já abre a resposta para quem mandou. A aba do navegador mostra quantos pings estão esperando.</li><li>A aba <b>Histórico</b> mostra os pings dos últimos 30 dias: o jogador vê os que mandou e recebeu; o mestre vê todos e pode apagar qualquer um.</li></ul>`)}
  ${s('Condições',`<p>“+ Condição” liga e desliga qualquer condição. Penalidades em dados, Defesa e deslocamento entram nas contas na hora; condições que incluem outras (agarrado → desprevenido e imóvel) ligam as demais; ficar abalado duas vezes vira apavorado. Em chamas e sangrando ganham um botão de dano no início do turno.</p>`)}
  ${s('Mudanças automáticas',`<ul><li><b>Transcender:</b> ao adicionar um poder paranormal por “+ Transcender”, a Sanidade máxima daquele NEX é retirada (ou os PD, com Determinação). Desmarque se o poder veio de outra fonte.</li>
   <li><b>Conjurar:</b> desconta PE, aplica penalidades de condições e faz o teste do Custo do Paranormal; rituais de Medo sempre cobram Sanidade.</li>
   <li><b>Itens amaldiçoados:</b> modificações e maldições sobem a categoria, e o resultado de testes ligados a elas oferece o preço da maldição.</li>
   <li><b>Aliados ativos</b> somam bônus de perícia e dados. Afinidade ativa os efeitos extras dos poderes do mesmo elemento.</li>
   <li><b>Habilidades com botão:</b> habilidades de trilha que gastam PE (Ataque Extra, Revidar, Discurso Motivador, Duro de Matar…) têm um botão que desconta o PE e aplica o que der: bônus na aba Bônus, dano reduzido à metade, ficar com 1 PV. As trilhas <b>Monstruoso</b> têm o botão do ritual diário, que liga os efeitos do elemento até o fim do dia (em NEX 99%, permanentes no Combatente).</li>
   <li><b>DT nas descrições:</b> “DT Agi”, “DT Pre” e parecidos viram o número da sua ficha.</li>
   <li><b>Munição</b> (regra opcional Contagem de munição): cada arma de fogo mostra o pente (edite a capacidade se sua mesa usa outra) e “Recarregar” gasta um pacote.</li>
   <li><b>Grimório Ritualístico:</b> marque quais rituais estão no grimório; para conjurá-los é preciso empunhá-lo e gastar uma ação completa folheando. Vale também quando a habilidade vem de Dominar Habilidade Ritualística.</li>
   <li><b>Flashback</b> (Especialista): escolha no poder qual origem ele copia; os bônus dela entram na ficha.</li></ul>`)}
  ${s('Itens com efeitos',`<p>Em qualquer item, abra <b>Detalhes → Efeitos automáticos</b> e adicione o que ele faz: atributo, perícia, Defesa, PV/PE/SAN máximos, deslocamento, ataque, dano de armas, custo, dano ou DT de rituais (de um elemento ou todos), resistência a dano ou um lembrete. Escolha quando vale (equipado, sempre no inventário ou ao usar, indo para a aba Bônus) e, com mais de um efeito, se valem juntos ou “um OU outro”, trocando direto no item. Em dano, “+1d” soma um dado igual ao da arma ou ritual.</p>
   <p>Exemplo: Colar de Ossos (Cat. II, 0 espaços, Morte) com “Custo de rituais · Morte · −1” e “Dano de rituais · Morte · +1d”, no modo “um OU outro”.</p>`)}
  ${s('Detalhes rápidos',`<p>Onde o texto aparece resumido (rituais na lista de aprender, itens no inventário, condições, elementos do homebrew, Origem, Classe e Trilha no Dossiê), passe o mouse (ou segure o dedo) para ver tudo. No Dossiê, <b>Ver todas</b> ao lado de Origem, Classe e Trilha lista as opções com perícias, poderes e habilidades completas para escolher sem precisar pegar antes.</p>`)}
  ${s('Interlúdio e Bônus',`<p>Na aba <b>Interlúdio</b>, escolha as ações (dormir, alimentar-se, exercitar, ler, relaxar…) e as opções de cada uma, depois clique em <b>Concluir interlúdio</b>. O app recupera PV, PE e Sanidade pela condição de descanso e guarda bônus como +1d6 de Ler. Poderes que criam novas ações (Meditação Ocultista, Ensaio, Sintonização) aparecem ali.</p>
   <p>A aba <b>Bônus</b> lembra tudo que está valendo: dados de interlúdio (com botão para rolar e gastar), efeitos de rituais em você, bônus temporários que você criar, aliados e itens. Os dados guardados também aparecem no resultado de cada rolagem compatível.</p>`)}
  ${s('Perícias',`<p>Na aba Perícias, clique no <b>nome</b> de uma perícia para ver tudo o que ela permite fazer: cada uso, a DT, a ação gasta e o grau exigido (os usos que você ainda não pode fazer ficam marcados).</p>`)}
  ${s('Reações, rituais sustentados e lembretes',`<p><b>Reação:</b> rituais como Alterar Destino, Sede de Adrenalina, Tela de Ruído e Salto Fantasma (discente) mostram um bloco “Reação” ao conjurar. Informe o dano sofrido para o app descontar a RD e tirar só o resto dos PV, ou escolha o teste para rolar com o bônus. Como reação, o efeito é imediato e não fica na aba Bônus.</p>
   <p><b>Sustentado:</b> o ritual aparece na aba Bônus com “Manter (−1 PE)” para o início de cada turno e “Encerrar”. Só um ritual sustentado por vez: conjurar outro encerra o anterior.</p>
   <p><b>Lembretes:</b> rituais que deixam algo para os próximos turnos (Chamas do Caos, Tentáculos de Lodo, Poeira da Podridão, Contato Paranormal, Embaralhar…) também vão para a aba Bônus, mesmo conjurados em outro alvo, com botões para rolar o dano de cada turno, contar cópias ou usar os dados.</p>
   <p><b>Armadura de Sangue</b> soma com outros rituais, mas não com a Defesa da proteção: vale o maior dos dois.</p>`)}
  ${s('Rituais em outros personagens',`<p>Em “Conjurar…”, escolha o alvo: você, um aliado/NPC da sua ficha ou um inimigo. Fora de você, aparece o cartão <b>Para o mestre</b> com a DT, o teste de resistência e o efeito. O dano só é rolado pelo app se você marcar “Rolar o dano para mim”; deixe desmarcado para rolar os dados na mesa.</p>`)}
  ${s('Campanha (servidor próprio)',`<ol><li>Disponível quando o app roda no servidor com login. O mestre abre <b>Campanha</b>, cria uma e passa o código.</li>
   <li>Cada jogador entra com o código e, no Dossiê de cada agente, escolhe a campanha no campo <b>Campanha</b>.</li>
   <li>O mestre vê e <b>edita</b> as fichas ligadas (tirar ou dar itens, mudar PV, PE e Sanidade…) e recebe os avisos de rituais com DT e teste de resistência. Mudanças do mestre entram na ficha do jogador sem aviso. Jogadores veem só as próprias fichas e, na faixa <b>Grupo</b>, os colegas que o mestre não escondeu.</li>
   <li><b>Ao vivo:</b> pings, iniciativa, dano, mudanças de ficha e de regras chegam aos outros em cerca de 1 segundo, sem recarregar.</li>
   <li><b>Regras da campanha:</b> cada agente ligado a uma campanha usa sozinho os livros, as regras opcionais e as automações que o mestre dela publicou, sempre atualizados. Agentes sem campanha (ou de outra campanha) não são afetados. Pacotes de homebrew não são copiados: exporte e mande o arquivo para os jogadores.</li></ol>`)}
  ${s('Efeitos de afinidade (experimental)',`<p>Com um agente que tem afinidade aberto na aba Fichas, o fundo e as cores do site mudam: <b>Sangue</b> (oceano vermelho invertido e o símbolo jorrando sangue), <b>Morte</b> (lodo saindo dos cantos e formando a espiral), <b>Conhecimento</b> (frases da Ordem em sigilos subindo e o símbolo com sigilos que mudam) e <b>Energia</b> (chama com o símbolo e raios neon). Desligue em “Efeitos de …”, acima dos PV. Com Energia, as <b>Peripécias do Anfitrião</b> trocam nomes da ficha de tempos em tempos (só o texto; nada muda nas regras); clique num nome trocado para desfazer a peça e a cor pode ser escolhida. Se o sistema estiver com “reduzir movimento”, o fundo fica parado.</p>`)}
  ${s('Afinidade e poderes paranormais',`<p>Como no livro: com afinidade num elemento, um poder paranormal desse elemento pode ser escolhido <b>uma segunda vez</b> para receber o benefício “Afinidade”. No cartão do poder, use “Escolher de novo para a afinidade” (conta como um novo poder e pode ser via Transcender). Resistir a Elemento conta como poder do elemento escolhido. Expansão de Conhecimento pede o poder de outra classe que você aprende; a 2ª escolha com afinidade dá um segundo. Se preferir que a afinidade valha sem escolher de novo, ligue a regra da casa <b>Afinidade automática</b> em Mesa → Regras opcionais.</p>`)}
  ${s('Regras por agente e por campanha',`<ol><li>No Dossiê, o campo <b>Regras</b> define o que vale para cada agente: <b>Do mestre da campanha</b> (padrão para quem está numa campanha: as que o mestre publicou, sempre atualizadas), <b>Gerais</b> (as da aba Mesa; padrão sem campanha) ou <b>Próprias deste agente</b> (editadas na aba Mesa, escolhendo o agente em “Editando”).</li>
   <li>O mestre pode dar regras próprias a cada campanha: na aba Mesa, em “Editando”, escolha a campanha e clique em “Dar regras próprias a esta campanha”. São essas que os jogadores dela recebem e que o Escudo usa.</li></ol>`)}
  ${s('Escudo do Mestre e iniciativa',`<ol><li>Quem criou uma campanha ganha a aba <b>Escudo do Mestre</b>: combate e iniciativa, agentes ligados, avisos de rituais, bestiário com as criaturas e NPCs dos livros ligados e tabelas de referência (DTs, alcances, condições).</li>
   <li>No <b>Combate</b>, clique em <b>Pedir iniciativa</b>. Cada jogador vê um aviso na ficha e pode <b>rolar no app</b> ou digitar o valor que tirou nos <b>dados físicos</b>. O mestre também pode digitar o valor por eles.</li>
   <li>Criaturas entram pelo botão <b>Combate</b> do bestiário (rolam iniciativa e trazem PV e Defesa); NPCs avulsos podem ser adicionados com um nome e um valor. <b>Próximo</b> avança o turno e a rodada, e os jogadores veem de quem é a vez. Os dados das criaturas ficam só para o mestre.</li>
   <li><b>Dano e cura:</b> no painel do Combate, escolha o alvo, <b>quem causou</b>, o valor (número ou dados, como 2d8+4) e o tipo de dano. Resistências, imunidades e vulnerabilidades da criatura já são descontadas (marque “Ignorar resistências” se precisar). Os ataques de cada criatura aparecem na linha dela; a rolagem de dano ganha botões para mandar o dano direto a um agente.</li>
   <li><b>Jogadores atacando pelo app:</b> durante o combate, a rolagem de ataque da arma mostra “Atacar” com cada inimigo. O app compara com a Defesa da criatura (sem mostrá-la ao jogador) e, se acertar, rola o dano e já manda para o alvo com as resistências descontadas. A rolagem de dano de uma arma ou ritual também mostra os inimigos como alvo. <b>Rituais:</b> no Conjurar, marque os “Alvos no combate” (um ou vários). O app rola o dano ou a cura, rola o teste de resistência da criatura contra a sua DT (passou: metade ou anula, conforme o ritual), desconta resistências e marca o ritual como efeito na criatura quando ele tem duração. No Escudo, os ataques das criaturas funcionam do mesmo jeito contra os agentes. Dano ou cura que o mestre mandar aparece como aviso na ficha, com o botão Aplicar.</li>
   <li><b>Agentes:</b> PV, PE, Sanidade e PD de cada jogador editáveis direto no cartão; “Ver ficha” abre a ficha para editar; o botão “Visível no grupo / Escondida do grupo” tira a ficha da faixa Grupo dos outros jogadores; “Zerar caídas e enlouquecimentos” começa a contagem da sessão de novo. <b>Janela do grupo</b> abre uma janela só com os retratos e barras dos jogadores, no estilo overlay de stream, onde o mestre também pode mudar os valores (os jogadores não têm acesso a ela).</li>
   <li><b>Efeitos:</b> marque condições nas criaturas pelo “+ efeito”; nos agentes valem as condições e efeitos ativos da ficha. A cada turno o app anota quem estava sob quais efeitos.</li>
   <li>Ao <b>encerrar o combate</b> aparece o resumo: dano causado e sofrido, cura feita e recebida, abates, turnos, turnos sob cada efeito e a linha do tempo. Os jogadores também podem ver o resumo.</li></ol>`)}
  ${s('Criaturas, NPCs e fichas da campanha',`<ol><li>Em <b>Homebrew → Criaturas e NPCs</b> ficam todas as criaturas dos livros. Use “Usar como modelo” ou “+ Criar criatura ou NPC” para montar uma ficha completa: identidade, presença perturbadora, defesas e resistências, atributos e testes (no formato 2d20+10), ataques, habilidades e Enigma de Medo. Ela entra no bestiário do Escudo enquanto o pacote estiver ligado.</li>
   <li>No Escudo, a aba <b>Fichas</b> junta os NPCs e monstros da campanha em grupos (Culto, Aliados, Chefes…). Cada um tem nome próprio na campanha, descrição do mestre e quantas informações você quiser (segredos, falas, fraquezas). “Iniciativa” (ou “Todos na iniciativa”) põe no combate já com PV, Defesa e resistências. A seta ▸ mostra a descrição e as informações; o grupo muda direto no cartão.</li>
   <li>Não precisa abrir o Escudo: no Homebrew (e no Bestiário) há “Adicionar às fichas”, com a campanha e o grupo.</li></ol>`)}
  ${s('Mapas',`<ol><li>No Escudo, aba <b>Mapas</b>, crie um mapa com nome e tamanho.</li>
   <li>No modo <b>Editar</b>, use <b>Cômodo</b> e arraste para criar um cômodo com paredes (cômodos encostados dividem a parede), ou pinte piso, parede e porta casa a casa.</li>
   <li>No modo <b>Usar</b>, clique num cômodo para dar nome e colocar criaturas do bestiário, itens ou anotações. “Combate” coloca as criaturas na iniciativa.</li>
   <li>Os mapas ficam salvos na sua conta, com tudo o que você colocou neles, para abrir em outra sessão.</li></ol>`)}
  ${s('Aliados e NPCs',`<p>Adicione aliados do catálogo (Acólito, Mascarados, Pássaros, animais…) ou crie NPCs com PV, Defesa, ataque e dano. NPCs aceitam o mesmo campo de dano rápido.</p>`)}
  ${s('Homebrew',`<ol><li>Na aba <b>Homebrew</b>, escolha o tipo (origem, classe, trilha, poder, ritual, item, modificação, aliado, condição, perícia, criatura ou elemento) e clique em <b>Criar</b>.</li>
   <li><b>Elementos:</b> crie elementos novos ou fusões (marque os elementos que se juntam), com cor, forte/fraco contra, descrição e propriedades. Eles aparecem nas listas de elemento de rituais, poderes, itens e criaturas, e os botões no fim da página criam conteúdo do elemento. Rituais de uma fusão contam como de cada elemento dela para bônus de DT, custo e dano.</li>
   <li>Dê um nome de <b>pacote</b> (ex.: “Campanha do Ricardo”). Cada pacote vira um interruptor na aba Mesa.</li>
   <li>Use <b>Modificadores</b> para que o conteúdo mude números da ficha (+2 Defesa, +1 PV por nível, +5 em Furtividade).</li>
   <li>Para mudar algo oficial, selecione-o no catálogo e clique em <b>Ajustar para minha mesa</b>: sua versão substitui a original enquanto o pacote estiver ligado.</li>
   <li><b>Exportar pacotes</b> gera um arquivo que outra pessoa importa em “Importar”.</li></ol>`)}
  ${s('Overlay para transmissão (Windows)',`<p>Mostra os perfis do grupo (retrato, PV, SAN/PD, PE e estado) numa janela <b>transparente, sem moldura e sempre por cima</b>, para o mestre deixar em outro monitor ou capturar na live.</p>
   <p><a class="btn acc" href="https://github.com/GabiEgg/agora-vai/releases/download/overlay/Cristopher-Overlay.exe" target="_blank" rel="noopener" download>Baixar o Cristopher Overlay (.exe)</a></p>
   <ol><li>Baixe e abra o <b>Cristopher-Overlay.exe</b> (não precisa instalar). Se o Windows avisar “O Windows protegeu o computador”, clique em <b>Mais informações → Executar assim mesmo</b>: o programa não tem assinatura paga.</li>
    <li>No Cristopher, como mestre: <b>Escudo → Agentes → Janela do grupo → Link para OBS</b> e copie o link.</li>
    <li>Cole o link no overlay. Arraste a janela para o monitor e o lugar que quiser e ajuste o tamanho pelas bordas.</li>
    <li><b>Ctrl+Shift+O</b> (ou clique no ícone na bandeja, perto do relógio) trava a janela: a moldura tracejada some e os cliques passam através dela. Repita para mover de novo.</li>
    <li>Passe o mouse no overlay (destravado) para ver a <b>barra de controles</b>: Travar, cor, tamanho, <b>Janela normal</b> (com moldura, como uma janela comum; “Modo overlay” volta ao transparente), Esconder, Trocar link e ✕ para fechar.</li>
    <li>Pelo ícone na bandeja: tamanho (pequeno, médio, grande), <b>cor dos perfis</b>, <b>borda tracejada</b> ao destravar (desmarque para tirar a borda amarela), sempre por cima, esconder da tela, trocar o link e sair. A posição fica guardada.</li></ol>
   <p><b>Esconder da sua tela e continuar na live:</b> no OBS, adicione o link como <b>fonte de navegador</b> (Fontes → + → Navegador), não como captura de janela. Essa fonte funciona sozinha, então você pode usar “Esconder da tela” no overlay (ou minimizar a Janela do grupo) e os perfis continuam aparecendo no OBS. Janela minimizada não aparece em captura de janela, porque o Windows para de desenhá-la.</p>
   <p class="hint">Só aparecem os agentes que não estão escondidos. A cor também pode ser escolhida na Janela do grupo (opção “Cor”) antes de copiar o link.</p>`)}
  ${s('Imagens',`<p>Quem pode editar este artifact pode anexar uma imagem a qualquer item (em Detalhes) ou retrato a NPCs. Marque “usar em todo item com esse nome” para que todas as fichas mostrem a mesma imagem.</p>`)}
  ${s('Seus dados',`<p>As fichas ficam salvas na sua conta (ou neste navegador, se a conta não estiver disponível). Use “Exportar backup completo” de vez em quando.</p>`)}
  <p class="hint">Os textos de regras são resumos para consulta rápida. Para o texto completo, consulte os livros.</p></div></div>`;
}

/* ============================== MODAIS ============================== */
let pickState={type:null,q:'',all:false,ctx:null};
function openPick(type,ctx=null){pickState={type,q:'',all:false,ctx};renderPick()}
function modal(titulo,body,extraHead=''){
  document.getElementById('modal').innerHTML=`<div class="modal" data-act="closeModal"><div class="modal-box" role="dialog" aria-modal="true" aria-label="${h(titulo)}">
   <div class="modal-h"><h3>${h(titulo)}</h3>${extraHead}<button class="btn sm" data-act="closeModal">Fechar</button></div>${body}</div></div>`;
  if(S.view==='ficha'&&typeof dtAplicar==='function')dtAplicar(document.getElementById('modal'));
}
function renderPick(){
  const f=F();const r=calc(f);const {type,q,all,ctx}=pickState;const qq=slug(q);
  let list,src=type;
  if(type==='transcender'){src='poderes';list=cat('poderes').filter(p=>p.tipo==='paranormal')}
  else if(type==='mods'){src='modificacoes';const it=f.inventario[ctx];list=cat('modificacoes').filter(m=>all||aplicaMod(m,it))}
  else list=cat(type);
  if(type==='poderes'&&!all){const tg=new Set(D.extras.tornarGeral||[]);list=list.filter(p=>p.tipo==='geral'||p.tipo===f.classe||(tg.has(p.id)&&fonteOn('sah')))}
  if(type==='rituais'&&!all)list=list.filter(x=>+x.circulo<=r.circ&&(!x.trilha||true));
  if(qq)list=list.filter(x=>slug(x.nome+' '+(x.desc||'')+' '+(x.poderDesc||'')+' '+(x.bonus||'')).includes(qq));
  const livrosHtml=filtroLivros(list,'pick:'+type);list=porLivro(list,'pick:'+type);
  // filtros por círculo/elemento (rituais) e tipo (itens)
  const elsX=x=>(x.elementos||[x.elemento]).filter(Boolean);
  const elsK=x=>{const e=elsX(x);return e.length?e:['_']};
  if(type==='rituais'){const base=list;list=list.filter(x=>ligado('pick:circ',x.circulo)&&elsK(x).some(e=>ligado('pick:rel',e)));pickState._base=base}
  if(src==='poderes'){pickState._pre=new Map(list.map(x=>[x.id,preReqCheck(x,f,r)]));if(S.soPosso)list=list.filter(x=>pickState._pre.get(x.id).ok&&!(f.poderes.some(p=>p.ref===x.id)&&!x.repetivel));pickState._base=list;const ptk=x=>['geral','paranormal'].includes(x.tipo)?x.tipo:'_classe';list=list.filter(x=>ligado('pick:ptipo',ptk(x))&&ligado('pick:pel',x.elemento||'_'))}
  if(type==='itens'){pickState._base=list;list=list.filter(x=>ligado('pick:tipo',x.tipo)&&ligado('pick:cat',+x.cat||0))}
  const has=x=>(src==='poderes')?f.poderes.some(p=>p.ref===x.id)&&!x.repetivel:type==='rituais'?f.rituais.includes(x.id):type==='aliados'?(f.aliados||[]).some(a=>a.ref===x.id):false;
  const titulo={poderes:'Adicionar poder',transcender:'Transcender: poder paranormal',rituais:'Aprender ritual',itens:'Adicionar item',aliados:'Adicionar aliado',mods:'Modificação ou maldição'}[type];
  const filtroL={poderes:'Mostrar poderes de outras classes',rituais:'Mostrar círculos acima do permitido',mods:'Mostrar todas'}[type]||'';
  const sub=x=>src==='poderes'?`${tipoPoderNome(x.tipo)}${x.prereq?' · '+x.prereq:''}`:type==='rituais'?`${x.circulo}º círculo · ${CUSTO_CIRC[x.circulo]} PE`:type==='aliados'?`Bônus: ${x.bonus}`:type==='mods'?`${MOD_APLICA[x.aplica]||x.aplica}${x.maldicao?' · maldição (+II/+I categoria)':' · +I categoria'}`:`${TIPO_ITEM[x.tipo]||x.tipo} · Cat. ${CAT_NOME[x.cat]} · ${x.esp} esp.${x.dano?' · '+x.dano+' '+(x.critico||''):''}${x.defesa?' · Defesa +'+x.defesa:''}`;
  const ordenar=(a,b)=>String(a.nome).localeCompare(b.nome,'pt');
  let grupo=null;
  if(type==='rituais'){grupo=x=>[+x.circulo,x.circulo+'º círculo · '+CUSTO_CIRC[x.circulo]+' PE'];list=list.slice().sort((a,b)=>+a.circulo-+b.circulo||ordEl(a.elemento)-ordEl(b.elemento)||ordenar(a,b))}
  else if(type==='itens'){grupo=x=>[(ORD_TIPO.indexOf(x.tipo)+99)%99,TIPO_ITEM[x.tipo]||x.tipo];list=list.slice().sort((a,b)=>grupo(a)[0]-grupo(b)[0]||+a.cat-+b.cat||ordenar(a,b))}
  else if(type==='transcender'){grupo=x=>[ordEl(x.elemento),x.elemento?ELEM[x.elemento]:'Qualquer elemento'];list=list.slice().sort((a,b)=>ordEl(a.elemento)-ordEl(b.elemento)||ordenar(a,b))}
  else if(src==='poderes'){const ord=t=>t===f.classe?0:t==='geral'?1:t==='paranormal'?3:2;grupo=x=>x.tipo==='paranormal'?[30+ordEl(x.elemento),'Paranormal · '+(x.elemento?ELEM[x.elemento]:'Qualquer elemento')]:[ord(x.tipo),tipoPoderNome(x.tipo)];list=list.slice().sort((a,b)=>ord(a.tipo)-ord(b.tipo)||String(a.tipo).localeCompare(b.tipo)||(a.tipo==='paranormal'?ordEl(a.elemento)-ordEl(b.elemento):0)||ordenar(a,b))}
  const lim=list.slice(0,300);
  const B0=pickState._base||[];const conta=(f2)=>B0.filter(f2).length;
  const ELS=Object.keys(ELEM).filter(Boolean); /* inclui elementos e fusões do homebrew */
  const filtroPod=src==='poderes'?(type==='poderes'?chipsTog('pick:ptipo','Tipo',[['_classe','De classe'],['geral','Gerais'],['paranormal','Paranormais']].filter(([k])=>B0.some(x=>(['geral','paranormal'].includes(x.tipo)?x.tipo:'_classe')===k)).map(([k,l])=>[k,l,'',conta(x=>(['geral','paranormal'].includes(x.tipo)?x.tipo:'_classe')===k)])):'')
     +chipsTog('pick:pel','Elemento',ELS.filter(e=>B0.some(x=>x.elemento===e)).map(e=>[e,ELEM[e],'el el-'+e,conta(x=>x.elemento===e)]).concat(B0.some(x=>!x.elemento)?[['_',type==='transcender'?'Qualquer':'Sem elemento','',conta(x=>!x.elemento)]]:[])):'';
  const filtros=src==='poderes'?filtroPod:type==='rituais'?chipsTog('pick:circ','Círculo',[1,2,3,4].filter(c=>B0.some(x=>+x.circulo===c)).map(c=>[c,c+'º','',conta(x=>+x.circulo===c)]))
     +chipsTog('pick:rel','Elemento',ELS.filter(e=>B0.some(x=>elsK(x).includes(e))).map(e=>[e,ELEM[e],'el el-'+e,conta(x=>elsK(x).includes(e))]).concat(B0.some(x=>elsK(x).includes('_'))?[['_','Varia','',conta(x=>elsK(x).includes('_'))]]:[]))
   :type==='itens'?chipsTog('pick:tipo','Tipo',ORD_TIPO.filter(t=>B0.some(x=>x.tipo===t)).map(t=>[t,TIPO_ITEM[t],'',conta(x=>x.tipo===t)]))
     +chipsTog('pick:cat','Categoria',[0,1,2,3,4].filter(k=>B0.some(x=>(+x.cat||0)===k)).map(k=>[k,CAT_NOME[k],'',conta(x=>(+x.cat||0)===k)])):'';
  let ultimo=null;
  const cab=x=>{if(!grupo)return '';const [k,l]=grupo(x);const key=k+'|'+l;if(key===ultimo)return '';ultimo=key;return `<div class="grp">${h(l)}</div>`};
  modal(titulo,`<div class="modal-h" style="padding-top:8px"><input class="inp" id="pick-q" placeholder="Buscar…" value="${h(q)}" style="flex:1 1 200px">${filtroL?`<label class="row" style="font-size:12px;gap:4px"><input type="checkbox" id="pick-all" ${all?'checked':''}> ${filtroL}</label>`:''}${src==='poderes'?`<label class="row" style="font-size:12px;gap:4px" title="Confere atributos, perícias, NEX, poderes e rituais da ficha"><input type="checkbox" data-act="soPosso" ${S.soPosso?'checked':''}> Só os que posso pegar</label>`:''}</div>
   ${type==='transcender'?`<p class="hint" style="padding:0 14px">O poder entra marcado como Transcender: −${r.det?((D.extras.classesExtra[f.classe]||{}).pdNex||0)+' PD':(r.c?r.c.sanNex:0)+' SAN'} máximos.</p>`:''}
   ${livrosHtml}${filtros}
   <div class="modal-b">${lim.length?lim.map(x=>cab(x)+`<button class="pick ${has(x)?'has':''}" data-act="pickAdd" data-id="${h(x.id)}" ${type==='rituais'?`data-dica="rituais:${h(x.id)}"`:''}><b>${h(x.nome)} ${elBadge(x.elemento)} ${fonteBadge(x)}${has(x)?' <span class="badge">já adicionado</span>':''}</b><span class="meta">${h(sub(x))}</span>${src==='poderes'&&pickState._pre&&pickState._pre.get(x.id)?(c=>(c.faltam.length?`<p class="warnline">Falta: ${h(c.faltam.join('; '))}</p>`:'')+(c.narrativo.length?`<p class="hint">Confira com o mestre: ${h(c.narrativo.join('; '))}</p>`:''))(pickState._pre.get(x.id)):''}${x.desc?`<p>${h(x.desc)}</p>`:''}${x.afinidade?`<p><i>Afinidade:</i> ${h(x.afinidade)}</p>`:''}</button>`).join('')+(list.length>300?`<p class="hint">Mostrando 300 de ${list.length}. Refine a busca.</p>`:''):'<div class="empty">Nada encontrado. Verifique as fontes ligadas na aba Mesa ou crie o que falta em Homebrew.</div>'}</div>`);
  const qi=document.getElementById('pick-q');qi.focus();qi.setSelectionRange(q.length,q.length);
}
function condModal(){
  const f=F();const r=calc(f);const g={};cat('condicoes').filter(c=>!c.auto).forEach(c=>(g[c.tipo||'']=g[c.tipo||'']||[]).push(c));
  modal('Condições',`<div class="modal-b"><p class="hint" style="margin:0">Clique para ligar ou desligar. Condições automáticas (machucado, morrendo, perturbado, enlouquecendo) seguem PV e Sanidade.</p>
   ${Object.entries(TIPO_COND).filter(([k])=>g[k]).map(([k,l])=>`<div class="grp">${h(l)}</div><div class="condgrid">${g[k].map(c=>{const on=(f.condicoes||[]).some(x=>x.id===c.id);const inc=!on&&r.conds.has(c.id);
     return `<button class="condbtn ${on?'on':''}" data-act="condTgl" data-id="${c.id}" aria-pressed="${on}" title="${h(c.desc)}"><b>${h(c.nome)}</b>${inc?' <small>(já incluída)</small>':''}<span>${h(c.desc)}</span></button>`}).join('')}</div>`).join('')}</div>`);
}
function castModal(id){
  const f=F();const r=calc(f);const x=byId('rituais',id);const custo=CUSTO_CIRC[+x.circulo]||0;
  const dis=x.discente?(String(x.discente).match(/\+\s*(\d+)\s*PE/)||[])[1]:null;const ver=x.verdadeiro?(String(x.verdadeiro).match(/\+\s*(\d+)\s*PE/)||[])[1]:null;
  const temEf=x.ef||x.efD||x.efV;const pode=n=>{const m=String(n==='d'?x.discente:x.verdadeiro).match(/Requer (\d)º/);return !m||+m[1]<=r.circ};
  modal('Conjurar '+x.nome,`<div class="modal-b">
   ${(f.grimorio||[]).includes(x.id)?`<p class="alert" style="margin:0"><b>Ritual do grimório:</b> empunhe o grimório e gaste uma <b>ação completa</b> folheando antes de conjurar.</p>`:''}
   <div class="meta"><span>${x.circulo}º círculo</span><span>DT ${r.dt+dtElemDe(r,x)}${dtElemDe(r,x)?' (bônus de elemento)':''}</span><span>Limite por turno ${r.peLimRit} ${r.det?'PD':'PE'}</span>${x.duracao?`<span>${h(x.duracao)}</span>`:''}</div>
   <div class="row" role="radiogroup" aria-label="Forma">${[['n','Normal',custo],dis&&['d','Discente',custo+ +dis],ver&&['v','Verdadeiro',custo+ +ver]].filter(Boolean).map(([k,l,c])=>[k,l,ritCustoAj(r,x,c)]).map(([k,l,c],i)=>`<label class="btn sm"><input type="radio" name="forma" value="${k}" data-c="${c}" ${i?'':'checked'} ${k!=='n'&&!pode(k)?'disabled':''}> ${l} · ${c+r.custoExtra} ${r.det?'PD':'PE'}</label>`).join('')}</div>
   ${r.custoExtra?`<p class="hint">Inclui +${r.custoExtra} por condição (alquebrado).</p>`:''}
   ${ritEfDe(r.ie.ritCusto,x).length?`<p class="hint">Custo ajustado por item: ${ritEfDe(r.ie.ritCusto,x).map(e=>`${e.v>0?'+':'−'}${Math.abs(e.v)} (${h(e.fonte)})`).join(', ')}; mínimo 1.</p>`:''}${ritEfDe(r.ie.ritDano,x).length&&x.dano?`<p class="hint">Dano com bônus de item: ${h(ritDanoAj(r,x,x.dano))} (${ritEfDe(r.ie.ritDano,x).map(e=>h(e.fonte)).join(', ')}).</p>`:''}
   ${x.reacao?reacaoBloco(x,r):''}
   ${(r.castExtra||[]).map(c=>`<label class="row" style="gap:6px"><input type="checkbox" id="cast-x-${c.id}"> ${h(c.nome)} (+${c.pe} ${r.det?'PD':'PE'})</label>`).join('')}
   ${r.flagelo?`<label class="row" style="gap:6px"><input type="checkbox" id="cast-flagelo"> Pagar com PV (Poder do Flagelo: ${r.flagelo} PV por ${r.det?'PD':'PE'}; só voltam com descanso)</label>`:''}
   ${(r.ritDanoAttrs||[]).length&&(x.dano||(x.ef&&x.ef.cura))?`<p class="hint">Dano e cura recebem +${r.ritDanoAttrs.reduce((a,k)=>a+(r.A[k]||0),0)} (${r.ritDanoAttrs.join(' + ')}).</p>`:''}
   <fieldset class="alvos"><legend class="eyebrow">Alvo</legend>
    ${temEf||/pessoal|voc[eê]/i.test(x.alvo||'')?`<label><input type="radio" name="alvo" value="eu" ${temEf?'checked':''}> Em mim${temEf?' (o efeito vai para a aba Bônus)':''}</label>`:''}
    ${(f.aliados||[]).map((a,i)=>`<label><input type="radio" name="alvo" value="npc:${i}"> ${h(a.nome)}${+a.pvMax?` <span class="hint">(${a.pv??a.pvMax}/${a.pvMax} PV)</span>`:''}</label>`).join('')}
    <label><input type="radio" name="alvo" value="outro" ${temEf?'':'checked'}> Inimigo ou outro personagem <input class="inp sm" id="cast-alvo-nome" placeholder="nome (opcional)" style="width:min(200px,100%)"></label>
   </fieldset>
   ${alvosIniBloco(f,x)}
   ${x.dano||(x.ef&&x.ef.cura)?`<label class="row" style="gap:6px"><input type="checkbox" id="cast-rolar"> Rolar o ${x.dano?'dano':'efeito'} para mim (${h(x.dano?ritDanoAj(r,x,x.dano):x.ef.cura)}${x.danoD?' / discente '+h(x.danoD):''}${x.danoV?' / verdadeiro '+h(x.danoV):''}) — deixe desmarcado para rolar na mesa</label>`:''}
   <p class="hint" style="margin:0">Fora de você, o app mostra um cartão “Para o mestre” com a DT ${r.dt}${x.resistencia?', o teste de '+h(x.resistencia):''} e o efeito.</p>
   ${f.mesa&&S.conta&&S.conta.usuario?`<label class="row" style="gap:6px"><input type="checkbox" id="cast-avisar" checked> Avisar o mestre da campanha</label>`:''}
   ${x.elemento!=='medo'?`<label class="row" style="gap:6px"><input type="checkbox" id="cast-cp" ${cfgR().auto.custoParanormal?'checked':''}> Fazer o teste do Custo do Paranormal (Ocultismo DT 20 + custo)</label>`:`<p class="hint">Ritual de Medo: perde Sanidade igual ao custo e 1 (discente 2, verdadeiro 3) permanente.</p>`}
   ${regraOn('reter_ritual')&&/cena/i.test(x.duracao||'')?`<label class="row" style="gap:6px"><input type="checkbox" id="cast-ret"> Reter ritual: os ${r.det?'PD':'PE'} gastos ficam presos (saem do atual e do máximo) até você soltar; perde 1 SAN</label>`:''}
   <div class="row"><button class="btn acc" data-act="castGo" data-id="${x.id}">Conjurar</button></div></div>`);
}
/* Alvos da iniciativa da campanha: o ritual é aplicado direto (teste de resistência da criatura, dano, cura, efeito). */
function alvosIniBloco(f,x){
  const es=alvosRitual(f);if(!es.length)return '';
  const cura=!!((x.ef&&x.ef.cura)||(x.efD&&x.efD.cura));
  return `<fieldset class="alvos"><legend class="eyebrow">Alvos no combate</legend>
    ${es.map(e=>`<label><input type="checkbox" name="cast-ini" value="${h(e.chave)}"> ${h(e.nome)} <span class="hint">${e.tipo==='agente'?'aliado':e.tipo==='npc'?'NPC':'criatura'}</span></label>`).join('')}
    <p class="hint" style="margin:0">Marque quem o ritual atinge. ${x.dano?`O dano é rolado e aplicado direto${x.resistencia?'; o app rola o teste de '+h(x.resistencia.split(' ')[0])+' da criatura contra a sua DT':''}, com as resistências dela.`:cura?'A cura é rolada para cada alvo; aliados recebem o aviso na ficha.':x.resistencia?'O app rola o teste de resistência da criatura contra a sua DT e marca o efeito nela se não for anulado.':'O efeito fica marcado no alvo.'}${x.dano?' Aliados não sofrem o dano pelo app.':''}</p></fieldset>`}
/* Bloco "reação" do modal de conjurar: RD contra o dano sofrido, Defesa contra o ataque e teste com bônus. */
function reacaoBloco(x,r){const rc=x.reacao;const fm=rc.formas||['n','d','v'];
  const rd=rc.rd?Object.entries(rc.rd).map(([k,v])=>`${{n:'normal',d:'discente',v:'verdadeiro'}[k]} ${v}`).join(', '):'';
  return `<fieldset class="alvos"><legend class="eyebrow">Reação</legend>
   ${rc.sempre?`<p class="hint" style="margin:0">Este ritual é uma reação.</p>`:`<label class="row" style="gap:6px"><input type="checkbox" id="cast-reacao"> Conjurar como reação (${fm.map(k=>({n:'normal',d:'discente',v:'verdadeiro'})[k]).join(' ou ')})</label>`}
   <p class="hint" style="margin:0">${h(rc.texto)}</p>
   ${rc.rd?`<label class="row" style="gap:6px">Dano sofrido <input class="inp sm num" type="number" min="0" id="cast-reacao-dano" style="width:90px" placeholder="0"> <span class="hint">RD ${h(rd)}; o restante sai dos seus PV</span></label>`:''}
   ${rc.defesa?`<p class="hint" style="margin:0">Defesa contra este ataque: ${r.defesa} + ${rc.defesa} = <b>${r.defesa+rc.defesa}</b></p>`:''}
   ${(rc.rolar||[]).length?`<div class="row" role="radiogroup" aria-label="Teste da reação"><span class="hint">${rc.attrRolar?'Repetir com '+rc.attrRolar+':':'Rolar com +'+rc.bonusRolar+':'}</span><label class="btn sm"><input type="radio" name="cast-reacao-rolar" value="" checked> Não rolar</label>${rc.rolar.map(id=>`<label class="btn sm"><input type="radio" name="cast-reacao-rolar" value="${id}"> ${h(perNome(id))}</label>`).join('')}</div>`:''}
   ${!rc.sempre?`<p class="hint" style="margin:0">Como reação, o efeito é imediato e não vai para a aba Bônus.</p>`:''}
  </fieldset>`}
/* Usos novos de perícia que vêm de regras opcionais ligadas (ex.: "Blindar a Mente (novo uso de Ocultismo)"). */
function usosOpcionais(id){const p=pericias().find(x=>x.id===id);if(!p)return [];
  return (D.regras||[]).filter(r=>regraOn(r.id)).map(r=>{const m=String(r.nome).match(/^(.*?)\s*\(novo uso de ([^)]+)\)/i);if(!m||slug(m[2])!==slug(p.nome))return null;const q=String(r.desc).match(/^(Treinado|Veterano|Expert)\b/);return [m[1],q?q[1]:'',r.desc,'Regra opcional · '+FONTE(r.fonte).sigla]}).filter(Boolean)}
/* Explicação de uma perícia: usos, requisitos de grau e DTs. */
function perInfoModal(id){const f=F();const r=calc(f);const p=pericias().find(x=>x.id===id);if(!p)return;const x=r.per[id]||{};
  const GR={'':0,Treinado:5,Veterano:10,Expert:15};
  const usos=(p.usos||[]).concat(usosOpcionais(id)).map(([n,req,t,opc])=>{const ok=!req||(x.grau||0)>=GR[req];return `<div class="card"><h4>${h(n)}${req?` <span class="badge ${ok?'acc':'warnb'}">${h(req)}</span>`:''}${opc?` <span class="badge hb" title="Vem de uma regra opcional ligada na Mesa">${h(opc)}</span>`:''}</h4><p>${h(t)}</p>${req&&!ok?`<p class="warnline">Precisa ser ${h(req.toLowerCase())} para este uso.</p>`:''}</div>`}).join('');
  modal(p.nome,`<div class="modal-b">
   <div class="meta"><span>${x.attr||p.attr}</span>${p.somenteTreinada?'<span>Somente treinada</span>':''}${p.carga?'<span>Penalidade de carga</span>':''}<span>Seu teste: ${x.dados<1?(2-x.dados)+'d20 (pior)':x.dados+'d20'} ${sgn(x.bonus||0)}</span></div>
   ${p.desc?`<p>${h(p.desc)}</p>`:''}
   ${p.somenteTreinada&&!x.grau?'<p class="warnline">Você não é treinado: não pode usar esta perícia.</p>':''}
   ${usos?`<div class="cards">${usos}</div>`:'<p class="hint">Sem usos cadastrados (perícia homebrew).</p>'}
   <details><summary class="hint">Regras gerais de perícias</summary>${(D.periciasGeral||[]).map(t=>`<p class="hint">${h(t)}</p>`).join('')}</details>
   <div class="row"><button class="btn acc" data-act="rollPer" data-id="${p.id}">Rolar ${h(p.nome)}</button></div></div>`)}
async function showExport(titulo,nome,obj){
  const txt=JSON.stringify(obj,null,2);let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(e){dl=null}
  modal(titulo,`<div class="modal-b"><p class="hint" style="margin:0">Guarde ou compartilhe este texto. Ele pode ser colado em “Importar” em qualquer navegador.</p><textarea class="inp" id="exp-txt" rows="16" style="font-family:var(--f-mono);font-size:12px" readonly>${h(txt)}</textarea></div>`,
   `${dl?`<button class="btn acc sm" id="dl-btn">Baixar .json</button>`:''}<button class="btn sm" id="cp-btn">Copiar</button>`);
  document.getElementById('cp-btn').onclick=()=>{const ta=document.getElementById('exp-txt');navigator.clipboard.writeText(txt).then(()=>toast('Copiado.'),()=>{ta.select();toast('Selecionado. Use Ctrl+C para copiar.')})};
  const db=document.getElementById('dl-btn');if(db)db.onclick=()=>dl.save({filename:nome,data:txt}).then(()=>toast('Arquivo salvo.'),e=>{if(e&&e.code!=='declined')toast('Não foi possível baixar. Use Copiar.')});
}
function showImport(){
  modal('Importar',`<div class="modal-b"><p class="hint" style="margin:0">Aceita uma ficha (.json ou o arquivo .html da ficha), um pacote de homebrew ou um backup completo exportados por este app.</p>
   <input type="file" id="imp-file" accept=".json,.html,application/json,text/html"><textarea class="inp" id="imp-txt" rows="10" placeholder="…ou cole o JSON aqui" style="font-family:var(--f-mono);font-size:12px"></textarea>
   <div class="row"><button class="btn pri" id="imp-go">Importar</button><span class="hint" id="imp-msg"></span></div></div>`);
  document.getElementById('imp-file').onchange=e=>{const file=e.target.files[0];if(!file)return;const rd=new FileReader();rd.onload=()=>{document.getElementById('imp-txt').value=jsonDeArquivo(rd.result)};rd.readAsText(file)};
  document.getElementById('imp-go').onclick=()=>{try{const msg=importar(JSON.parse(jsonDeArquivo(document.getElementById('imp-txt').value)));closeModal();render();toast(msg)}catch(e){document.getElementById('imp-msg').textContent='Não reconheci esse conteúdo. Confira se o JSON está completo.'}};
}
function contaModal(){
  const c=S.conta;
  if(c.usuario){modal('Conta',`<div class="modal-b"><p style="margin:0">Conectado como <b>${h(c.usuario)}</b>. Fichas, homebrew, configurações da mesa e imagens ficam salvos no servidor.</p>
    <div class="row"><button class="btn danger" data-act="sair">Sair desta conta</button></div><p class="hint" style="margin:0">Ao sair, a cópia guardada neste navegador é apagada (bom para computadores compartilhados).</p></div>`);return}
  modal('Entrar',`<form class="modal-b" id="login-form" autocomplete="on">
    <p class="hint" style="margin:0">Entre para salvar suas fichas no servidor e abri-las em qualquer aparelho.${c.cadastro?' Ainda não tem conta? Escolha um nome e uma senha e clique em “Criar conta”: as fichas deste navegador vão junto para a conta nova.':''}</p>
    ${fld('Usuário','<input class="inp" id="lg-u" name="username" autocomplete="username" required minlength="3" maxlength="32">')}
    ${fld('Senha','<input class="inp" id="lg-s" name="password" type="password" autocomplete="current-password" required minlength="6">')}
    <div class="row"><button class="btn pri" type="submit" data-modo="entrar">Entrar</button>${c.cadastro?'<button class="btn" type="submit" data-modo="cadastrar">Criar conta</button>':''}<span class="hint" id="lg-msg" role="alert"></span></div></form>`);
  const form=document.getElementById('login-form');document.getElementById('lg-u').focus();
  form.addEventListener('submit',async e=>{e.preventDefault();const modo=(e.submitter&&e.submitter.dataset.modo)||'entrar';const msg=document.getElementById('lg-msg');msg.textContent='…';
    try{const r=await Api.req('POST','/api/'+modo,{usuario:document.getElementById('lg-u').value,senha:document.getElementById('lg-s').value});
      S.conta.usuario=r.usuario;S.assets=Api.assets;closeModal();await Store.carregar(Api.colecao());carregarMesas();toast(modo==='cadastrar'?'Conta criada. Suas fichas agora ficam no servidor.':'Bem-vindo de volta, '+r.usuario+'.')}
    catch(err){msg.textContent=err.message}});
}
function closeModal(){document.getElementById('modal').innerHTML=''}
function importar(o){
  const mergeHB=hb=>{let n=0;HB_TYPES.forEach(([k])=>(hb[k]||[]).forEach(x=>{if(!x||!x.id)return;const arr=S.hb[k]=S.hb[k]||[];const i=arr.findIndex(y=>y.id===x.id);if(i>=0)arr[i]=x;else arr.push(x);n++}));saveHB();return n};
  const addF=f=>{if(!f||!f.atributos)throw 0;const nf=migrar(f);delete nf._exemplo;S.fichas[nf.id]=nf;S.active=nf.id;Store.touch('f-'+nf.id)};
  if(o.tipo==='ficha'){addF(o.ficha);const n=o.homebrew?mergeHB(o.homebrew):0;S.view='ficha';return `Ficha importada${n?` com ${n} itens de homebrew`:''}.`}
  if(o.tipo==='homebrew'){const n=mergeHB(o.homebrew);return `${n} itens de homebrew importados. Confira os pacotes na aba Mesa.`}
  if(o.tipo==='backup'){Object.values(o.fichas||{}).forEach(addF);const n=mergeHB(o.homebrew||{});if(o.cfg){S.cfg={...cfgPadrao(),...o.cfg};saveCfg()}if(o.escFichas&&typeof o.escFichas==='object'){for(const k in o.escFichas)if(!S.escFichas[k])S.escFichas[k]=o.escFichas[k];Store.touch('escudo')}if(Array.isArray(o.mapas)&&o.mapas.length){const ids=new Set(S.mapas.map(x=>x.id));o.mapas.forEach(x=>{if(x&&x.id&&x.cel&&!ids.has(x.id))S.mapas.push(x)});Store.touch('mapas')}S.view='ficha';return `Backup restaurado: ${Object.keys(o.fichas||{}).length} fichas e ${n} itens de homebrew.`}
  if(o.atributos){addF(o);return 'Ficha importada.'}
  throw 0;
}
function hbUsadoPor(f){const out=emptyHB();const push=(k,id)=>{const x=(S.hb[k]||[]).find(y=>y.id===id);if(x&&!out[k].includes(x))out[k].push(x)};
  push('origens',f.origem);push('classes',f.classe);push('trilhas',f.trilha);f.poderes.forEach(p=>push('poderes',p.ref));f.rituais.forEach(id=>push('rituais',id));
  f.inventario.forEach(i=>{push('itens',i.ref);(i.modsAplicadas||[]).forEach(m=>push('modificacoes',m))});(f.aliados||[]).forEach(a=>push('aliados',a.ref));(f.condicoes||[]).forEach(c=>push('condicoes',c.id));
  (S.hb.pericias||[]).forEach(p=>out.pericias.push(p));return out}
/* Pré-requisitos de poderes: lê o texto (“Agi 2, treinado em Luta ou Pontaria”, “Sangue 1”, “NEX 45%”, nome de poder…)
   e confere com a ficha. Retorna {ok, faltam:[...], narrativo:[...]} — o que não dá para conferir (história, mestre) não bloqueia. */
const PRE_ATTR={for:'FOR',forca:'FOR',agi:'AGI',agilidade:'AGI',int:'INT',intelecto:'INT',pre:'PRE',presenca:'PRE',vig:'VIG',vigor:'VIG'};
function nomesDaFicha(f,r){
  const s=new Set();const add=n=>n&&s.add(slug(n));
  f.poderes.forEach(p=>{const d=byId('poderes',p.ref);if(d)add(d.nome)});
  const c=byId('classes',f.classe);(c&&c.habilidades||[]).forEach(x=>{if(+x.nex<=f.nex)add(x.nome)});
  const t=byId('trilhas',f.trilha);(t&&t.habilidades||[]).forEach(x=>{if(+x.nex<=f.nex)add(x.nome)});
  const o=byId('origens',f.origem);if(o)add(o.poderNome);
  f.poderes.forEach(p=>{if(p.ref==='esp_flashback'&&p.escolha){const ob=byId('origens',p.escolha);if(ob)add(ob.poderNome)}});
  return s;
}
function preReqCheck(x,f,r){
  const txt=String(x.prereq||'').trim();const res={ok:true,faltam:[],narrativo:[]};if(!txt)return res;
  const nomes=nomesDaFicha(f,r);const ritos=(f.rituais||[]).map(id=>byId('rituais',id)).filter(Boolean).concat((r.ritConcedidos||[]).map(id=>byId('rituais',id)).filter(Boolean));
  const els=['sangue','morte','conhecimento','energia','medo'];
  const qtdEl=e=>f.poderes.filter(p=>{const d=byId('poderes',p.ref);return d&&d.tipo==='paranormal'&&(e==='*'?!!d.elemento:d.elemento===e)}).length
    +(regraOn('prereq_rituais')?(f.rituais||[]).map(id=>byId('rituais',id)).filter(x=>x&&(e==='*'?elsDe(x).length:elsDe(x).includes(e))).length:0);
  const perOk=(nome,grau)=>{const p=pericias().find(q=>slug(q.nome)===slug(nome.replace(/\(.*?\)/g,'').trim()));if(!p)return null;return ((r.per[p.id]||{}).grau||0)>=grau};
  const temNome=n=>{const k=slug(n);return nomes.has(k)||[...nomes].some(y=>y.startsWith(k+'_')||k.startsWith(y+'_'))};
  const avalia=cl=>{ // true / false / null (não verificável)
    const c=cl.trim().replace(/\.$/,'');const sc=slug(c);if(!c)return true;
    let m=sc.match(/^(?:(\d)_de_)?(for|forca|agi|agilidade|int|intelecto|pre|presenca|vig|vigor)(?:_(\d))?$/);if(m&&(m[1]||m[3]))return (r.A[PRE_ATTR[m[2]]]||0)>=+(m[1]||m[3]);
    m=sc.match(/^nex_(\d+)$/);if(m)return f.nex>=+m[1];
    m=sc.match(/^(sangue|morte|conhecimento|energia|medo|varia)(?:_(\d))?$/);if(m)return qtdEl(m[1]==='varia'?'*':m[1])>=+(m[2]||1);
    m=c.match(/^(treinad[oa]|veteran[oa]|expert)\s+(?:em|na|no)\s+(.+)$/i);
    if(m){const g=/^trein/i.test(m[1])?5:/^vet/i.test(m[1])?10:15;m[2]=m[2].replace(/\(.*?\)/g,'');
      // “Luta ou Pontaria e Sobrevivência”: E de grupos com OU dentro
      const grupos=m[2].split(/\s+e\s+/);let incerto=false;
      const ok=grupos.every(gr=>gr.split(/\s+ou\s+/).some(n=>{const v=perOk(n,g);if(v==null){incerto=true;return true}return v}));
      return incerto&&ok?null:ok}
    m=c.match(/^conjurar rituai?s?(?:\s+de\s+(\d)º\s+círculo)?(?:\s+d[eo]\s+(sangue|morte|conhecimento|energia|medo|elemento))?/i);
    if(m){if(!ritos.length&&!r.circ)return false;if(m[1]&&(r.circ||0)<+m[1])return false;
      if(!ritos.length&&!(+(byId('classes',f.classe)||{}).ritInicial))return false;
      if(m[2]&&els.includes(slug(m[2])))return ritos.some(x=>x.elemento===slug(m[2]));return true}
    // nome de poder/habilidade (aceita “Especialista em Elemento no elemento”)
    const n=c.replace(/\s+(nesse|no|com o)\s+(elemento|ritual).*$/i,'');
    if(temNome(n))return true;
    if((D.poderes.some(p=>slug(p.nome)===slug(n))||D.trilhas.some(t=>(t.habilidades||[]).some(h=>slug(h.nome)===slug(n)))||D.classes.some(cl=>(cl.habilidades||[]).some(h=>slug(h.nome)===slug(n)))))return false;
    return null};
  // separa por vírgula; “X e NEX 50%” e “Int 2 e Pre 2” também separam
  txt.split(/,|;/).flatMap(p=>/^\s*(treinad|veteran|expert)/i.test(p)?[p]:p.split(/\s+e\s+/)).forEach(cl=>{
    const alts=cl.split(/\s+ou\s+/i);
    const vs=/^\s*(treinad|veteran|expert)/i.test(cl)?[avalia(cl)]:alts.map(avalia);
    if(vs.some(v=>v===true))return;if(vs.every(v=>v===false)){res.ok=false;res.faltam.push(cl.trim())}else res.narrativo.push(cl.trim())});
  return res;
}
/* Ficha em arquivo único (.html): todas as abas renderizadas como leitura, com o estilo do app e os dados embutidos
   (o arquivo também pode ser importado de volta). Abre em qualquer navegador, sem internet. */
function fichaArquivoHtml(){
  const f=F();if(!f)return null;const r=calc(f);
  const antes={tab:S.tab,off:S.off};S.off={}; /* o arquivo mostra tudo, sem os filtros da tela */
  const secs=[];let head='',vitals='';
  try{TABS.forEach(([k,l])=>{if(k==='interludio'&&!(f.bonus||[]).length&&!(f.interludio||[]).length)return;
      S.tab=k;renderNow();const sh=document.querySelector('.sheet');if(!sh)return;
      if(!head){const hd=sh.querySelector('.sheet-head');head=hd?hd.outerHTML:'';const vt=sh.querySelector('.vitals');vitals=vt?vt.outerHTML:''}
      const pane=sh.querySelector('.pane');if(pane&&!pane.querySelector('.empty:only-child'))secs.push([l,pane.innerHTML])})}
  finally{S.tab=antes.tab;S.off=antes.off;renderNow()}
  // transforma em leitura: campos viram texto, botões de ação somem
  const box=document.createElement('div');
  box.innerHTML=`<header class="arq-head">${head}${vitals}</header>`+secs.map(([l,x])=>`<details class="arq-sec" open><summary>${h(l)}</summary><div class="pane">${x}</div></details>`).join('');
  box.querySelectorAll('select').forEach(s=>{const o=s.options[s.selectedIndex];const sp=document.createElement('span');sp.className='arq-val';sp.textContent=o?o.textContent:'';s.replaceWith(sp)});
  box.querySelectorAll('input').forEach(i=>{const sp=document.createElement('span');sp.className='arq-val';
    if(i.type==='checkbox'||i.type==='radio'){sp.textContent=i.checked?'☑':'☐'}else if(i.type==='file'||i.type==='color'||i.type==='hidden'){sp.textContent=''}else sp.textContent=i.value||i.placeholder&&''||'';
    if(i.id==='f-nome'){sp.className='arq-nome'}i.replaceWith(sp)});
  box.querySelectorAll('textarea').forEach(t=>{const d=document.createElement('div');d.className='arq-texto';d.textContent=t.value;t.replaceWith(d)});
  box.querySelectorAll('button').forEach(b=>{if(b.classList.contains('linkbtn')||b.classList.contains('condbtn')||b.closest('.chips')&&b.getAttribute('aria-pressed')==='true'){const sp=document.createElement('span');sp.className=b.className.replace(/\b(btn|linkbtn)\b/g,'');sp.innerHTML=b.innerHTML;b.replaceWith(sp)}else b.remove()});
  box.querySelectorAll('[data-act],[data-f],[data-d]').forEach(e=>{e.removeAttribute('data-act');e.removeAttribute('data-f');e.removeAttribute('data-d')});
  box.querySelectorAll('.filtros,.chips:empty,.row:empty,.sec-h .row:empty').forEach(e=>{if(!e.textContent.trim()||e.classList.contains('filtros'))e.remove()});
  const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n')+`
  body{padding:0 0 40px}.arq{max-width:1100px;margin:0 auto;padding:16px}
  .arq-top{display:flex;justify-content:space-between;gap:12px;align-items:baseline;border-bottom:1px solid var(--line);padding:6px 0 10px;margin-bottom:12px;font-size:12px;color:var(--muted)}
  .arq-nome{font-family:var(--f-display);font-size:28px;line-height:1.1}
  .arq-sec{background:var(--paper);border:1px solid var(--line);border-radius:var(--r);margin:12px 0;overflow:hidden}
  .arq-sec>summary{cursor:pointer;padding:10px 14px;font-family:var(--f-display);font-size:18px;border-bottom:1px solid var(--line);list-style-position:inside}
  .arq-sec .pane{padding:12px 14px}.arq-val{font-weight:600}.arq-texto{white-space:pre-wrap;border:1px solid var(--line);border-radius:6px;padding:8px;background:var(--sunk)}
  .arq-head .sheet-head{border:0}.arq-head .sheet-head .eyebrow{display:block;margin-bottom:2px}.arq-head .sheet-head>div:first-child{display:block}
  .arq .inp{border:0!important;background:none!important;padding:0!important;box-shadow:none!important;font-weight:600;min-height:0;height:auto;pointer-events:none}@media print{.arq-sec{break-inside:avoid-page}.arq-sec>summary{list-style:none}}`;
  const fontes=[...document.querySelectorAll('link[rel="stylesheet"]')].map(l=>`<link rel="stylesheet" href="${h(l.href)}">`).join('');
  const dados=JSON.stringify({tipo:'ficha',versao:2,ficha:(({_exemplo,_alheia,_dono,...x})=>x)(f),homebrew:hbUsadoPor(f)}).replace(/</g,'\\u003c');
  const quando=new Date().toLocaleString('pt-BR');
  return {nome:slug(f.nome||'agente')+'.html',html:`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(f.nome||'Agente')} · Cristopher</title>${fontes}<style>${css}</style></head>
<body data-elem="${h(document.body.dataset.elem||'')}" style="${h(document.body.getAttribute('style')||'')}"><main class="arq"><div class="arq-top"><span>Ficha exportada do Cristopher em ${h(quando)} · somente leitura</span><span>Para editar: abra o Cristopher → Importar → escolha este arquivo</span></div>${box.innerHTML}</main>
<script type="application/json" id="cristopher-ficha">${dados}</script></body></html>`};
}
async function baixarFichaHtml(){
  const a=fichaArquivoHtml();if(!a)return;let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(e){dl=null}
  if(dl){try{await dl.save({filename:a.nome,data:a.html});toast('Arquivo salvo: '+a.nome);return}catch(e){if(e&&e.code==='declined')return}}
  try{const u=URL.createObjectURL(new Blob([a.html],{type:'text/html'}));const l=document.createElement('a');l.href=u;l.download=a.nome;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Arquivo baixado: '+a.nome)}
  catch(e){toast('Não foi possível baixar o arquivo neste navegador.')}
}
/* Lê o JSON embutido num arquivo .html exportado. */
function jsonDeArquivo(txt){const m=String(txt).match(/<script type="application\/json" id="cristopher-ficha">([\s\S]*?)<\/script>/);return m?m[1]:txt}
