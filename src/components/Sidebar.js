import React, { useState, useEffect, useCallback, useMemo } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const Sidebar = ({ notes, onAddNote, onHomeClick, onFavoritesClick, onQuickAccessClick, onSelectNote, selectedNoteId, onQuickAccessReorder, quickAccessOrder = {}, notebooks = [], selectedNotebookId, onSelectNotebook, onAddNotebook, onNotebookReorder, renameNotebook, deleteNotebook, onNotebookTitleClick }) => {
  // 过滤快速访问的笔记
  const quickAccessNotesUnordered = notes.filter((note) => note.isQuickAccess === true);
  
  // 使用useMemo优化排序，避免不必要的重复计算
  const orderedQuickAccessNotes = useMemo(() => {
    console.log("重新计算快捷方式排序，笔记数:", quickAccessNotesUnordered.length);
    console.log("当前排序对象:", quickAccessOrder);
    
    // 根据排序对象排序快捷方式笔记
    return [...quickAccessNotesUnordered].sort((a, b) => {
      const orderA = quickAccessOrder[a.id] !== undefined ? quickAccessOrder[a.id] : Number.MAX_SAFE_INTEGER;
      const orderB = quickAccessOrder[b.id] !== undefined ? quickAccessOrder[b.id] : Number.MAX_SAFE_INTEGER;
      
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      
      // 如果没有排序顺序或者顺序相同，则按照创建时间排序
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [quickAccessNotesUnordered, quickAccessOrder]);
  
  // 控制快捷方式折叠状态
  const [isQuickAccessExpanded, setIsQuickAccessExpanded] = useState(true);
  // 添加状态控制快捷方式标题是否被选中
  const [isQuickAccessTitleSelected, setIsQuickAccessTitleSelected] = useState(false);
  // 添加本地拖拽状态，避免依赖父组件更新
  const [localOrder, setLocalOrder] = useState(null);
  // 新增首页选中状态
  const [isHomeSelected, setIsHomeSelected] = useState(true);
  // 添加"笔记本"折叠状态
  const [isNotebookExpanded, setIsNotebookExpanded] = useState(true);
  // 添加"笔记本"栏目选中状态
  const [isNotebookTitleSelected, setIsNotebookTitleSelected] = useState(false);
  // 新增"快速笔记本"选中状态
  const [isQuickNotebookSelected, setIsQuickNotebookSelected] = useState(false);

  // 应用主题色 - 浅红色
  const themeColor = "#ff8140";
  const defaultColor = "#333";
  const defaultIconColor = "#666";
  
  // 处理拖拽结束事件
  const handleDragEnd = useCallback((result) => {
    // 如果没有目标或者拖到列表外，则不做任何处理
    if (!result.destination) {
      console.log("拖拽被取消或无有效目标");
      return;
    }
    
    // 如果源位置和目标位置相同，也不做处理
    if (result.destination.index === result.source.index) {
      console.log("源位置和目标位置相同，无需排序");
      return;
    }
    
    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;
    
    console.log(`拖拽操作：从位置 ${sourceIndex} 移动到位置 ${destinationIndex}`);
    
    // 计算新的排序顺序对象
    const newOrder = {};
    const reorderedList = [...orderedQuickAccessNotes];
    const [removed] = reorderedList.splice(sourceIndex, 1);
    reorderedList.splice(destinationIndex, 0, removed);

    reorderedList.forEach((note, index) => {
      newOrder[note.id] = index;
    });
    
    // 设置本地排序状态，在父组件更新前保持视觉连续性
    setLocalOrder(newOrder);
    
    // 通知父组件更新持久化存储
    onQuickAccessReorder(sourceIndex, destinationIndex);
  }, [orderedQuickAccessNotes, onQuickAccessReorder]);

  // 合并本地顺序和props传入的顺序
  const effectiveOrder = useMemo(() => {
    return localOrder || quickAccessOrder;
  }, [localOrder, quickAccessOrder]);

  // 当父组件更新后，清除本地排序状态
  useEffect(() => {
    if (localOrder) {
      setLocalOrder(null);
    }
  }, [quickAccessOrder]);

  // 获取笔记图标（基于笔记标题和选中状态）
  const getNoteIcon = (noteTitle, isSelected) => {
    // 统一使用文档图标，与图片一致
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16" 
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={isSelected ? themeColor : defaultIconColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ marginRight: "8px" }}
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
      </svg>
    );
  };

  // 当选择某个笔记时重置快捷方式标题的选中状态
  useEffect(() => {
    if (selectedNoteId) {
      setIsQuickAccessTitleSelected(false);
    }
  }, [selectedNoteId]);

  // 使用useMemo优化渲染列表，提高性能
  const quickAccessList = useMemo(() => {
    // 根据本地状态或props排序
    const notesToRender = [...orderedQuickAccessNotes];
    
    if (localOrder) {
      notesToRender.sort((a, b) => {
        const orderA = localOrder[a.id] !== undefined ? localOrder[a.id] : Number.MAX_SAFE_INTEGER;
        const orderB = localOrder[b.id] !== undefined ? localOrder[b.id] : Number.MAX_SAFE_INTEGER;
        return orderA - orderB;
      });
    }
    
    return notesToRender;
  }, [orderedQuickAccessNotes, localOrder]);

  // 当选择首页时，重置其他选中状态
  const handleHomeClick = useCallback(() => {
    setIsHomeSelected(true);
    setIsQuickAccessTitleSelected(false);
    onHomeClick();
    setIsNotebookTitleSelected(false);
    setSelectedNotebookId(null);
  }, [onHomeClick]);

  // 当选择快捷方式或笔记时，取消首页选中
  useEffect(() => {
    if (isQuickAccessTitleSelected || selectedNoteId) {
      setIsHomeSelected(false);
    }
  }, [isQuickAccessTitleSelected, selectedNoteId]);

  // 笔记本拖拽排序处理
  const handleNotebookDragEnd = (result) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;
    onNotebookReorder(result.source.index, result.destination.index);
  };

  return (
    <div
      className="sidebar"
      style={{
        backgroundColor: "#f5f5f5", // 更白的背景色
        width: "240px",
        height: "100vh",
        padding: "10px 0 0 0", // 调整内边距以匹配图片
        overflowY: "auto",
        boxShadow: "0 0 10px rgba(0, 0, 0, 0.05)",
      }}>
      <div
        className="sidebar-buttons"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "0px",
          marginBottom: "10px",
          padding: "0 20px", // 增加左右内边距
        }}>
        <button 
          className="sidebar-btn add-note-btn"
          onClick={onAddNote}
          style={{
            backgroundColor: themeColor,
            color: "white",
            width: "100%",
            padding: "12px 15px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "all 0.2s ease",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            marginTop: "10px", // 增加顶部间距
          }}>
          新建笔记
        </button>
      </div>

      {/* 首页区域 */}
      <div className="sidebar-section">
        <div
          className="sidebar-section-header"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            marginBottom: "20px",
            marginTop: "10px",
            paddingLeft: "20px",
            position: "relative",
            backgroundColor: isHomeSelected ? "#f0f0f0" : "transparent",
            borderRadius: "6px",
            transition: "all 0.2s ease",
          }}
          onClick={handleHomeClick}
        >
          {/* 首页图标 */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            stroke={isHomeSelected ? themeColor : defaultIconColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: "6px", display: "block" }}>
            <path d="M6 13 Q6 12 7 11 L14 5 L21 11 Q22 12 22 13 V20 Q22 21 21 21 H7 Q6 21 6 20 Z" />
          </svg>
          <span
            style={{
              fontSize: "14px",
              color: isHomeSelected ? themeColor : defaultColor,
              fontWeight: isHomeSelected ? "700" : "400",
              userSelect: "none",
            }}>
            首页
          </span>
        </div>

        {/* 快捷方式区域 */}
        <div
          className="sidebar-section-header"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            marginBottom: "8px",
            marginTop: "10px",
            paddingLeft: "20px",
            position: "relative",
          }}>
          {/* 折叠/展开箭头图标 */}
          <div 
            style={{
              position: "absolute",
              left: "0", 
              top: "50%",
              transform: "translateY(-50%)",
              width: "24px",
              height: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={(e) => {
              e.stopPropagation();
              setIsQuickAccessExpanded(!isQuickAccessExpanded);
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                transform: isQuickAccessExpanded ? "rotate(90deg)" : "rotate(0deg)",
                transition: "transform 0.2s ease",
              }}
            >
              <path d="M9 6l6 6-6 6" stroke="#888" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          {/* 星形图标和文本 - 点击后显示所有快捷方式笔记 */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              setIsQuickAccessTitleSelected(true);
              onQuickAccessClick();
              setIsNotebookTitleSelected(false);
              setSelectedNotebookId(null);
            }}
            style={{ 
              display: "flex", 
              alignItems: "center", 
              cursor: "pointer",
              backgroundColor: isQuickAccessTitleSelected ? "#f0f0f0" : "transparent",
              padding: "8px 15px 8px 15px",
              borderRadius: "6px",
              marginLeft: "-15px",
              width: "calc(100% - 10px)",
              transition: "all 0.2s ease",
            }}>
            {/* 五角星图标 */}  
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isQuickAccessTitleSelected ? themeColor : defaultIconColor}
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ marginRight: "6px" }}>
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            {/* 快捷方式文本 */}
            <span
              style={{
                fontSize: "14px",
                color: isQuickAccessTitleSelected ? themeColor : defaultColor,
                fontWeight: isQuickAccessTitleSelected ? "700" : "400",
                userSelect: "none",
              }}>
              快捷方式 ({quickAccessList.length})
            </span>
          </div>
        </div>

        {/* 快速笔记本栏目 */}
        <div
          className="sidebar-section-header"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            marginBottom: "8px",
            marginTop: "0px",
            paddingLeft: "20px",
            fontWeight: "500",
            fontSize: "14px",
            color: isQuickNotebookSelected ? themeColor : defaultColor,
            borderRadius: "6px",
            backgroundColor: isQuickNotebookSelected ? "#f0f0f0" : "transparent",
            transition: "all 0.2s ease"
          }}
          onClick={() => {
            setIsQuickNotebookSelected(true);
            setIsHomeSelected(false);
            setIsQuickAccessTitleSelected(false);
            setIsNotebookTitleSelected(false);
            if (typeof onQuickNotebookClick === 'function') onQuickNotebookClick();
          }}
        >
          {/* 快速笔记本icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isQuickNotebookSelected ? themeColor : defaultIconColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: "6px" }}
          >
            <rect x="3" y="4" width="18" height="16" rx="2"/>
            <path d="M7 4v16" />
            <path d="M16 8h2" />
            <circle cx="17" cy="17" r="2" />
          </svg>
          <span style={{ flex: 1, color: isQuickNotebookSelected ? themeColor : defaultColor, fontWeight: isQuickNotebookSelected ? '700' : '400' }}>快速笔记本</span>
        </div>

        {isQuickAccessExpanded && quickAccessList.length > 0 && (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="quick-access-list">
              {(provided) => (
                <div 
                  className="note-list" 
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  style={{ 
                    padding: "0", // 移除左右内边距，让选中元素可以横跨整个侧边栏
                  }}
                >
                  {quickAccessList.map((note, index) => {
                    const isSelected = selectedNoteId === note.id;
                    return (
                      <Draggable key={note.id} draggableId={note.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`note-item ${isSelected ? "selected" : ""}`}
                            onClick={() => onSelectNote(note)}
                            style={{
                              padding: "8px 0", // 移除左右内边距
                              paddingLeft: "40px", // 单独设置左内边距，保持图标位置
                              margin: "5px 0",
                              display: "flex",
                              alignItems: "center",
                              cursor: "pointer",
                              width: "100%", // 确保宽度占满
                              backgroundColor: snapshot.isDragging ? "#f0f0f0" : isSelected ? "#ebebeb" : "transparent", // 拖动时使用更浅的灰色背景
                              transition: "background-color 0.2s ease",
                              ...provided.draggableProps.style,
                            }}>
                            {getNoteIcon(note.title, isSelected)}
                            <div
                              className="note-item-title"
                              style={{
                                fontSize: "14px",
                                fontWeight: "400",
                                color: isSelected ? themeColor : "#333",
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                                flex: "1",
                                paddingRight: "20px", // 右侧内边距
                                userSelect: "none", // 防止文本被选中
                              }}>
                              {note.title}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>

      {/* 笔记本栏目 */}
      <div
        className="sidebar-section-header"
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "8px",
          marginTop: "0px",
          fontWeight: "500",
          fontSize: "14px",
          color: isNotebookTitleSelected ? themeColor : defaultColor
        }}
        onClick={() => {
          setIsNotebookTitleSelected(true);
          setIsHomeSelected(false);
          setIsQuickAccessTitleSelected(false);
          if (typeof onNotebookTitleClick === 'function') onNotebookTitleClick();
        }}
      >
        {/* 折叠/展开箭头图标 */}
        <div
          style={{
            marginRight: "6px",
            cursor: "pointer",
            width: "18px",
            height: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
          onClick={e => { e.stopPropagation(); setIsNotebookExpanded(!isNotebookExpanded); }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              transform: isNotebookExpanded ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease"
            }}
          >
            <path d="M9 6l6 6-6 6" stroke="#888" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {/* 书本/笔记本图标，与快捷方式icon对齐 */}
        <div style={{ width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '6px' }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isNotebookTitleSelected ? themeColor : defaultIconColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2"/>
            <path d="M7 4v16" />
            <path d="M16 8h2" />
          </svg>
        </div>
        <span style={{ flex: 1, color: isNotebookTitleSelected ? themeColor : defaultColor, fontWeight: isNotebookTitleSelected ? '700' : '400' }}>笔记本</span>
        <button
          style={{
            background: "none",
            border: "none",
            color: "#ff8140",
            cursor: "pointer",
            fontSize: "18px",
            padding: "0 6px"
          }}
          title="新建笔记本"
          onClick={onAddNotebook}
        >＋</button>
      </div>
      {isNotebookExpanded && (
        <DragDropContext onDragEnd={handleNotebookDragEnd}>
          <Droppable droppableId="notebook-list">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                {notebooks.sort((a, b) => a.order - b.order).map((notebook, idx) => (
                  <Draggable key={notebook.id} draggableId={notebook.id} index={idx}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`notebook-item${selectedNotebookId === notebook.id ? " selected" : ""}`}
                        onClick={() => {
                          onSelectNotebook(notebook.id);
                          setIsNotebookTitleSelected(false);
                        }}
                        style={{
                          padding: "8px 0 8px 40px",
                          margin: "5px 0",
                          background: selectedNotebookId === notebook.id ? "#f0f0f0" : "transparent",
                          color: selectedNotebookId === notebook.id ? themeColor : defaultColor,
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: selectedNotebookId === notebook.id ? '700' : '400',
                          userSelect: "none",
                          display: 'flex',
                          alignItems: 'center',
                          ...provided.draggableProps.style
                        }}
                      >
                        {/* icon+名字包裹 */}
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={selectedNotebookId === notebook.id ? themeColor : defaultIconColor}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="4" width="18" height="16" rx="2"/>
                            <path d="M7 4v16" />
                            <path d="M16 8h2" />
                          </svg>
                          <span style={{ marginLeft: 4, color: selectedNotebookId === notebook.id ? themeColor : defaultColor, fontWeight: selectedNotebookId === notebook.id ? '700' : '400' }}>{notebook.name}</span>
                        </span>
                        {/* 右侧按钮 */}
                        <span style={{marginLeft: 'auto', display: 'flex', alignItems: 'center'}}>
                          {notebook.id !== 'default' && (
                            <button
                              style={{border: 'none', background: 'none', color: '#e55', cursor: 'pointer', fontSize: '15px'}}
                              title='删除'
                              onClick={e => { e.stopPropagation(); deleteNotebook(notebook.id); }}
                            >🗑️</button>
                          )}
                        </span>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
};

export default Sidebar; 
