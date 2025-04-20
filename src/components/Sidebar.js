import React, { useState, useEffect } from "react";

const Sidebar = ({ notes, onAddNote, onHomeClick, onFavoritesClick, onQuickAccessClick, onSelectNote, selectedNoteId }) => {
  // 过滤快速访问的笔记
  const quickAccessNotes = notes.filter((note) => note.isQuickAccess === true);
  // 控制快捷方式折叠状态
  const [isQuickAccessExpanded, setIsQuickAccessExpanded] = useState(true);

  // 应用主题色 - 浅红色
  const themeColor = "#ff8140";
  
  // 添加调试日志
  useEffect(() => {
    console.log("Sidebar接收到的notes数量:", notes.length);
    console.log("过滤后的quickAccessNotes数量:", quickAccessNotes.length);
    if (quickAccessNotes.length > 0) {
      console.log("快捷方式笔记列表:", 
        quickAccessNotes.map(note => ({
          id: note.id,
          title: note.title,
          isQuickAccess: note.isQuickAccess
        }))
      );
    }
  }, [notes, quickAccessNotes]);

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
        stroke={isSelected ? themeColor : "#666"}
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
          className="sidebar-btn home-btn"
          onClick={onHomeClick}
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
          }}>
          首 页
        </button>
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

      {/* 快捷方式区域 */}
      <div className="sidebar-section">
        <div
          className="sidebar-section-header"
          onClick={() => setIsQuickAccessExpanded(!isQuickAccessExpanded)}
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            marginBottom: "8px",
            marginTop: "20px",
            paddingLeft: "20px", // 增加左侧内边距
            position: "relative", // 为了绝对定位箭头
          }}>
          {/* 箭头图标 - 调整为左侧 */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              transform: isQuickAccessExpanded ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
              position: "absolute", 
              left: "6px", // 放置在最左侧
              top: "5px",
            }}>
            <path d="M9 6l6 6-6 6" stroke="#888" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          
          {/* 星形图标 - 改为轮廓样式，更接近图片 */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#666"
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
              color: "#666",
              userSelect: "none",
            }}>
            快捷方式
          </span>
        </div>

        {isQuickAccessExpanded && quickAccessNotes.length > 0 && (
          <div className="note-list" style={{ 
            padding: "0", // 移除左右内边距，让选中元素可以横跨整个侧边栏
          }}>
            {quickAccessNotes.map((note) => {
              const isSelected = selectedNoteId === note.id;
              return (
                <div
                  key={note.id}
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
                    backgroundColor: isSelected ? "#ebebeb" : "transparent", // 使用更浅的灰色背景
                    transition: "background-color 0.2s ease",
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
