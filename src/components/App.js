import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import NoteList from './NoteList';
import NoteForm from './NoteForm';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

// 添加全局样式来隐藏滚动条
const globalStyles = `
  /* 隐藏所有滚动条 */
  ::-webkit-scrollbar {
    display: none;
  }
  
  /* 确保所有可滚动元素仍然可以滚动 */
  * {
    -ms-overflow-style: none;  /* IE 和 Edge */
    scrollbar-width: none;  /* Firefox */
  }
`;

const App = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [sidebarSelectedNoteId, setSidebarSelectedNoteId] = useState(null);
  const [quickNoteContent, setQuickNoteContent] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    // 从主进程获取笔记数据
    if (window.electron) {
      window.electron.send('get-notes');
      
      // 监听从主进程返回的数据
      const removeNotesListener = window.electron.receive('notes-data', (data) => {
        setNotes(data);
      });

      // 监听菜单事件
      const newNoteListener = window.electron.receive('menu-new-note', () => {
        addNote();
      });

      const exportMarkdownListener = window.electron.receive('menu-export-markdown', () => {
        if (sidebarSelectedNoteId) {
          const noteToExport = notes.find(note => note.id === sidebarSelectedNoteId);
          if (noteToExport) {
            exportNote(noteToExport);
          }
        }
      });

      const importMarkdownListener = window.electron.receive('import-markdown', (filePath) => {
        // 这里需要由主进程处理文件读取
        // 在实际应用中，你可能需要实现这个功能
        console.log('导入Markdown:', filePath);
      });

      return () => {
        if (removeNotesListener) removeNotesListener();
        if (newNoteListener) newNoteListener();
        if (exportMarkdownListener) exportMarkdownListener();
        if (importMarkdownListener) importMarkdownListener();
      };
    } else {
      console.error('electron对象不可用，无法与主进程通信');
    }
  }, [notes, sidebarSelectedNoteId]);

  const addNote = () => {
    setSelectedNote(null);
    setIsEditing(true);
  };

  const selectNote = (note) => {
    setSidebarSelectedNoteId(note.id);
    // 如果在编辑模式，不直接切换到该笔记
    if (!isEditing) {
      setSelectedNote(note);
    }
  };

  const editNote = (note) => {
    setSelectedNote(note);
    setIsEditing(true);
  };

  const deleteNote = (noteId) => {
    if (window.electron) {
      window.electron.send('delete-note', noteId);
    }
    // 如果删除的是当前选中的笔记，清除选择
    if (sidebarSelectedNoteId === noteId) {
      setSidebarSelectedNoteId(null);
      setSelectedNote(null);
    }
  };

  const exportNote = (note) => {
    if (window.electron) {
      window.electron.send('export-note-to-markdown', note);
    }
  };

  const saveNote = (noteData) => {
    const currentDate = new Date().toISOString();
    
    if (window.electron) {
      if (selectedNote) {
        // 更新现有笔记
        const updatedNote = {
          ...selectedNote,
          ...noteData,
          updatedAt: currentDate
        };
        window.electron.send('update-note', updatedNote);
      } else {
        // 创建新笔记
        const newNote = {
          id: uuidv4(),
          ...noteData,
          createdAt: currentDate,
          updatedAt: currentDate,
          comments: []
        };
        window.electron.send('add-note', newNote);
      }
    }
    
    setIsEditing(false);
    setSelectedNote(null);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setSelectedNote(null);
  };

  const addComment = (noteId, commentText) => {
    if (!window.electron) return;
    
    const note = notes.find(n => n.id === noteId);
    if (note) {
      const updatedNote = {
        ...note,
        comments: [
          ...note.comments,
          {
            id: uuidv4(),
            text: commentText,
            createdAt: new Date().toISOString()
          }
        ]
      };
      window.electron.send('update-note', updatedNote);
    }
  };

  const getSortedNotes = () => {
    // 只保留时间线视图 - 按创建时间降序排序
    return [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  // 判断是否显示主内容
  const showMainContent = !isEditing && sidebarSelectedNoteId === null;

  // 添加首页按钮的处理函数
  const handleHomeClick = () => {
    setSidebarSelectedNoteId(null);
    setSelectedNote(null);
    setIsEditing(false);
  };

  // 添加快速创建笔记的函数
  const handleQuickNotePublish = () => {
    if (!quickNoteContent.trim()) return;
    
    const currentDate = new Date().toISOString();
    if (window.electron) {
      // 创建新笔记
      const newNote = {
        id: uuidv4(),
        title: quickNoteContent.split('\n')[0].substring(0, 30) || '新笔记',
        content: quickNoteContent,
        createdAt: currentDate,
        updatedAt: currentDate,
        tags: [],
        comments: []
      };
      window.electron.send('add-note', newNote);
      setQuickNoteContent(''); // 清空输入框
    }
  };

  return (
    <div className="app-container">
      {/* 应用全局样式 */}
      <style>{globalStyles}</style>
      <Sidebar 
        notes={notes} 
        onSelectNote={selectNote} 
        onAddNote={addNote}
        selectedNoteId={sidebarSelectedNoteId}
        onHomeClick={handleHomeClick}
      />
      <div className="main-content">
        {isEditing ? (
          <NoteForm 
            note={selectedNote} 
            onSave={saveNote} 
            onCancel={cancelEdit} 
          />
        ) : sidebarSelectedNoteId ? (
          <div className="single-note-view">
            {notes.filter(note => note.id === sidebarSelectedNoteId).map(note => (
              <div key={note.id} className="note-detail">
                <div className="note-detail-header">
                  <h2>{note.title}</h2>
                  <div className="note-detail-actions">
                    <button 
                      className="note-btn edit-btn"
                      onClick={() => editNote(note)}
                      data-tooltip="编辑笔记"
                    >
                      编辑
                    </button>
                    <button 
                      className="note-btn delete-btn"
                      onClick={() => deleteNote(note.id)}
                      data-tooltip="删除笔记"
                    >
                      删除
                    </button>
                    <button 
                      className="note-btn"
                      onClick={() => exportNote(note)}
                      data-tooltip="导出笔记"
                    >
                      导出
                    </button>
                  </div>
                </div>
                <div className="note-detail-meta">
                  <div className="note-detail-date">
                    创建于: {new Date(note.createdAt).toLocaleString('zh-CN')}
                    {note.updatedAt !== note.createdAt && 
                      ` (更新于: ${new Date(note.updatedAt).toLocaleString('zh-CN')})`}
                  </div>
                  {note.tags && note.tags.length > 0 && (
                    <div className="note-tags">
                      {note.tags.map((tag, index) => (
                        <span key={index} className="note-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="note-detail-content">
                  <div dangerouslySetInnerHTML={{ __html: note.content.replace(/\n/g, '<br/>') }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* 添加首页 header */}
            <div className="home-header">
              <div className="quick-note-container" style={{
                padding: '15px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderRadius: '8px',
                backgroundColor: '#fff',
                border: '1px solid #e0e0e0'
              }}>
                <textarea
                  className="quick-note-input"
                  placeholder="有什么新鲜事想分享给大家？"
                  value={quickNoteContent}
                  onChange={(e) => setQuickNoteContent(e.target.value)}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  style={{
                    width: '100%',
                    minHeight: '120px',
                    padding: '15px',
                    fontSize: '16px',
                    border: inputFocused || quickNoteContent ? '1px solid #ff8140' : '1px solid transparent',
                    borderRadius: '4px',
                    backgroundColor: inputFocused || quickNoteContent ? '#fff' : '#f5f5f5',
                    boxSizing: 'border-box',
                    display: 'block',
                    marginBottom: '15px',
                    resize: 'vertical',
                    outline: 'none',
                    transition: 'all 0.2s ease'
                  }}
                ></textarea>
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'flex-end'
                }}>
                  <button 
                    className="publish-btn"
                    onClick={handleQuickNotePublish}
                    disabled={!quickNoteContent.trim()}
                    style={{
                      padding: '8px 25px',
                      backgroundColor: quickNoteContent.trim() ? '#ff8140' : 'rgba(255, 129, 64, 0.6)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '22px',
                      cursor: quickNoteContent.trim() ? 'pointer' : 'not-allowed',
                      fontSize: '15px',
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    发送
                  </button>
                </div>
              </div>
            </div>
            <NoteList 
              notes={getSortedNotes()} 
              onEdit={editNote} 
              onDelete={deleteNote}
              onAddComment={addComment}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default App; 