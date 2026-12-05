/* Ponte mínima para a barra de controles do overlay (só ações da própria janela). */
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('cristopherOverlay',{acao:(a,v)=>ipcRenderer.send('ov-acao',String(a),v==null?'':String(v))});
