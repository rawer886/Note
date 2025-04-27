const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const Store = require('electron-store');
const fs = require('fs');
const { Note } = require('./models/NoteModel');
const fileUtils = require('./utils/fileUtils');
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');

// 初始化存储
const store = new Store();

// 处理Mac OS上的Squirrel事件
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow;

// 创建应用菜单
const createMenu = () => {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '新建笔记',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('menu-new-note');
          }
        },
        { type: 'separator' },
        {
          label: '导入 Markdown',
          click: async () => {
            const { canceled, filePaths } = await dialog.showOpenDialog({
              properties: ['openFile'],
              filters: [{ name: 'Markdown', extensions: ['md'] }]
            });
            
            if (!canceled && filePaths.length > 0) {
              mainWindow.webContents.send('import-markdown', filePaths[0]);
            }
          }
        },
        {
          label: '导出 Markdown',
          click: () => {
            mainWindow.webContents.send('menu-export-markdown');
          }
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Alt+F4',
          click: () => app.quit()
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'delete', label: '删除' },
        { type: 'separator' },
        { role: 'selectAll', label: '全选' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '刷新' },
        { role: 'forceReload', label: '强制刷新' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '重置缩放' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox({
              title: '关于微笔记',
              message: '微笔记 (WNote) v1.0.0',
              detail: '一个基于Electron和React的桌面端笔记本应用'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
};

const createWindow = () => {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: '微笔记',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // 加载应用的 index.html
  mainWindow.loadFile(path.join(__dirname, '../public/index.html'));

  // 创建菜单
  createMenu();

  // 打开开发者工具
  // mainWindow.webContents.openDevTools();
};

// 当 Electron 完成初始化并准备创建浏览器窗口时调用此方法
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // 在 macOS 上，当点击 dock 图标并且没有其他窗口打开时，
    // 通常在应用程序中重新创建一个窗口。
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// 除了 macOS 外，当所有窗口都被关闭的时候退出程序。
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// 数据根目录
const userData = app.getPath('userData');
const dbPath = path.join(userData, 'notes.db');
const quickNotesDir = path.join(userData, 'quick_notes');
const normalNotesDir = path.join(userData, 'normal_notes');
const trashDir = path.join(userData, 'trash');

console.log('应用启动，userData 目录：', userData);
console.log('数据库路径：', dbPath);
console.log('快速笔记目录：', quickNotesDir);
console.log('普通笔记目录：', normalNotesDir);
console.log('垃圾箱目录：', trashDir);

// 确保目录存在
[fileUtils.ensureDirExists(quickNotesDir), fileUtils.ensureDirExists(normalNotesDir), fileUtils.ensureDirExists(trashDir)];
console.log('目录检查/创建完成');

// 初始化数据库
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
console.log('数据库连接成功');
db.prepare(`CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  type TEXT,
  title TEXT,
  path TEXT,
  tags TEXT,
  createdAt TEXT,
  updatedAt TEXT,
  isPinned INTEGER,
  isFavorite INTEGER,
  isQuickAccess INTEGER,
  isDeleted INTEGER,
  deletedAt TEXT,
  originPath TEXT
)`).run();
console.log('表结构检查/创建完成');
db.prepare(`CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  note_id TEXT,
  text TEXT,
  createdAt TEXT
)`).run();
console.log('评论表结构检查/创建完成');

// 工具函数
function serializeTags(tags) {
  return Array.isArray(tags) ? tags.join(',') : '';
}
function deserializeTags(tagsStr) {
  return tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];
}

// 获取所有未删除笔记
ipcMain.on('get-notes', (event) => {
  try {
    const rows = db.prepare('SELECT * FROM notes WHERE isDeleted=0').all();
    const notes = rows.map(row => {
      const comments = db.prepare('SELECT * FROM comments WHERE note_id=? ORDER BY createdAt ASC').all(row.id);
      return { ...row, tags: deserializeTags(row.tags), comments };
    });
    console.log('get-notes: 查询到', notes.length, '条笔记');
    event.reply('notes-data', notes);
  } catch (err) {
    console.error('get-notes 查询异常:', err);
    event.reply('notes-data', []);
  }
});

// 新建笔记
ipcMain.on('add-note', (event, noteData) => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();
    const type = noteData.type || 'normal';
    const noteDir = path.join(userData, Note.getNoteDir({ type, createdAt: now, customDirs: noteData.customDirs }), `note-${id}`);
    console.log('add-note: 创建笔记目录', noteDir);
    fileUtils.createNoteFolder(noteDir, noteData.content || '');
    db.prepare(`INSERT INTO notes (id, type, title, path, tags, createdAt, updatedAt, isPinned, isFavorite, isQuickAccess, isDeleted, deletedAt, originPath)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, NULL)`).run(
      id, type, noteData.title, path.relative(userData, noteDir), serializeTags(noteData.tags), now, now,
      noteData.isPinned ? 1 : 0, noteData.isFavorite ? 1 : 0, noteData.isQuickAccess ? 1 : 0
    );
    console.log('add-note: 数据库插入成功', id);
    event.reply('notes-data', db.prepare('SELECT * FROM notes WHERE isDeleted=0').all().map(row => ({ ...row, tags: deserializeTags(row.tags) })));
  } catch (err) {
    console.error('add-note 异常:', err);
    event.reply('notes-data', []);
  }
});

