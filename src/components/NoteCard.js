import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { v4 as uuidv4 } from "uuid";

// 笔记类型常量
const NOTE_TYPES = {
  ALL: "all",
  STANDARD: "standard", // 大笔记
  QUICK: "quick", // 快速笔记
  FAVORITE: "favorite", // 收藏笔记
};

const NoteCard = ({ note, onEdit, onDelete, onAddComment, onToggleFavorite, onTogglePin, onToggleQuickAccess }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeButtons, setActiveButtons] = useState({
    share: false,
    comment: false,
    edit: false,
  });
  const [commentFocused, setCommentFocused] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const commentTextareaRef = useRef(null);
  const [menuPosition, setMenuPosition] = useState("bottom");

  // 自动调整评论输入框高度
  const adjustCommentTextareaHeight = (e) => {
    const textarea = e ? e.target : commentTextareaRef.current;
    if (!textarea) return;

    // 保存当前滚动位置
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // 如果内容为空，直接设置为最小高度
    if (textarea.value.length === 0) {
      textarea.style.height = "60px";
      window.scrollTo(0, scrollTop);
      return;
    }

    // 先重置高度以便正确获取内容高度
    textarea.style.height = "0px";
    const scrollHeight = textarea.scrollHeight;

    // 设置高度，在最小值和最大值之间(10行高度约280px)
    const newHeight = Math.min(Math.max(scrollHeight, 60), 280);
    textarea.style.height = `${newHeight}px`;

    // 恢复滚动位置
    window.scrollTo(0, scrollTop);
  };

  // 监听评论内容变化
  useEffect(() => {
    if (commentTextareaRef.current && showComments) {
      adjustCommentTextareaHeight();
    }
  }, [commentText, showComments]);

  // 当评论区显示时调整输入框
  useEffect(() => {
    if (showComments && commentTextareaRef.current) {
      setTimeout(() => {
        adjustCommentTextareaHeight();
      }, 0);
    }
  }, [showComments]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(note.id, commentText);
      setCommentText("");
      // 清空后重置高度
      if (commentTextareaRef.current) {
        commentTextareaRef.current.style.height = "60px";
      }
    }
  };

  // 处理收藏功能
  const handleFavorite = () => {
    console.log("笔记卡片中点击了收藏按钮，笔记ID:", note.id, "当前收藏状态:", note.isFavorite);
    if (onToggleFavorite) {
      onToggleFavorite(note.id);
    } else {
      console.log("警告: onToggleFavorite 函数未提供");
    }
    setShowMenu(false);
  };

  // 处理置顶功能
  const handlePinToTop = () => {
    console.log("置顶笔记:", note.id, "当前置顶状态:", note.isPinned);
    if (onTogglePin) {
      onTogglePin(note.id);
    } else {
      console.log("警告: onTogglePin 函数未提供");
    }
    setShowMenu(false);
  };

  // 处理快速访问功能
  const handleToggleQuickAccess = () => {
    console.log("切换快速访问状态:", note.id, "当前状态:", note.isQuickAccess);
    if (onToggleQuickAccess) {
      onToggleQuickAccess(note.id);
    } else {
      console.log("警告: onToggleQuickAccess 函数未提供");
    }
    setShowMenu(false);
  };

  // 确认删除处理
  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(true);
    setShowMenu(false);
  };

  // 执行删除
  const handleDelete = () => {
    onDelete(note.id);
    setShowDeleteConfirm(false);
  };

  // 取消删除
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  // 检测菜单位置
  const calculateMenuPosition = () => {
    if (buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - buttonRect.bottom;

      // 如果下方空间小于200px，则菜单显示在上方
      if (spaceBelow < 200) {
        setMenuPosition("top");
      } else {
        setMenuPosition("bottom");
      }
    }
  };

  // 点击菜单按钮时计算位置
  const toggleMenu = () => {
    if (!showMenu) {
      calculateMenuPosition();
    }
    setShowMenu(!showMenu);
  };

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 添加统一的按钮颜色常量
  const BUTTON_COLORS = {
    default: "#8c8c8c", // 正常状态颜色 - 灰色
    hover: "#ff8140", // 悬停状态颜色 - 红橙色，与激活状态相同
    active: "#ff8140", // 激活状态颜色 - 红橙色
    disabled: "rgba(140, 140, 140, 0.5)", // 禁用状态颜色 - 淡灰色
  };

  const handleCommentToggle = () => {
    setShowComments(!showComments);
    setActiveButtons({
      ...activeButtons,
      comment: !activeButtons.comment,
    });
  };

  const handleEditClick = () => {
    onEdit(note);
    setActiveButtons({
      ...activeButtons,
      edit: !activeButtons.edit,
    });
  };

  return (
    <div
      className="note-card"
      style={{
        backgroundColor: note.isPinned ? "#fff9f0" : "#fff", // 置顶笔记的背景色
        transition: "background-color 0.3s ease",
      }}>
      <div className="note-header">
        <div className="note-title">
          {note.isPinned && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="#ff8140"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                transform: "rotate(-15deg)",
                marginRight: "6px",
                verticalAlign: "middle",
              }}>
              <path d="M14,4v5c0,1.12,0.37,2.16,1,3H9c0.65-0.86,1-1.9,1-3V4H14 M17,2H7C6.45,2,6,2.45,6,3c0,0.55,0.45,1,1,1c0,0,0,0,0,0l1,0 v5c0,1.66-1.34,3-3,3v2h5.97v7l1,1l1-1v-7H19v-2c0,0-1.34,0-3-3V4l1,0c0,0,0,0,0,0c0.55,0,1-0.45,1-1C18,2.45,17.55,2,17,2L17,2z" />
            </svg>
          )}
          {note.title}
        </div>
        <div className="menu-dropdown" ref={menuRef} style={{ position: "relative" }}>
          <button
            className="menu-button"
            ref={buttonRef}
            onClick={toggleMenu}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              width: "24px",
              height: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              fontSize: "16px",
              color: "#666",
            }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <circle cx="8" cy="3" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="8" cy="13" r="1.5" />
            </svg>
          </button>
          {showMenu && (
            <div
              className="dropdown-menu"
              style={{
                position: "absolute",
                right: 0,
                ...(menuPosition === "bottom" ? { top: "24px" } : { bottom: "24px" }),
                backgroundColor: "#fff",
                border: "1px solid #eee",
                borderRadius: "4px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                zIndex: 10,
                padding: "5px 0",
                minWidth: "100px",
              }}>
              <div
                className="menu-item"
                onClick={handlePinToTop}
                style={{
                  padding: "8px 16px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "left",
                  justifyContent: "left",
                }}>
                {note.isPinned ? "取消置顶" : "置顶"}
              </div>
              <div
                className="menu-item"
                onClick={handleToggleQuickAccess}
                style={{
                  padding: "8px 16px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "left",
                  justifyContent: "left",
                }}>
                {note.isQuickAccess ? "取消快捷方式" : "添加快捷方式"}
              </div>
              <div
                className="menu-item"
                onClick={handleDeleteConfirm}
                style={{
                  padding: "8px 16px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "left",
                  justifyContent: "left",
                }}>
                删除
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className="note-date"
        style={{
          fontSize: "13px",
          color: "#888",
          margin: "6px 0 10px 0",
        }}>
        {formatDate(note.createdAt)}
      </div>

      <div className="note-tags">
        {note.tags &&
          note.tags.length > 0 &&
          note.tags
            .filter((tag) => tag !== "转发")
            .map((tag, index) => (
              <span key={index} className="note-tag">
                {tag}
              </span>
            ))}
      </div>

      <div className="note-content">
        <ReactMarkdown>{note.content}</ReactMarkdown>
      </div>

      <div
        className="note-footer"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "15px",
          paddingTop: "8px",
          width: "100%",
          padding: "0 4%",
        }}>
        <button
          className="action-btn"
          onClick={handleFavorite}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: note.isFavorite ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: "8px 0",
            fontSize: "14px",
            transition: "color 0.2s ease",
            position: "relative",
          }}
          data-tooltip={note.isFavorite ? "取消收藏" : "收藏"}
          onMouseOver={(e) => !note.isFavorite && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => (e.currentTarget.style.color = note.isFavorite ? BUTTON_COLORS.active : BUTTON_COLORS.default)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path
              d={
                note.isFavorite
                  ? "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  : "M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"
              }
            />
          </svg>
        </button>

        <button
          className="action-btn"
          onClick={handleCommentToggle}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: activeButtons.comment || showComments ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: "8px 0",
            fontSize: "14px",
            transition: "color 0.2s ease",
            position: "relative",
          }}
          data-tooltip={showComments ? "收起评论" : "查看评论"}
          onMouseOver={(e) => !(activeButtons.comment || showComments) && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => (e.currentTarget.style.color = activeButtons.comment || showComments ? BUTTON_COLORS.active : BUTTON_COLORS.default)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M20,2H4C2.9,2,2,2.9,2,4v18l4-4h14c1.1,0,2-0.9,2-2V4C22,2.9,21.1,2,20,2z M20,16H5.2L4,17.2V4h16V16z" />
          </svg>
          <span>{Array.isArray(note.comments) ? note.comments.length : 0}</span>
        </button>

        <button
          className="action-btn"
          onClick={handleEditClick}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: activeButtons.edit ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: "8px 0",
            fontSize: "14px",
            transition: "color 0.2s ease",
            position: "relative",
          }}
          data-tooltip="编辑"
          onMouseOver={(e) => !activeButtons.edit && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => (e.currentTarget.style.color = activeButtons.edit ? BUTTON_COLORS.active : BUTTON_COLORS.default)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M3,17.2V21h3.8l11-11L14,6.2L3,17.2z M20.7,7c0.4-0.4,0.4-1,0-1.4l-2.3-2.3c-0.4-0.4-1-0.4-1.4,0l-1.8,1.8L19,8.9L20.7,7z" />
          </svg>
        </button>
      </div>

      {showComments && (
        <div className="note-comments">
          <h3>评论</h3>

          {(Array.isArray(note.comments) ? note.comments : []).map((comment) => (
            <div
              key={comment.id}
              className="comment"
              style={{
                backgroundColor: "#f7f7f7",
                padding: "12px",
                borderRadius: "6px",
                marginBottom: "15px",
              }}>
              <ReactMarkdown>{comment.text}</ReactMarkdown>
              <div
                className="comment-date"
                style={{
                  fontSize: "12px",
                  color: "#888",
                  marginTop: "12px",
                  textAlign: "left",
                }}>
                {formatDate(comment.createdAt)}
              </div>
            </div>
          ))}

          <div className="add-comment">
            <textarea
              ref={commentTextareaRef}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                adjustCommentTextareaHeight(e);
              }}
              onFocus={() => setCommentFocused(true)}
              onBlur={() => setCommentFocused(false)}
              placeholder="添加评论..."
              style={{
                width: "100%",
                minHeight: "60px",
                maxHeight: "280px", // 最大约10行
                height: "60px", // 初始高度约3行
                padding: "10px",
                borderRadius: commentFocused ? "8px" : "4px",
                border: commentFocused ? "1px solid #ff8140" : "none",
                marginBottom: "10px",
                fontSize: "14px",
                lineHeight: "20px", // 行高
                backgroundColor: commentFocused ? "#fff" : "#f0f0f0",
                outline: "none",
                resize: "none", // 禁用手动调整大小
                overflow: "auto",
                transition: "height 0.2s ease, background-color 0.2s ease, border 0.2s ease",
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}>
              <button
                onClick={handleAddComment}
                disabled={!commentText.trim()}
                style={{
                  padding: "8px 20px",
                  background: commentText.trim() ? "#ff8140" : "rgba(255, 129, 64, 0.6)",
                  color: "white",
                  border: "none",
                  borderRadius: "22px",
                  cursor: commentText.trim() ? "pointer" : "not-allowed",
                  fontSize: "14px",
                  transition: "all 0.2s ease",
                }}>
                添加评论
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}>
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              padding: "20px",
              width: "300px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}>
            <h3 style={{ margin: "0 0 15px 0", fontSize: "18px" }}>确认删除</h3>
            <p style={{ margin: "0 0 20px 0", color: "#666", fontSize: "14px" }}>确定要删除这条笔记吗？此操作不可撤销。</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={handleCancelDelete}
                style={{
                  padding: "8px 16px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  backgroundColor: "#f5f5f5",
                  cursor: "pointer",
                  fontSize: "14px",
                }}>
                取消
              </button>
              <button
                onClick={handleDelete}
                style={{
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: "4px",
                  backgroundColor: "#ff4d4f",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: "14px",
                }}>
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteCard;
