import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import NoteList from "./NoteList";
import NoteForm from "./NoteForm";
import { v4 as uuidv4 } from "uuid";
import { FiPlusCircle } from "react-icons/fi";
import { FiXCircle } from "react-icons/fi";
import { FiShare } from "react-icons/fi";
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

// 笔记类型常量
const NOTE_TYPES = {
  ALL: "all",
  STANDARD: "standard", // 大笔记
  QUICK: "quick", // 快速笔记
  FAVORITE: "favorite", // 收藏笔记
};

const App = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [sidebarSelectedNoteId, setSidebarSelectedNoteId] = useState(null);
  const [quickNoteContent, setQuickNoteContent] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [hasSelectedText, setHasSelectedText] = useState(false); // 添加文本选中状态
  const textareaRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState(NOTE_TYPES.ALL); // 当前选中的过滤类型
  const [searchText, setSearchText] = useState(""); // 搜索内容
  const [isSearchFocused, setIsSearchFocused] = useState(false); // 搜索框焦点状态
  const [isMultilineSelected, setIsMultilineSelected] = useState(false);
  const [isQuickAccessView, setIsQuickAccessView] = useState(false); // 新增: 控制快捷方式视图的显示
  const [localRemovedQuickAccessIds, setLocalRemovedQuickAccessIds] = useState([]); // 本地保存被移除但仍显示在列表的笔记ID
  // 新增: 快捷方式的排序顺序
  const [quickAccessOrder, setQuickAccessOrder] = useState({});

  // 自动调整textarea高度的简单函数
  const adjustTextareaHeight = (e) => {
    const textarea = e ? e.target : textareaRef.current;
    if (!textarea) return;

    // 保存当前滚动位置
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // 如果内容为空，直接设置为最小高度
    if (textarea.value.length === 0) {
      textarea.style.height = "84px";
      window.scrollTo(0, scrollTop);
      return;
    }

    // 先重置高度以便正确获取内容高度
    textarea.style.height = "0px";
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
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  // 监听内容变化，确保任何情况下的内容变化都能调整高度
  useEffect(() => {
    if (textareaRef.current) {
      if (quickNoteContent.length === 0) {
        // 内容为空时，直接设置最小高度
        textareaRef.current.style.height = "84px";
      } else {
        // 有内容时自动调整
        adjustTextareaHeight();
      }
    }
  }, [quickNoteContent]);

  // 添加一个用于检查选中状态的函数
  const checkSelection = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      setHasSelectedText(start !== end);
    }
  };

  // 检查是否选中了多行文本
  const checkMultilineSelection = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      
      if (start !== end) {
        const selectedText = quickNoteContent.substring(start, end);
        setIsMultilineSelected(selectedText.includes("\n"));
      } else {
        setIsMultilineSelected(false);
      }
    }
  };

  // 使用定时器定期检查选择状态
  useEffect(() => {
    const interval = setInterval(() => {
      checkSelection();
      checkMultilineSelection();
    }, 100);
    return () => clearInterval(interval);
  }, [quickNoteContent]);

  // 组件挂载时只请求一次快捷方式排序
  useEffect(() => {
    if (window.electron) {
      window.electron.send("get-quick-access-order");
    }
  }, []);

  useEffect(() => {
    // 从主进程获取笔记数据
    if (window.electron) {
      window.electron.send("get-notes");

      // 监听从主进程返回的数据
      const removeNotesListener = window.electron.receive("notes-data", (data) => {
        // 确保所有笔记都有类型标识和收藏属性
        const notesWithTypes = data.map((note) => {
          let updatedNote = { ...note };

          // 确保有笔记类型
          if (!updatedNote.noteType) {
            updatedNote.noteType = NOTE_TYPES.STANDARD;
          }

          // 确保有收藏属性
          if (updatedNote.isFavorite === undefined) {
            updatedNote.isFavorite = false;
          }

          // 确保有置顶属性
          if (updatedNote.isPinned === undefined) {
            updatedNote.isPinned = false;
          }
          
          // 确保有快速访问属性
          if (updatedNote.isQuickAccess === undefined) {
            updatedNote.isQuickAccess = false;
          }

          return updatedNote;
        });

        // 调试：打印所有笔记的收藏状态
        console.log(
          "接收到的笔记数据:",
          notesWithTypes.map((n) => ({
            id: n.id,
            title: n.title,
            isFavorite: n.isFavorite,
            isPinned: n.isPinned,
            isQuickAccess: n.isQuickAccess
          }))
        );

        setNotes(notesWithTypes);
      });

      // 监听排序数据返回
      const quickAccessOrderListener = window.electron.receive("quick-access-order-data", (orderData) => {
        console.log("收到快捷方式排序数据:", orderData);
        if (orderData) {
          setQuickAccessOrder(orderData);
          // 强制一次侧边栏重新渲染
          const tempNotes = [...notes];
          setNotes(tempNotes);
        }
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
        if (quickAccessOrderListener) quickAccessOrderListener();
        if (newNoteListener) newNoteListener();
        if (exportMarkdownListener) exportMarkdownListener();
        if (importMarkdownListener) importMarkdownListener();
      };
    } else {
      console.error("electron对象不可用，无法与主进程通信");
    }
  }, [notes, sidebarSelectedNoteId, quickAccessOrder]);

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

  // 收藏/取消收藏笔记
  const toggleFavorite = (noteId) => {
    console.log("调用了toggleFavorite，笔记ID:", noteId);
    if (window.electron) {
      window.electron.send("toggle-favorite", noteId);
    }
  };

  // 置顶/取消置顶笔记
  const togglePin = (noteId) => {
    console.log("调用了togglePin，笔记ID:", noteId);
    if (window.electron) {
      window.electron.send("toggle-pin", noteId);
    }
  };
  
  // 添加/移除快速访问
  const toggleQuickAccess = (noteId) => {
    console.log("调用了toggleQuickAccess，笔记ID:", noteId);
    
    // 调试: 查看当前笔记的状态
    const currentNote = notes.find(note => note.id === noteId);
    console.log("当前笔记信息:", {
      id: currentNote?.id,
      title: currentNote?.title,
      isQuickAccess: currentNote?.isQuickAccess
    });
    
    if (window.electron) {
      console.log("准备发送toggle-quick-access消息");
      window.electron.send("toggle-quick-access", noteId);
      
      // 测试: 模拟延迟后查看notes状态
      setTimeout(() => {
        const updatedNote = notes.find(note => note.id === noteId);
        console.log("2秒后笔记状态:", {
          id: updatedNote?.id,
          title: updatedNote?.title,
          isQuickAccess: updatedNote?.isQuickAccess
        });
        
        console.log("快速访问笔记列表:", 
          notes.filter(note => note.isQuickAccess).map(n => ({
            id: n.id,
            title: n.title
          }))
        );
      }, 2000);
    } else {
      console.error("electron对象不可用，无法发送消息");
    }
  };

  // 处理快捷方式页面的移除按钮点击
  const handleQuickAccessRemove = (noteId) => {
    // 添加到本地移除列表
    setLocalRemovedQuickAccessIds(prev => [...prev, noteId]);
    // 更新后端数据
    toggleQuickAccess(noteId);
  };

  // 处理快捷方式页面的添加按钮点击
  const handleQuickAccessAdd = (noteId) => {
    // 从本地移除列表中删除
    setLocalRemovedQuickAccessIds(prev => prev.filter(id => id !== noteId));
    // 更新后端数据
    toggleQuickAccess(noteId);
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
        // 创建快速笔记
        const newNote = {
          id: uuidv4(),
          ...noteData,
          createdAt: currentDate,
          updatedAt: currentDate,
          comments: [],
          isFavorite: false, // 初始化收藏状态为false
          noteType: NOTE_TYPES.STANDARD, // 标记为大笔记
          isPinned: false, // 初始化置顶状态为false
          isQuickAccess: false, // 初始化快速访问状态为false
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

  // 处理拖拽排序快捷方式列表
  const handleQuickAccessReorder = (sourceIndex, destinationIndex) => {
    console.log("App组件处理快捷方式排序，从", sourceIndex, "移动到", destinationIndex);
    
    // 找出所有快捷方式笔记
    const quickAccessNotes = notes.filter(note => note.isQuickAccess === true);
    
    // 重新创建一个已排序的笔记数组 (先按照现有排序)
    const sortedNotes = [...quickAccessNotes].sort((a, b) => {
      const orderA = quickAccessOrder[a.id] !== undefined ? quickAccessOrder[a.id] : Number.MAX_SAFE_INTEGER;
      const orderB = quickAccessOrder[b.id] !== undefined ? quickAccessOrder[b.id] : Number.MAX_SAFE_INTEGER;
      
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // 重排序
    const reorderedNotes = [...sortedNotes];
    const [movedItem] = reorderedNotes.splice(sourceIndex, 1);
    reorderedNotes.splice(destinationIndex, 0, movedItem);
    
    // 创建新的排序对象
    const newOrder = {};
    reorderedNotes.forEach((note, index) => {
      newOrder[note.id] = index;
    });
    
    console.log("App组件新的排序对象:", newOrder);
    
    // 立即更新组件状态
    setQuickAccessOrder(newOrder);
    
    // 异步保存到存储
    setTimeout(() => {
      if (window.electron) {
        console.log("保存排序对象到存储:", newOrder);
        window.electron.send("update-quick-access-order", newOrder);
      }
    }, 0);
  };

  // 根据当前过滤器和搜索内容获取笔记
  const getFilteredNotes = () => {
    // 先按时间排序
    const sortedNotes = [...notes].sort((a, b) => {
      // 首先按置顶状态排序
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      // 如果都是置顶的，则按照置顶时间排序（如果有的话）
      if (a.isPinned && b.isPinned && a.pinnedAt && b.pinnedAt) {
        return new Date(b.pinnedAt) - new Date(a.pinnedAt);
      }
      
      // 对于快速访问的笔记特殊处理
      if (activeFilter === "quick-access") {
        // 使用快捷方式排序
        const orderA = quickAccessOrder[a.id] !== undefined ? quickAccessOrder[a.id] : Number.MAX_SAFE_INTEGER;
        const orderB = quickAccessOrder[b.id] !== undefined ? quickAccessOrder[b.id] : Number.MAX_SAFE_INTEGER;
        
        if (orderA !== orderB) {
          return orderA - orderB;
        }
      }

      // 如果都不是置顶的，或者没有置顶时间，则按创建时间排序
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    // 先进行类型过滤
    let filteredNotes = sortedNotes;
    if (activeFilter === NOTE_TYPES.FAVORITE) {
      // 收藏过滤
      filteredNotes = sortedNotes.filter((note) => note.isFavorite === true);
    } else if (activeFilter === "quick-access") {
      // 快速访问过滤
      filteredNotes = sortedNotes.filter((note) => note.isQuickAccess === true);
    } else if (activeFilter !== NOTE_TYPES.ALL) {
      // 其他类型过滤
      filteredNotes = sortedNotes.filter((note) => note.noteType === activeFilter);
    }

    // 如果没有搜索内容，直接返回类型过滤结果
    if (!searchText.trim()) {
      return filteredNotes;
    }

    // 根据搜索内容进一步过滤
    const searchLower = searchText.toLowerCase().trim();
    return filteredNotes.filter(
      (note) => note.title.toLowerCase().includes(searchLower) || note.content.toLowerCase().includes(searchLower) || (note.tags && note.tags.some((tag) => tag.toLowerCase().includes(searchLower)))
    );
  };

  // 判断是否显示主内容
  const showMainContent = !isEditing && sidebarSelectedNoteId === null && !isQuickAccessView;

  // 添加首页按钮的处理函数
  const handleHomeClick = () => {
    setSidebarSelectedNoteId(null);
    setSelectedNote(null);
    setIsEditing(false);
    setIsQuickAccessView(false); // 返回首页视图
  };

  // 添加收藏按钮的处理函数
  const handleFavoritesClick = () => {
    setSidebarSelectedNoteId(null);
    setSelectedNote(null);
    setIsEditing(false);
    setActiveFilter(NOTE_TYPES.FAVORITE);
  };

  // 添加快速访问按钮的处理函数
  const handleQuickAccessClick = () => {
    setSidebarSelectedNoteId(null);
    setSelectedNote(null);
    setIsEditing(false);
    setActiveFilter("quick-access");
    setIsQuickAccessView(true); // 设置显示快捷方式视图
  };

  // 添加快速创建笔记的函数
  const handleQuickNotePublish = () => {
    if (!quickNoteContent.trim()) return;

    const currentDate = new Date().toISOString();

    // 创建快速笔记
    const newNote = {
      id: uuidv4(),
      title: quickNoteContent.split("\n")[0].substring(0, 30) || "快速笔记",
      content: quickNoteContent,
      createdAt: currentDate,
      updatedAt: currentDate,
      tags: [],
      comments: [],
      isFavorite: false, // 初始化收藏状态为false
      noteType: NOTE_TYPES.QUICK, // 标记为快速笔记
      isPinned: false, // 初始化置顶状态为false
      isQuickAccess: true, // 快速笔记默认添加到快速访问
    };
    window.electron.send("add-note", newNote);
    setQuickNoteContent(""); // 清空输入框

    // 手动将textarea高度设回最小值
    if (textareaRef.current) {
      setTimeout(() => {
        textareaRef.current.style.height = "84px";
      }, 0);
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

      <Sidebar 
        notes={notes} 
        onSelectNote={selectNote} 
        onAddNote={addNote} 
        selectedNoteId={sidebarSelectedNoteId} 
        onHomeClick={handleHomeClick} 
        onFavoritesClick={handleFavoritesClick}
        onQuickAccessClick={handleQuickAccessClick}
        onQuickAccessReorder={handleQuickAccessReorder}
        quickAccessOrder={quickAccessOrder}
      />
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
                      <button className="note-btn" onClick={() => toggleFavorite(note.id)} data-tooltip={note.isFavorite ? "取消收藏" : "收藏笔记"}>
                        {note.isFavorite ? "取消收藏" : "收藏"}
                      </button>
                      <button className="note-btn" onClick={() => toggleQuickAccess(note.id)} data-tooltip={note.isQuickAccess ? "从快速访问移除" : "添加到快速访问"}>
                        {note.isQuickAccess ? "移除快速访问" : "添加到快速访问"}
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
        ) : isQuickAccessView ? (
          <div className="quick-access-view">
            <div className="quick-access-header">
              <h2>快捷方式列表 ({notes.filter(note => note.isQuickAccess).length})</h2>
            </div>
            <div className="quick-access-list">
              {notes
                .filter(note => note.isQuickAccess || localRemovedQuickAccessIds.includes(note.id))
                .map(note => {
                  const isRemovedLocally = localRemovedQuickAccessIds.includes(note.id);
                  return (
                    <div key={note.id} className="quick-access-item" onClick={() => selectNote(note)}>
                      <div className="item-icon">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16" 
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#666"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                      </div>
                      <div className="item-title">{note.title}</div>
                      <div className="item-date">
                        {new Date(note.updatedAt).toLocaleDateString("zh-CN")}
                      </div>
                      <div className="item-menu">
                        {isRemovedLocally ? (
                          <button 
                            className="add-btn"
                            onClick={(e) => {
                              e.stopPropagation(); // 阻止事件冒泡
                              handleQuickAccessAdd(note.id); // 调用添加回快捷方式函数
                            }}
                            title="添加到快捷方式"
                            style={{
                              background: "none",
                              border: "none",
                              borderRadius: "4px",
                              padding: "5px 8px",
                              color: "#888",
                              fontSize: "13px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              transition: "all 0.2s",
                            }}>
                            <FiPlusCircle size={18} style={{ strokeWidth: 2 }} />
                            <span style={{ marginLeft: "4px" }}>添加</span>
                          </button>
                        ) : (
                          <button 
                            className="remove-btn"
                            onClick={(e) => {
                              e.stopPropagation(); // 阻止事件冒泡
                              handleQuickAccessRemove(note.id); // 调用移除快捷方式函数
                            }}
                            title="移除快捷方式"
                            style={{
                              background: "none",
                              border: "none",
                              borderRadius: "4px",
                              padding: "5px 8px",
                              color: "#888",
                              fontSize: "13px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              transition: "all 0.2s",
                            }}>
                            <FiXCircle size={18} style={{ strokeWidth: 2 }} />
                            <span style={{ marginLeft: "4px" }}>移除</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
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
                        e.target.style.height = "84px";
                      } else {
                        adjustTextareaHeight(e);
                      }
                    }}
                    onSelect={(e) => {
                      // 检测是否有文本被选中
                      const start = e.target.selectionStart;
                      const end = e.target.selectionEnd;
                      setHasSelectedText(start !== end);
                      
                      // 检查是否选中了多行文本
                      if (start !== end) {
                        const selectedText = quickNoteContent.substring(start, end);
                        setIsMultilineSelected(selectedText.includes("\n"));
                      }
                    }}
                    onMouseUp={() => {
                      checkSelection();
                      checkMultilineSelection();
                    }}
                    onMouseDown={() => {
                      checkSelection();
                      checkMultilineSelection();
                    }}
                    onKeyUp={() => {
                      checkSelection();
                      checkMultilineSelection();
                    }}
                    onKeyDown={() => {
                      checkSelection();
                      checkMultilineSelection();
                    }}
                    onClick={() => {
                      checkSelection();
                      checkMultilineSelection();
                    }}
                    onFocus={() => {
                      setInputFocused(true);
                      checkSelection();
                    }}
                    onBlur={() => {
                      setInputFocused(false);
                      // 不立即清除选中状态，给按钮点击一些时间
                      setTimeout(() => {
                        if (!document.activeElement.classList.contains('tool-btn')) {
                          setHasSelectedText(false);
                        }
                      }, 100);
                    }}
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
                    }}></textarea>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}>
                  <div
                    className="note-tools"
                    style={{
                      display: "flex",
                      gap: "8px",
                    }}>
                    {/* 添加标签按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const tagText = prompt("请输入标签，多个标签用逗号分隔");
                        if (tagText) {
                          const tags = tagText
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter((tag) => tag);
                          const tagString = tags.map((tag) => `#${tag}`).join(" ");
                          setQuickNoteContent((prev) => `${prev}${prev ? " " : ""}${tagString}`);
                        }
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="添加标签">
                      <span>🏷️</span>
                    </button>

                    {/* H1按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const headingMarks = "# ";
                        const textareaEl = textareaRef.current;
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const beforeText = text.substring(0, start);
                        const selectedText = text.substring(start, end);
                        const afterText = text.substring(end);

                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

                        setQuickNoteContent(newText);

                        // 将光标移至插入内容后
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                        }, 0);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="一级标题">
                      <span>H1</span>
                    </button>

                    {/* H2按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const headingMarks = "## ";
                        const textareaEl = textareaRef.current;
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const beforeText = text.substring(0, start);
                        const selectedText = text.substring(start, end);
                        const afterText = text.substring(end);

                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

                        setQuickNoteContent(newText);

                        // 将光标移至插入内容后
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                        }, 0);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="二级标题">
                      <span>H2</span>
                    </button>

                    {/* H3按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const headingMarks = "### ";
                        const textareaEl = textareaRef.current;
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const beforeText = text.substring(0, start);
                        const selectedText = text.substring(start, end);
                        const afterText = text.substring(end);

                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

                        setQuickNoteContent(newText);

                        // 将光标移至插入内容后
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                        }, 0);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="三级标题">
                      <span>H3</span>
                    </button>

                    {/* H4按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const headingMarks = "#### ";
                        const textareaEl = textareaRef.current;
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const beforeText = text.substring(0, start);
                        const selectedText = text.substring(start, end);
                        const afterText = text.substring(end);

                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

                        setQuickNoteContent(newText);

                        // 将光标移至插入内容后
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                        }, 0);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="四级标题">
                      <span>H4</span>
                    </button>

                    {/* 代码块按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        if (!textareaEl) return;
                        
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const selectedText = text.substring(start, end);
                        const beforeText = text.substring(0, start);
                        const afterText = text.substring(end);
                        
                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + "```\n" + selectedText + "\n```" + afterText;
                        
                        setQuickNoteContent(newText);
                        
                        // 将光标移至代码块中间
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + 4 + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                          adjustTextareaHeight();
                        }, 10);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="代码块">
                      <span>{"</>"}</span>
                    </button>
                    
                    {/* 待办事项按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        if (!textareaEl) return;
                        
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const selectedText = text.substring(start, end);
                        const beforeText = text.substring(0, start);
                        const afterText = text.substring(end);
                        
                        // 添加待办事项格式
                        let newText;
                        // 如果有选中文本，将选中的文本作为待办事项的内容
                        if (selectedText.trim()) {
                          // 检查是否是行首，如果不是，添加换行符
                          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                          
                          // 支持多行待办事项，每行前面添加- [ ] 
                          const todoText = selectedText
                            .split("\n")
                            .map(line => line.trim() ? `- [ ] ${line}` : line)
                            .join("\n");
                          
                          newText = beforeText + (needNewLine ? "\n" : "") + todoText + afterText;
                        } else {
                          // 没有选中文本，添加一个空的待办事项
                          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                          newText = beforeText + (needNewLine ? "\n" : "") + "- [ ] " + afterText;
                        }
                        
                        setQuickNoteContent(newText);
                        
                        // 将光标移至合适的位置
                        setTimeout(() => {
                          textareaEl.focus();
                          let newPosition;
                          
                          if (selectedText.trim()) {
                            // 如果有选中的文本，将光标移至最后
                            const todoTextLength = selectedText
                              .split("\n")
                              .map(line => line.trim() ? line.length + 6 : line.length)
                              .reduce((total, len) => total + len, 0);
                            
                            newPosition = beforeText.length + (beforeText.length > 0 && !beforeText.endsWith("\n") ? 1 : 0) + todoTextLength;
                          } else {
                            // 如果没有选中的文本，将光标移至待办事项的文本位置
                            newPosition = beforeText.length + (beforeText.length > 0 && !beforeText.endsWith("\n") ? 1 : 0) + 6;
                          }
                          
                          textareaEl.setSelectionRange(newPosition, newPosition);
                          adjustTextareaHeight();
                        }, 10);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "20px", // 增大字体
                        fontWeight: "bold", // 加粗字体
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="待办事项">
                      <span style={{ 
                        display: "inline-block", 
                        transform: "scale(1.2)", // 放大图标
                        marginTop: "-2px" // 微调位置
                      }}>☐</span>
                    </button>
                    
                    {/* 加粗按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        if (!textareaEl) return;
                        
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        
                        // 确保有选中的文本
                        if (start !== end) {
                          const selectedText = text.substring(start, end);
                          const beforeText = text.substring(0, start);
                          const afterText = text.substring(end);
                          
                          const newText = beforeText + "**" + selectedText + "**" + afterText;
                          setQuickNoteContent(newText);
                          
                          // 聚焦回文本区域并设置光标位置
                          setTimeout(() => {
                            textareaEl.focus();
                            const newPosition = start + selectedText.length + 4;
                            textareaEl.setSelectionRange(newPosition, newPosition);
                            adjustTextareaHeight();
                          }, 10);
                        }
                      }}
                      disabled={!hasSelectedText}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: hasSelectedText ? "#666" : "#ccc",
                        border: "none",
                        borderRadius: "6px",
                        cursor: hasSelectedText ? "pointer" : "not-allowed",
                        fontSize: "16px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: hasSelectedText ? 1 : 0.6,
                      }}
                      title="加粗">
                      <span>B</span>
                    </button>

                    {/* 斜体按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        if (!textareaEl) return;
                        
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        
                        // 确保有选中的文本
                        if (start !== end) {
                          const selectedText = text.substring(start, end);
                          const beforeText = text.substring(0, start);
                          const afterText = text.substring(end);
                          
                          const newText = beforeText + "_" + selectedText + "_" + afterText;
                          setQuickNoteContent(newText);
                          
                          // 聚焦回文本区域并设置光标位置
                          setTimeout(() => {
                            textareaEl.focus();
                            const newPosition = start + selectedText.length + 2;
                            textareaEl.setSelectionRange(newPosition, newPosition);
                            adjustTextareaHeight();
                          }, 10);
                        }
                      }}
                      disabled={!hasSelectedText}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: hasSelectedText ? "#666" : "#ccc",
                        border: "none",
                        borderRadius: "6px",
                        cursor: hasSelectedText ? "pointer" : "not-allowed",
                        fontSize: "16px",
                        fontStyle: "italic",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: hasSelectedText ? 1 : 0.6,
                      }}
                      title="斜体">
                      <span>I</span>
                    </button>

                    {/* 行内代码按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        if (!textareaEl) return;
                        
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        
                        // 选中文本的情况
                        if (start !== end) {
                          const selectedText = text.substring(start, end);
                          
                          // 如果选中文本包含换行符，不做任何操作
                          if (selectedText.includes("\n")) return;
                          
                          const beforeText = text.substring(0, start);
                          const afterText = text.substring(end);
                          
                          const newText = beforeText + "`" + selectedText + "`" + afterText;
                          setQuickNoteContent(newText);
                          
                          // 聚焦回文本区域并设置光标位置
                          setTimeout(() => {
                            textareaEl.focus();
                            const newPosition = start + selectedText.length + 2;
                            textareaEl.setSelectionRange(newPosition, newPosition);
                            adjustTextareaHeight();
                          }, 10);
                        } else {
                          // 未选中文本的情况，在光标位置插入``
                          const beforeText = text.substring(0, start);
                          const afterText = text.substring(end);
                          
                          const newText = beforeText + "``" + afterText;
                          setQuickNoteContent(newText);
                          
                          // 将光标移至``中间
                          setTimeout(() => {
                            textareaEl.focus();
                            const newPosition = start + 1;
                            textareaEl.setSelectionRange(newPosition, newPosition);
                            adjustTextareaHeight();
                          }, 10);
                        }
                      }}
                      disabled={isMultilineSelected}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: isMultilineSelected ? "#ccc" : "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: isMultilineSelected ? "not-allowed" : "pointer",
                        fontSize: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: isMultilineSelected ? 0.6 : 1,
                      }}
                      title={isMultilineSelected ? "多行文本不能设置为行内代码" : "行内代码"}>
                      <span>{"``"}</span>
                    </button>

                    {/* 引用按钮 */}
                    <button
                      className="tool-btn"
                      onClick={() => {
                        const textareaEl = textareaRef.current;
                        const start = textareaEl.selectionStart;
                        const end = textareaEl.selectionEnd;
                        const text = quickNoteContent;
                        const selectedText = text.substring(start, end);
                        const beforeText = text.substring(0, start);
                        const afterText = text.substring(end);

                        // 检查是否是行首，如果不是，添加换行符
                        const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
                        const newText = beforeText + (needNewLine ? "\n" : "") + "> " + selectedText + afterText;

                        setQuickNoteContent(newText);

                        // 将光标移至引用内容后
                        setTimeout(() => {
                          const newPosition = beforeText.length + (needNewLine ? 1 : 0) + 2 + selectedText.length;
                          textareaEl.focus();
                          textareaEl.setSelectionRange(newPosition, newPosition);
                        }, 0);
                      }}
                      style={{
                        padding: "5px",
                        width: "30px",
                        height: "30px",
                        backgroundColor: "#f5f5f5",
                        color: "#666",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      title="引用">
                      <span>{'>'}</span>
                    </button>
                  </div>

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
                    快速笔记
                  </button>
                </div>
              </div>
            </div>
            {/* 添加笔记过滤导航栏 */}
            <div
              className="note-filter-tabs"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #eaeaea",
                marginBottom: "20px",
                padding: "0 0 10px 0",
              }}>
              <div
                className="filter-buttons"
                style={{
                  display: "flex",
                }}>
                <button
                  className={`filter-tab ${activeFilter === NOTE_TYPES.ALL ? "active" : ""}`}
                  onClick={() => setActiveFilter(NOTE_TYPES.ALL)}
                  style={{
                    padding: "8px 16px",
                    marginRight: "12px",
                    border: "none",
                    borderRadius: "16px",
                    backgroundColor: activeFilter === NOTE_TYPES.ALL ? "#ff8140" : "#f5f5f5",
                    color: activeFilter === NOTE_TYPES.ALL ? "#fff" : "#666",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}>
                  全部
                </button>
                <button
                  className={`filter-tab ${activeFilter === NOTE_TYPES.QUICK ? "active" : ""}`}
                  onClick={() => setActiveFilter(NOTE_TYPES.QUICK)}
                  style={{
                    padding: "8px 16px",
                    marginRight: "12px",
                    border: "none",
                    borderRadius: "16px",
                    backgroundColor: activeFilter === NOTE_TYPES.QUICK ? "#ff8140" : "#f5f5f5",
                    color: activeFilter === NOTE_TYPES.QUICK ? "#fff" : "#666",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}>
                  快速笔记
                </button>
                <button
                  className={`filter-tab ${activeFilter === NOTE_TYPES.FAVORITE ? "active" : ""}`}
                  onClick={() => setActiveFilter(NOTE_TYPES.FAVORITE)}
                  style={{
                    padding: "8px 16px",
                    marginRight: "12px",
                    border: "none",
                    borderRadius: "16px",
                    backgroundColor: activeFilter === NOTE_TYPES.FAVORITE ? "#ff8140" : "#f5f5f5",
                    color: activeFilter === NOTE_TYPES.FAVORITE ? "#fff" : "#666",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}>
                  收藏
                </button>
                <button
                  className={`filter-tab ${activeFilter === NOTE_TYPES.STANDARD ? "active" : ""}`}
                  onClick={() => setActiveFilter(NOTE_TYPES.STANDARD)}
                  style={{
                    padding: "8px 16px",
                    marginRight: "12px",
                    border: "none",
                    borderRadius: "16px",
                    backgroundColor: activeFilter === NOTE_TYPES.STANDARD ? "#ff8140" : "#f5f5f5",
                    color: activeFilter === NOTE_TYPES.STANDARD ? "#fff" : "#666",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}>
                  大笔记
                </button>
              </div>

              {/* 搜索框 */}
              <div
                className="search-container"
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}>
                <div
                  style={{
                    position: "absolute",
                    left: "10px",
                    color: "#999",
                    display: "flex",
                    alignItems: "center",
                  }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="搜索笔记内容..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  style={{
                    width: "240px",
                    padding: "8px 8px 8px 32px",
                    fontSize: "14px",
                    border: isSearchFocused ? "1px solid #ff8140" : "1px solid #e0e0e0",
                    borderRadius: "16px",
                    backgroundColor: "#f9f9f9",
                    outline: "none",
                    transition: "all 0.2s ease",
                  }}
                />
                {searchText && (
                  <button
                    onClick={() => setSearchText("")}
                    style={{
                      position: "absolute",
                      right: "10px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#999",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0",
                    }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* 笔记列表或空结果提示 */}
            {getFilteredNotes().length > 0 ? (
              <NoteList 
                notes={getFilteredNotes()} 
                onEdit={editNote} 
                onDelete={deleteNote} 
                onAddComment={addComment} 
                onToggleFavorite={toggleFavorite} 
                onTogglePin={togglePin} 
                onToggleQuickAccess={toggleQuickAccess} 
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "60px 0",
                  color: "#666",
                  backgroundColor: "#f9f9f9",
                  borderRadius: "8px",
                  margin: "30px 0",
                }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="#ccc" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                </svg>
                <h3 style={{ marginTop: "20px", fontSize: "18px" }}>{searchText ? "没有找到匹配的笔记" : "当前分类下没有笔记"}</h3>
                <p style={{ fontSize: "14px", color: "#999", margin: "10px 0 0 0" }}>{searchText ? "请尝试使用其他关键词" : "创建一个新的笔记吧"}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default App;