// 更新笔记
ipcMain.on('update-note', (event, noteData) => {
  try {
    const now = new Date().toISOString();
    const noteDir = path.join(userData, noteData.path);
    console.log('update-note: 覆盖笔记内容', noteDir);
    fileUtils.createNoteFolder(noteDir, noteData.content || '');
    db.prepare(`UPDATE notes SET title=?, tags=?, updatedAt=?, isPinned=?, isFavorite=?, isQuickAccess=? WHERE id=?`).run(
      noteData.title, serializeTags(noteData.tags), now,
      noteData.isPinned ? 1 : 0, noteData.isFavorite ? 1 : 0, noteData.isQuickAccess ? 1 : 0, noteData.id
    );
    console.log('update-note: 数据库更新成功', noteData.id);
    event.reply('notes-data', db.prepare('SELECT * FROM notes WHERE isDeleted=0').all().map(row => ({ ...row, tags: deserializeTags(row.tags) })));
  } catch (err) {
    console.error('update-note 异常:', err);
    event.reply('notes-data', []);
  }
});

// 删除笔记（放入垃圾箱）
ipcMain.on('delete-note', (event, noteId) => {
  try {
    const note = db.prepare('SELECT * FROM notes WHERE id=?').get(noteId);
    if (note && !note.isDeleted) {
      const srcDir = path.join(userData, note.path);
      const destDir = path.join(userData, Note.getTrashDir(), `note-${noteId}`);
      console.log('delete-note: 移动笔记到垃圾箱', srcDir, '->', destDir);
      fileUtils.moveNoteFolder(srcDir, destDir);
      db.prepare('UPDATE notes SET isDeleted=1, deletedAt=?, originPath=path, path=? WHERE id=?')
        .run(new Date().toISOString(), path.relative(userData, destDir), noteId);
      console.log('delete-note: 数据库更新成功', noteId);
    }
    event.reply('notes-data', db.prepare('SELECT * FROM notes WHERE isDeleted=0').all().map(row => ({ ...row, tags: deserializeTags(row.tags) })));
  } catch (err) {
    console.error('delete-note 异常:', err);
    event.reply('notes-data', []);
  }
});

// 还原笔记
ipcMain.on('restore-note', (event, noteId) => {
  try {
    const note = db.prepare('SELECT * FROM notes WHERE id=?').get(noteId);
    if (note && note.isDeleted) {
      const srcDir = path.join(userData, note.path);
      const destDir = path.join(userData, note.originPath);
      console.log('restore-note: 还原笔记', srcDir, '->', destDir);
      fileUtils.moveNoteFolder(srcDir, destDir);
      db.prepare('UPDATE notes SET isDeleted=0, deletedAt=NULL, path=originPath, originPath=NULL WHERE id=?').run(noteId);
      console.log('restore-note: 数据库更新成功', noteId);
    }
    event.reply('notes-data', db.prepare('SELECT * FROM notes WHERE isDeleted=0').all().map(row => ({ ...row, tags: deserializeTags(row.tags) })));
  } catch (err) {
    console.error('restore-note 异常:', err);
    event.reply('notes-data', []);
  }
});

