/* Cristopher Overlay: janela sem moldura, transparente e sempre por cima, que mostra o link de OBS
   da Janela do grupo (perfis dos agentes). O mestre arrasta para qualquer monitor e trava para os cliques passarem. */
const {app,BrowserWindow,Tray,Menu,nativeImage,globalShortcut,ipcMain,screen,shell}=require('electron');
const path=require('path'),fs=require('fs');
const ICONE=nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABEklEQVR4nO2XvRHCMAyFFY6SKThq2sxAxxTMwAjMwBR0zECbmmMKeqjM2Yr+sUkKXgey8z5biiMDTKzOO+F23rykeH+4u55pHqwZR0HUQdh4d3yK46+nlQtEDObmmrEEIkGwgWTuNeZAOIhFS/P8GVwNjQBqmlsgCoAW5hoEmYJf6lMY3tU/hkvxe73dm+bholyaZgnG+H8rSFIHYF99bo6NpBhWvguhGqAMvCtPMgNYtjjFuDR9BdBKfwAzgCW/kVcxtAMUhKfwcrlPQs3IcwYABE5CLhXRc6BoElp+DQHo5mReb0Eiw41lDXGt2WgHWkBIfSGZgpoQWlM637acgrCAVL2YSCCaql3NvCDey+nkegPI5qA0xzL2XwAAAABJRU5ErkJggg==');
let cfg={link:'',bounds:null,travado:false,porCima:true,borda:true,escondido:false,normal:false};
const CORES=[['','Do estado (padrão)'],['#d9a521','Dourado'],['#f2efe6','Branco'],['#e5485f','Vermelho'],['#4aa3ff','Azul'],['#3fd27a','Verde'],['#b47cf2','Roxo'],['#1a1a1a','Preto']];
const arqCfg=()=>path.join(app.getPath('userData'),'config.json');
function lerCfg(){try{cfg={...cfg,...JSON.parse(fs.readFileSync(arqCfg(),'utf8'))}}catch(e){}}
function salvarCfg(){try{fs.mkdirSync(path.dirname(arqCfg()),{recursive:true});fs.writeFileSync(arqCfg(),JSON.stringify(cfg,null,2))}catch(e){}}
/* Só aceita o link de OBS do Cristopher: http(s), com janela=grupo e o token t. */
function linkValido(s){try{const u=new URL(String(s||'').trim());return /^https?:$/.test(u.protocol)&&u.searchParams.get('janela')==='grupo'&&!!u.searchParams.get('t')&&!!u.searchParams.get('mesa')}catch(e){return false}}
function linkOverlay(s){const u=new URL(s.trim());u.searchParams.set('fundo',cfg.normal?'normal':'transparente');return u.toString()}

let win=null,setup=null,tray=null;
const CSS_ARRASTA='html,body{-webkit-app-region:drag!important;cursor:move}';
const CSS_BORDA='html{outline:2px dashed rgba(255,200,60,.85);outline-offset:-2px;background:rgba(0,0,0,.18)!important}';
let cssChave=null;
/* Barra de controles dentro do overlay (aparece destravado ou no modo janela normal; some ao travar). */
const CSS_BARRA=`#ov-barra{position:fixed;top:6px;right:6px;z-index:2147483647;display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:4px 6px;border-radius:8px;
  background:rgba(14,14,18,.92);border:1px solid rgba(255,255,255,.18);box-shadow:0 4px 16px rgba(0,0,0,.5);font:12px system-ui,'Segoe UI',sans-serif;color:#eee;-webkit-app-region:no-drag;opacity:.25;transition:opacity .2s}
  html:hover #ov-barra,#ov-barra:focus-within{opacity:1}#ov-barra *{-webkit-app-region:no-drag}
  #ov-barra button,#ov-barra select{font:inherit;color:#eee;background:#24242b;border:1px solid #3a3a44;border-radius:5px;padding:3px 7px;cursor:pointer}
  #ov-barra button:hover{background:#33333d}#ov-barra .pri{background:#c99a24;color:#111;border-color:#c99a24;font-weight:600}`;
