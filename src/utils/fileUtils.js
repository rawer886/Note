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

module.exports = {
  importMarkdown,
  exportMarkdown
}; 