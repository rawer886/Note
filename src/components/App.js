import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import NoteList from "./NoteList";
import NoteForm from "./NoteForm";
import { v4 as uuidv4 } from "uuid";
import "./App.css";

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
  const [quickNoteContent, setQuickNoteContent] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const textareaRef = useRef(null);
  
  // 自动调整textarea高度的简单函数
  const adjustTextareaHeight = (e) => {
    const textarea = e ? e.target : textareaRef.current;
    if (!textarea) return;
    
    // 保存当前滚动位置
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // 如果内容为空，直接设置为最小高度
    if (textarea.value.length === 0) {
      textarea.style.height = '84px';
      window.scrollTo(0, scrollTop);
      return;
    }
    
    // 先重置高度以便正确获取内容高度
    textarea.style.height = '0px';
    const scrollHeight = textarea.scrollHeight;
    
    // 设置高度，在最小值和最大值之间
    const newHeight = Math.min(Math.max(scrollHeight, 84), 560);
    textarea.style.height = `${newHeight}px`;
    
    // 恢复滚动位置
    window.scrollTo(0, scrollTop);
  };
  
  // 组件挂载后设置初始高度
  useEffect(() => {
    if (textareaRef.current) {
      // 延迟一帧以确保DOM完全渲染
      setTimeout(() => {
        adjustTextareaHeight();
      }, 0);
      
      // 监听窗口大小变化
      const handleResize = () => adjustTextareaHeight();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);
  
  // 监听内容变化，确保任何情况下的内容变化都能调整高度
  useEffect(() => {
    if (textareaRef.current) {
      if (quickNoteContent.length === 0) {
        // 内容为空时，直接设置最小高度
        textareaRef.current.style.height = '84px';
      } else {
        // 有内容时自动调整
        adjustTextareaHeight();
      }
    }
  }, [quickNoteContent]);

  useEffect(() => {
    // 从主进程获取笔记数据
    if (window.electron) {
      window.electron.send("get-notes");

      // 监听从主进程返回的数据
      const removeNotesListener = window.electron.receive("notes-data", (data) => {
        setNotes(data);
      });

      // 监听菜单事件
      const newNoteListener = window.electron.receive("menu-new-note", () => {
        addNote();
      });

      const exportMarkdownListener = window.electron.receive("menu-export-markdown", () => {
        if (sidebarSelectedNoteId) {
          const noteToExport = notes.find((note) => note.id === sidebarSelectedNoteId);
          if (noteToExport) {
            exportNote(noteToExport);
          }
        }
      });

      const importMarkdownListener = window.electron.receive("import-markdown", (filePath) => {
        // 这里需要由主进程处理文件读取
        // 在实际应用中，你可能需要实现这个功能
        console.log("导入Markdown:", filePath);
      });

      return () => {
        if (removeNotesListener) removeNotesListener();
        if (newNoteListener) newNoteListener();
        if (exportMarkdownListener) exportMarkdownListener();
        if (importMarkdownListener) importMarkdownListener();
      };
    } else {
      console.error("electron对象不可用，无法与主进程通信");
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
      window.electron.send("delete-note", noteId);
    }
    // 如果删除的是当前选中的笔记，清除选择
    if (sidebarSelectedNoteId === noteId) {
      setSidebarSelectedNoteId(null);
      setSelectedNote(null);
    }
  };

  const exportNote = (note) => {
    if (window.electron) {
      window.electron.send("export-note-to-markdown", note);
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
          updatedAt: currentDate,
        };
        window.electron.send("update-note", updatedNote);
      } else {
        // 创建新笔记
        const newNote = {
          id: uuidv4(),
          ...noteData,
          createdAt: currentDate,
          updatedAt: currentDate,
          comments: [],
        };
        window.electron.send("add-note", newNote);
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

    const note = notes.find((n) => n.id === noteId);
    if (note) {
      const updatedNote = {
        ...note,
        comments: [
          ...note.comments,
          {
            id: uuidv4(),
            text: commentText,
            createdAt: new Date().toISOString(),
          },
        ],
      };
      window.electron.send("update-note", updatedNote);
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
        title: quickNoteContent.split("\n")[0].substring(0, 30) || "新笔记",
        content: quickNoteContent,
        createdAt: currentDate,
        updatedAt: currentDate,
        tags: [],
        comments: [],
      };
      window.electron.send("add-note", newNote);
      setQuickNoteContent(""); // 清空输入框
      
      // 手动将textarea高度设回最小值
      if (textareaRef.current) {
        setTimeout(() => {
          textareaRef.current.style.height = '84px';
        }, 0);
      }
    }
  };

  return (
    <div className="app-container">
      {/* 应用全局样式 */}
      <style>{globalStyles}</style>
      
      {/* 覆盖quick-note-input样式的自定义样式 */}
      <style>{`
        .custom-textarea {
          min-height: 84px !important;
          /* 不设置固定height，让JS来动态调整 */
          padding: 8px !important;
          font-size: 14px !important;
          line-height: 28px !important;
          resize: none !important;
          background-color: transparent !important;
          margin-bottom: 0 !important;
          overflow: auto !important;
        }
      `}</style>
      
      <Sidebar notes={notes} onSelectNote={selectNote} onAddNote={addNote} selectedNoteId={sidebarSelectedNoteId} onHomeClick={handleHomeClick} />
      <div className="main-content">
        {isEditing ? (
          <NoteForm note={selectedNote} onSave={saveNote} onCancel={cancelEdit} />
        ) : sidebarSelectedNoteId ? (
          <div className="single-note-view">
            {notes
              .filter((note) => note.id === sidebarSelectedNoteId)
              .map((note) => (
                <div key={note.id} className="note-detail">
                  <div className="note-detail-header">
                    <h2>{note.title}</h2>
                    <div className="note-detail-actions">
                      <button className="note-btn edit-btn" onClick={() => editNote(note)} data-tooltip="编辑笔记">
                        编辑
                      </button>
                      <button className="note-btn delete-btn" onClick={() => deleteNote(note.id)} data-tooltip="删除笔记">
                        删除
                      </button>
                      <button className="note-btn" onClick={() => exportNote(note)} data-tooltip="导出笔记">
                        导出
                      </button>
                    </div>
                  </div>
                  <div className="note-detail-meta">
                    <div className="note-detail-date">
                      创建于: {new Date(note.createdAt).toLocaleString("zh-CN")}
                      {note.updatedAt !== note.createdAt && ` (更新于: ${new Date(note.updatedAt).toLocaleString("zh-CN")})`}
                    </div>
                    {note.tags && note.tags.length > 0 && (
                      <div className="note-tags">
                        {note.tags.map((tag, index) => (
                          <span key={index} className="note-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="note-detail-content">
                    <div dangerouslySetInnerHTML={{ __html: note.content.replace(/\n/g, "<br/>") }} />
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <>
            {/* 添加首页 header */}
            <div className="home-header">
              <div
                className="quick-note-container"
                style={{
                  padding: "8px",
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                  border: "none",
                  boxShadow: "none",
                }}>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "8px",
                    padding: "0",
                    marginBottom: "8px",
                  }}>
                  <textarea
                    ref={textareaRef}
                    className="custom-textarea"
                    placeholder="记录内心的想法..."
                    value={quickNoteContent}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setQuickNoteContent(newValue);
                      
                      // 在内容变为空时，立即调整高度
                      if (newValue.length === 0) {
                        e.target.style.height = '84px';
                      } else {
                        adjustTextareaHeight(e);
                      }
                    }}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    style={{
                      width: "100%",
                      minHeight: "84px",
                      maxHeight: "560px",
                      padding: "8px",
                      fontSize: "14px",
                      lineHeight: "28px",
                      color: "#666",
                      background: "transparent",
                      border: inputFocused ? "1px solid #ff8140" : "none",
                      borderRadius: "8px",
                      boxSizing: "border-box",
                      display: "block",
                      resize: "none",
                      outline: "none",
                      transition: "height 0.2s ease",
                      overflow: "auto",
                    }}
                  ></textarea>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                  }}>
                  <button
                    className="publish-btn"
                    onClick={handleQuickNotePublish}
                    disabled={!quickNoteContent.trim()}
                    style={{
                      padding: "8px 20px",
                      backgroundColor: quickNoteContent.trim() ? "#ff8140" : "rgba(255, 129, 64, 0.6)",
                      color: "white",
                      border: "none",
                      borderRadius: "16px",
                      cursor: quickNoteContent.trim() ? "pointer" : "not-allowed",
                      fontSize: "14px",
                      fontWeight: "500",
                      transition: "all 0.2s ease",
                    }}>
                    新笔记
                  </button>
                </div>
              </div>
            </div>
            <NoteList notes={getSortedNotes()} onEdit={editNote} onDelete={deleteNote} onAddComment={addComment} />
          </>
        )}
      </div>
    </div>
  );
};

export default App;
