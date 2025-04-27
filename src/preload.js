// 预加载脚本
const { contextBridge, ipcRenderer } = require('electron');

// 暴露ipcRenderer给渲染进程
contextBridge.exposeInMainWorld('electron', {
  send: (channel, data) => {
    // 白名单通道
    const validChannels = [
      'get-notes', 
      'add-note', 
      'update-note', 
      'delete-note',
      'export-note-to-markdown',
      'toggle-favorite',
      'toggle-pin',
      'toggle-quick-access',
      'get-quick-access-order',
      'update-quick-access-order'
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  receive: (channel, func) => {
    const validChannels = [
      'notes-data', 
      'menu-new-note', 
      'menu-export-markdown', 
      'import-markdown',
      'export-success',
      'quick-access-order-data'
    ];
    if (validChannels.includes(channel)) {
      // 防止内存泄漏的清理函数
      const subscription = (_, ...args) => func(...args);
      ipcRenderer.on(channel, subscription);
      
      return () => {
        ipcRenderer.removeListener(channel, subscription);
      };
    }
  }
}); 