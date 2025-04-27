const { ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');

// 导入 Markdown 文件
const importMarkdown = (filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const fileName = path.basename(filePath, '.md');
    
    // 解析文件名作为标题，内容作为笔记内容
    return {
      title: fileName,
      content: content,
      tags: []
    };
  } catch (error) {
    console.error('导入 Markdown 文件失败:', error);
    return null;
  }
};

// 导出笔记为 Markdown 文件
const exportMarkdown = (note, filePath) => {
  try {
    // 创建 Markdown 内容
    const markdownContent = `# ${note.title}\n\n${note.content}`;
    
    // 写入文件
    fs.writeFileSync(filePath, markdownContent, 'utf-8');
    return true;
  } catch (error) {
    console.error('导出 Markdown 文件失败:', error);
    return false;
  }
};

// 新增：创建笔记文件夹和 content.md
const createNoteFolder = (noteDir, content = '') => {
  fs.mkdirSync(noteDir, { recursive: true });
  fs.writeFileSync(path.join(noteDir, 'content.md'), content, 'utf-8');
};

// 新增：删除笔记文件夹
const deleteNoteFolder = (noteDir) => {
  fs.rmSync(noteDir, { recursive: true, force: true });
};

// 新增：移动笔记文件夹
const moveNoteFolder = (srcDir, destDir) => {
  fs.renameSync(srcDir, destDir);
};

// 新增：读取 content.md 内容
const readNoteContent = (noteDir) => {
  const filePath = path.join(noteDir, 'content.md');
  if (fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, 'utf-8');
  }
  return '';
};

// 新增：确保目录存在
const ensureDirExists = (dirPath) => {
  fs.mkdirSync(dirPath, { recursive: true });
};

module.exports = {
  importMarkdown,
  exportMarkdown,
  createNoteFolder,
  deleteNoteFolder,
  moveNoteFolder,
  readNoteContent,
  ensureDirExists
}; 