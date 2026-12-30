const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('KKSApp', { jenis: 'pc', quit: () => ipcRenderer.send('keluar') });