function barraJS(){const cores=JSON.stringify(CORES);const u=new URL(cfg.link);const cor=u.searchParams.get('cor')||'';const tam=u.searchParams.get('tam')||'m';
  return `(()=>{if(!window.cristopherOverlay)return;let b=document.getElementById('ov-barra');if(b)b.remove();b=document.createElement('div');b.id='ov-barra';
  const A=(a,v)=>window.cristopherOverlay.acao(a,v);const btn=(t,a,c)=>{const e=document.createElement('button');e.textContent=t;if(c)e.className=c;e.onclick=()=>A(a);return e};
  const sel=(op,val,a,tit)=>{const e=document.createElement('select');e.title=tit;op.forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;if(v===val)o.selected=true;e.appendChild(o)});e.onchange=()=>A(a,e.value);return e};
  ${cfg.normal?'':"b.appendChild(btn('Travar','travar','pri'));"}
  b.appendChild(sel(${cores},${JSON.stringify(cor)},'cor','Cor dos perfis'));
  b.appendChild(sel([['p','Pequeno'],['m','Médio'],['g','Grande']],${JSON.stringify(tam)},'tam','Tamanho'));
  b.appendChild(btn('${cfg.normal?'Modo overlay':'Janela normal'}','normal'));
  b.appendChild(btn('Esconder','esconder'));b.appendChild(btn('Trocar link','link'));b.appendChild(btn('✕','sair'));
  b.lastChild.title='Fechar o overlay';document.documentElement.appendChild(b)})()`}
const barraSai="(()=>{const b=document.getElementById('ov-barra');if(b)b.remove()})()";
async function aplicarModo(){if(!win)return;
  if(cssChave){try{await win.webContents.removeInsertedCSS(cssChave)}catch(e){}cssChave=null}
  await win.webContents.insertCSS(CSS_BARRA);
  if(cfg.normal){win.setIgnoreMouseEvents(false);await win.webContents.executeJavaScript(barraJS()).catch(()=>{})}
  else if(cfg.travado){win.setIgnoreMouseEvents(true,{forward:true});await win.webContents.executeJavaScript(barraSai).catch(()=>{})}
  else{win.setIgnoreMouseEvents(false);cssChave=await win.webContents.insertCSS(CSS_ARRASTA+(cfg.borda?CSS_BORDA:''));await win.webContents.executeJavaScript(barraJS()).catch(()=>{})}
  atualizarMenu()}

function abrirOverlay(){
  const area=screen.getPrimaryDisplay().workArea;
  const b=cfg.bounds&&screen.getAllDisplays().some(d=>{const a=d.workArea;return cfg.bounds.x<a.x+a.width&&cfg.bounds.x+cfg.bounds.width>a.x&&cfg.bounds.y<a.y+a.height&&cfg.bounds.y+cfg.bounds.height>a.y})?cfg.bounds:{x:area.x+40,y:area.y+40,width:980,height:300};
  const n=cfg.normal;
  win=new BrowserWindow({...b,frame:n,transparent:!n,backgroundColor:n?'#101014':'#00000000',hasShadow:n,alwaysOnTop:cfg.porCima,resizable:true,skipTaskbar:false,autoHideMenuBar:true,
    title:'Cristopher Overlay',icon:ICONE,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'overlay-preload.js')}});
  if(cfg.porCima)win.setAlwaysOnTop(true,'screen-saver');
  win.setVisibleOnAllWorkspaces&&win.setVisibleOnAllWorkspaces(true);
  const origem=new URL(cfg.link).origin;
  /* Fica só no site do Cristopher: links externos abrem no navegador. */
  win.webContents.on('will-navigate',(e,u)=>{if(new URL(u).origin!==origem){e.preventDefault();shell.openExternal(u)}});
  win.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:'deny'}});
  win.webContents.on('did-finish-load',aplicarModo);
  const guardar=()=>{if(win&&!win.isDestroyed()){cfg.bounds=win.getBounds();salvarCfg()}};
  const este=win;win.on('moved',guardar);win.on('resized',guardar);win.on('closed',()=>{if(win===este)win=null});
  win.loadURL(linkOverlay(cfg.link));
  if(cfg.escondido)win.once('ready-to-show',()=>win.hide());
}

function abrirSetup(){if(setup){setup.focus();return}
  setup=new BrowserWindow({width:560,height:400,resizable:false,title:'Cristopher Overlay: link',icon:ICONE,autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'preload.js')}});
  setup.loadFile(path.join(__dirname,'setup.html'),{query:{link:cfg.link||''}});setup.on('closed',()=>{setup=null;if(!win&&!cfg.link)app.quit()})}