// 自动清理垃圾箱（30天）
function autoCleanTrash() {
  try {
    const expired = db.prepare('SELECT id, path FROM notes WHERE isDeleted=1 AND deletedAt < ?').all(new Date(Date.now() - 30*24*60*60*1000).toISOString());
    expired.forEach(note => {
      const noteDir = path.join(userData, note.path);
      console.log('autoCleanTrash: 删除超期笔记', note.id, noteDir);
      fileUtils.deleteNoteFolder(noteDir);
      db.prepare('DELETE FROM notes WHERE id=?').run(note.id);
    });
    console.log('autoCleanTrash: 完成');
  } catch (err) {
    console.error('autoCleanTrash 异常:', err);
  }
}
app.whenReady().then(() => {
  autoCleanTrash();
});

// 收藏/取消收藏笔记
ipcMain.on('toggle-favorite', (event, noteId) => {
  console.log('主进程收到toggle-favorite消息，笔记ID:', noteId);
  const notes = store.get('notes') || [];
  const index = notes.findIndex(note => note.id === noteId);
  
  if (index !== -1) {
    // 切换收藏状态
    notes[index].isFavorite = !notes[index].isFavorite;
    console.log('笔记收藏状态已更新，当前状态:', notes[index].isFavorite);
    store.set('notes', notes);
    event.reply('notes-data', notes);
  } else {
    console.log('未找到对应ID的笔记:', noteId);
  }
});

// 获取快捷方式排序
ipcMain.on('get-quick-access-order', (event) => {
  const quickAccessOrder = store.get('quickAccessOrder') || {};
  event.reply('quick-access-order-data', quickAccessOrder);
});

// 更新快捷方式排序
ipcMain.on('update-quick-access-order', (event, orderData) => {
  console.log('主进程收到更新快捷方式排序请求', JSON.stringify(orderData));
  
  try {
    // 先保存现有排序以便对比
    const previousOrder = store.get('quickAccessOrder') || {};
    console.log('更新前的排序数据:', JSON.stringify(previousOrder));
    
    // 保存排序顺序
    store.set('quickAccessOrder', orderData);
    
    // 读取回数据以确认保存成功
    const savedOrderData = store.get('quickAccessOrder');
    console.log('保存后的排序数据:', JSON.stringify(savedOrderData));
    
    // 验证保存是否成功
    const saveSuccessful = JSON.stringify(savedOrderData) === JSON.stringify(orderData);
    
    if (saveSuccessful) {
      console.log('排序数据保存成功，与请求数据完全匹配');
    } else {
      console.error('错误: 保存的排序数据与请求数据不匹配!');
      console.error('请求的数据:', JSON.stringify(orderData));
      console.error('保存的数据:', JSON.stringify(savedOrderData));
    }
    
    // 强制刷新存储写入
    store.store = { ...store.store };
    
    // 再次读取确认最终数据
    const finalOrderData = store.get('quickAccessOrder');
    console.log('最终确认的排序数据:', JSON.stringify(finalOrderData));
    
    // 通知渲染进程排序已更新，发送保存后读取的数据以确保一致性
    event.reply('quick-access-order-data', finalOrderData);
  } catch (error) {
    console.error('保存排序数据时出错:', error);
    // 出错时不返回错误的数据
    console.log('错误恢复：返回请求的原始排序数据');
    event.reply('quick-access-order-data', orderData);
  }
});

