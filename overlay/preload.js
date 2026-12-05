const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('overlay',{salvarLink:s=>ipcRenderer.invoke('salvar-link',s)});