ipcMain.handle('salvar-link',(e,s)=>{if(!linkValido(s))return {ok:false,erro:'Esse não parece o link de OBS do Cristopher. Copie em Janela do grupo → Link para OBS.'};
  cfg.link=String(s).trim();salvarCfg();const velho=win;win=null;abrirOverlay();if(velho&&!velho.isDestroyed())velho.destroy();if(setup)setup.close();return {ok:true}});

/* Esconder da tela: a janela some (o OBS deve usar o mesmo link como fonte de navegador, que não depende dela). */
function alternarEscondido(){cfg.escondido=!cfg.escondido;salvarCfg();if(win){if(cfg.escondido)win.hide();else{win.showInactive();if(cfg.porCima)win.setAlwaysOnTop(true,'screen-saver')}}atualizarMenu()}
function mudarParam(k,v){const u=new URL(cfg.link);if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);cfg.link=u.toString();salvarCfg();if(win)win.loadURL(linkOverlay(cfg.link));atualizarMenu()}
function reabrir(){const velho=win;win=null;if(velho&&!velho.isDestroyed()){cfg.bounds=velho.getBounds();salvarCfg()}abrirOverlay();if(velho&&!velho.isDestroyed())velho.destroy()}
function alternarNormal(){cfg.normal=!cfg.normal;if(cfg.normal)cfg.travado=false;salvarCfg();reabrir()}
/* Ações da barra dentro do overlay (só da própria janela do overlay). */
ipcMain.on('ov-acao',(e,a,v)=>{if(!win||e.sender!==win.webContents)return;
  if(a==='travar'){if(!cfg.travado)alternarTrava()}else if(a==='normal')alternarNormal();else if(a==='esconder'){if(!cfg.escondido)alternarEscondido()}
  else if(a==='link')abrirSetup();else if(a==='sair')app.quit();
  else if(a==='cor'&&(v===''||/^#[0-9a-f]{6}$/i.test(v)))mudarParam('cor',v);else if(a==='tam'&&['p','m','g'].includes(v))mudarParam('tam',v)});
function alternarTrava(){if(cfg.normal)return;cfg.travado=!cfg.travado;salvarCfg();aplicarModo()}
function atualizarMenu(){if(!tray)return;
  tray.setToolTip(cfg.travado?'Cristopher Overlay (travado: os cliques passam)':'Cristopher Overlay (solto: arraste para mover)');
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:cfg.travado?'Destravar para mover/redimensionar':'Travar (os cliques passam pela janela)',accelerator:'CommandOrControl+Shift+O',click:alternarTrava},
    {label:cfg.escondido?'Mostrar na tela':'Esconder da tela (o OBS continua pela fonte de navegador)',click:alternarEscondido},
    {label:cfg.normal?'Voltar ao modo overlay (transparente)':'Janela normal (com moldura)',click:alternarNormal},
    {label:'Borda tracejada ao destravar',type:'checkbox',checked:cfg.borda,click:m=>{cfg.borda=m.checked;salvarCfg();aplicarModo()}},
    {label:'Cor dos perfis',submenu:CORES.map(([v,l])=>({label:l,type:'radio',checked:(new URL(cfg.link||'http://x').searchParams.get('cor')||'')===v,click:()=>mudarParam('cor',v)}))},
    {label:'Sempre por cima',type:'checkbox',checked:cfg.porCima,click:m=>{cfg.porCima=m.checked;salvarCfg();if(win)win.setAlwaysOnTop(cfg.porCima,'screen-saver')}},
    {label:'Tamanho',submenu:[['Pequeno','p'],['Médio','m'],['Grande','g']].map(([l,t])=>({label:l,click:()=>mudarParam('tam',t)}))},
    {label:'Recarregar',click:()=>win&&win.reload()},
    {label:'Trocar o link…',click:abrirSetup},
    {type:'separator'},
    {label:'Sair',click:()=>app.quit()}]))}

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(cfg.escondido)alternarEscondido();if(cfg.travado)alternarTrava();win.show()}});
  app.whenReady().then(()=>{lerCfg();tray=new Tray(ICONE);tray.on('click',alternarTrava);atualizarMenu();
    globalShortcut.register('CommandOrControl+Shift+O',alternarTrava);
    if(linkValido(cfg.link))abrirOverlay();else abrirSetup()});
  app.on('will-quit',()=>globalShortcut.unregisterAll());
  app.on('window-all-closed',e=>{/* continua na bandeja enquanto houver overlay */if(!win&&!setup)app.quit()});
}
