/* Cristopher Overlay: janela sem moldura, transparente e sempre por cima, que mostra o link de OBS
   da Janela do grupo (perfis dos agentes). O mestre arrasta para qualquer monitor e trava para os cliques passarem. */
const {app,BrowserWindow,Tray,Menu,nativeImage,globalShortcut,ipcMain,screen,shell}=require('electron');
const path=require('path'),fs=require('fs');
const ICONE=nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABEklEQVR4nO2XvRHCMAyFFY6SKThq2sxAxxTMwAjMwBR0zECbmmMKeqjM2Yr+sUkKXgey8z5biiMDTKzOO+F23rykeH+4u55pHqwZR0HUQdh4d3yK46+nlQtEDObmmrEEIkGwgWTuNeZAOIhFS/P8GVwNjQBqmlsgCoAW5hoEmYJf6lMY3tU/hkvxe73dm+bholyaZgnG+H8rSFIHYF99bo6NpBhWvguhGqAMvCtPMgNYtjjFuDR9BdBKfwAzgCW/kVcxtAMUhKfwcrlPQs3IcwYABE5CLhXRc6BoElp+DQHo5mReb0Eiw41lDXGt2WgHWkBIfSGZgpoQWlM637acgrCAVL2YSCCaql3NvCDey+nkegPI5qA0xzL2XwAAAABJRU5ErkJggg==');
let cfg={link:'',bounds:null,travado:false,porCima:true,borda:true,escondido:false};
const CORES=[['','Do estado (padrão)'],['#d9a521','Dourado'],['#f2efe6','Branco'],['#e5485f','Vermelho'],['#4aa3ff','Azul'],['#3fd27a','Verde'],['#b47cf2','Roxo'],['#1a1a1a','Preto']];
const arqCfg=()=>path.join(app.getPath('userData'),'config.json');
function lerCfg(){try{cfg={...cfg,...JSON.parse(fs.readFileSync(arqCfg(),'utf8'))}}catch(e){}}
function salvarCfg(){try{fs.mkdirSync(path.dirname(arqCfg()),{recursive:true});fs.writeFileSync(arqCfg(),JSON.stringify(cfg,null,2))}catch(e){}}
/* Só aceita o link de OBS do Cristopher: http(s), com janela=grupo e o token t. */
function linkValido(s){try{const u=new URL(String(s||'').trim());return /^https?:$/.test(u.protocol)&&u.searchParams.get('janela')==='grupo'&&!!u.searchParams.get('t')&&!!u.searchParams.get('mesa')}catch(e){return false}}
function linkOverlay(s){const u=new URL(s.trim());u.searchParams.set('fundo','transparente');return u.toString()}

let win=null,setup=null,tray=null;
const CSS_ARRASTA='html,body{-webkit-app-region:drag!important;cursor:move}';
const CSS_BORDA='html{outline:2px dashed rgba(255,200,60,.85);outline-offset:-2px;background:rgba(0,0,0,.18)!important}';
let cssChave=null;
async function aplicarModo(){if(!win)return;
  if(cssChave){try{await win.webContents.removeInsertedCSS(cssChave)}catch(e){}cssChave=null}
  if(cfg.travado){win.setIgnoreMouseEvents(true,{forward:true})}
  else{win.setIgnoreMouseEvents(false);cssChave=await win.webContents.insertCSS(CSS_ARRASTA+(cfg.borda?CSS_BORDA:''))}
  atualizarMenu()}

function abrirOverlay(){
  const area=screen.getPrimaryDisplay().workArea;
  const b=cfg.bounds&&screen.getAllDisplays().some(d=>{const a=d.workArea;return cfg.bounds.x<a.x+a.width&&cfg.bounds.x+cfg.bounds.width>a.x&&cfg.bounds.y<a.y+a.height&&cfg.bounds.y+cfg.bounds.height>a.y})?cfg.bounds:{x:area.x+40,y:area.y+40,width:980,height:300};
  win=new BrowserWindow({...b,frame:false,transparent:true,backgroundColor:'#00000000',hasShadow:false,alwaysOnTop:cfg.porCima,resizable:true,skipTaskbar:false,
    title:'Cristopher Overlay',icon:ICONE,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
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
  setup=new BrowserWindow({width:560,height:330,resizable:false,title:'Cristopher Overlay: link',icon:ICONE,autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'preload.js')}});
  setup.loadFile(path.join(__dirname,'setup.html'),{query:{link:cfg.link||''}});setup.on('closed',()=>{setup=null;if(!win&&!cfg.link)app.quit()})}
ipcMain.handle('salvar-link',(e,s)=>{if(!linkValido(s))return {ok:false,erro:'Esse não parece o link de OBS do Cristopher. Copie em Janela do grupo → Link para OBS.'};
  cfg.link=String(s).trim();salvarCfg();const velho=win;win=null;abrirOverlay();if(velho&&!velho.isDestroyed())velho.destroy();if(setup)setup.close();return {ok:true}});

/* Esconder da tela: a janela some (o OBS deve usar o mesmo link como fonte de navegador, que não depende dela). */
function alternarEscondido(){cfg.escondido=!cfg.escondido;salvarCfg();if(win){if(cfg.escondido)win.hide();else{win.showInactive();if(cfg.porCima)win.setAlwaysOnTop(true,'screen-saver')}}atualizarMenu()}
function mudarParam(k,v){const u=new URL(cfg.link);if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);cfg.link=u.toString();salvarCfg();if(win)win.loadURL(linkOverlay(cfg.link));atualizarMenu()}
function alternarTrava(){cfg.travado=!cfg.travado;salvarCfg();aplicarModo()}
function atualizarMenu(){if(!tray)return;
  tray.setToolTip(cfg.travado?'Cristopher Overlay (travado: os cliques passam)':'Cristopher Overlay (solto: arraste para mover)');
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:cfg.travado?'Destravar para mover/redimensionar':'Travar (os cliques passam pela janela)',accelerator:'CommandOrControl+Shift+O',click:alternarTrava},
    {label:cfg.escondido?'Mostrar na tela':'Esconder da tela (o OBS continua pela fonte de navegador)',click:alternarEscondido},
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