// 置顶/取消置顶笔记
ipcMain.on('toggle-pin', (event, noteId) => {
  console.log('主进程收到toggle-pin消息，笔记ID:', noteId);
  const notes = store.get('notes') || [];
  const index = notes.findIndex(note => note.id === noteId);
  
  if (index !== -1) {
    // 切换置顶状态
    const isPreviouslyPinned = notes[index].isPinned || false;
    notes[index].isPinned = !isPreviouslyPinned;
    
    // 设置置顶时间，用于多个置顶笔记的排序
    if (notes[index].isPinned) {
      notes[index].pinnedAt = new Date().toISOString();
    } else {
      // 如果取消置顶，删除置顶时间
      delete notes[index].pinnedAt;
    }
    
    console.log('笔记置顶状态已更新，当前状态:', notes[index].isPinned);
    store.set('notes', notes);
    event.reply('notes-data', notes);
  } else {
    console.log('未找到对应ID的笔记:', noteId);
  }
});

// 添加/移除快速访问
ipcMain.on('toggle-quick-access', (event, noteId) => {
  console.log('主进程收到toggle-quick-access消息，笔记ID:', noteId);
  const notes = store.get('notes') || [];
  console.log('存储中总笔记数量:', notes.length);
  
  // 打印所有笔记的isQuickAccess状态
  console.log('当前快速访问笔记列表:', 
    notes.filter(n => n.isQuickAccess === true).map(n => ({
      id: n.id,
      title: n.title
    }))
  );
  
  const index = notes.findIndex(note => note.id === noteId);
  console.log('找到的笔记索引:', index);
  
  if (index !== -1) {
    // 记录修改前的状态
    const oldValue = notes[index].isQuickAccess || false;
    console.log('修改前的isQuickAccess状态:', oldValue);
    
    // 切换快速访问状态
    notes[index].isQuickAccess = !oldValue;
    console.log('笔记快速访问状态已更新，新状态:', notes[index].isQuickAccess);
    
    // 确保保存到存储中
    try {
      store.set('notes', notes);
      console.log('笔记数据已保存到存储');
      
      // 验证保存是否成功
      const savedNotes = store.get('notes') || [];
      const savedNote = savedNotes.find(note => note.id === noteId);
      console.log('保存后从存储中读取的状态:', savedNote?.isQuickAccess);
      
      // 发送更新后的笔记数据回渲染进程
      event.reply('notes-data', notes);
      console.log('已向渲染进程发送更新后的笔记数据');
    } catch (error) {
      console.error('保存笔记数据时出错:', error);
    }
  } else {
    console.log('未找到对应ID的笔记:', noteId);
  }
});

// 导出笔记为Markdown文件
ipcMain.on('export-note-to-markdown', async (event, note) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: '导出笔记',
    defaultPath: `${note.title}.md`,
    filters: [{ name: 'Markdown', extensions: ['md'] }]
  });

  if (!canceled && filePath) {
    const fs = require('fs');
    try {
      // 创建Markdown内容
      const markdownContent = `# ${note.title}\n\n${note.content}`;
      fs.writeFileSync(filePath, markdownContent, 'utf-8');
      event.reply('export-success', true);
    } catch (error) {
      event.reply('export-success', false);
    }
  }
});

// 新增评论
ipcMain.on('add-comment', (event, { noteId, text }) => {
  try {
    const id = uuidv4();
    const createdAt = new Date().toISOString();
    db.prepare('INSERT INTO comments (id, note_id, text, createdAt) VALUES (?, ?, ?, ?)').run(id, noteId, text, createdAt);
    console.log('add-comment: 新增评论', id, '到笔记', noteId);
    event.reply('comment-added', { noteId, comment: { id, note_id: noteId, text, createdAt } });
  } catch (err) {
    console.error('add-comment 异常:', err);
    event.reply('comment-added', { noteId, comment: null, error: err.message });
  }
});

// 删除评论
ipcMain.on('delete-comment', (event, commentId) => {
  try {
    db.prepare('DELETE FROM comments WHERE id=?').run(commentId);
    console.log('delete-comment: 删除评论', commentId);
    event.reply('comment-deleted', commentId);
  } catch (err) {
    console.error('delete-comment 异常:', err);
    event.reply('comment-deleted', null);
  }
}); 