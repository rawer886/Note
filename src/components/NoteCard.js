import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { v4 as uuidv4 } from "uuid";

// 笔记类型常量
const NOTE_TYPES = {
  ALL: "all",
  STANDARD: "standard", // 大笔记
  QUICK: "quick",       // 快速笔记
  SHARED: "shared"      // 转发笔记
};

const NoteCard = ({ note, onEdit, onDelete, onAddComment }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeButtons, setActiveButtons] = useState({
    share: false,
    comment: false,
    edit: false
  });
  const [commentFocused, setCommentFocused] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const commentTextareaRef = useRef(null);
  const [menuPosition, setMenuPosition] = useState('bottom');
  
  // 自动调整评论输入框高度
  const adjustCommentTextareaHeight = (e) => {
    const textarea = e ? e.target : commentTextareaRef.current;
    if (!textarea) return;
    
    // 保存当前滚动位置
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // 如果内容为空，直接设置为最小高度
    if (textarea.value.length === 0) {
      textarea.style.height = '60px';
      window.scrollTo(0, scrollTop);
      return;
    }
    
    // 先重置高度以便正确获取内容高度
    textarea.style.height = '0px';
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
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(note.id, commentText);
      setCommentText('');
      // 清空后重置高度
      if (commentTextareaRef.current) {
        commentTextareaRef.current.style.height = '60px';
      }
    }
  };
  
  const handleShare = () => {
    console.log('转发笔记:', note.id);
    setActiveButtons({
      ...activeButtons,
      share: !activeButtons.share
    });
    
    // 模拟转发功能 - 创建转发笔记
    const currentDate = new Date().toISOString();
    const sharedNote = {
      id: uuidv4(),
      title: `转发: ${note.title}`,
      content: note.content,
      createdAt: currentDate,
      updatedAt: currentDate,
      tags: [...(note.tags || []), '转发'],
      comments: [],
      noteType: NOTE_TYPES.SHARED, // 标记为转发笔记
      originalNoteId: note.id // 记录原始笔记ID
    };
    
    // 发送到主进程
    if (window.electron) {
      window.electron.send("add-note", sharedNote);
    }
  };
  
  // 处理收藏功能
  const handleFavorite = () => {
    console.log('收藏笔记:', note.id);
    setShowMenu(false);
    // TODO: 实现收藏功能
  };
  
  // 处理置顶功能
  const handlePinToTop = () => {
    console.log('置顶笔记:', note.id);
    setShowMenu(false);
    // TODO: 实现置顶功能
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
        setMenuPosition('top');
      } else {
        setMenuPosition('bottom');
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
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 添加统一的按钮颜色常量
  const BUTTON_COLORS = {
    default: '#8c8c8c',  // 正常状态颜色 - 灰色
    hover: '#ff8140',    // 悬停状态颜色 - 红橙色，与激活状态相同
    active: '#ff8140',   // 激活状态颜色 - 红橙色
    disabled: 'rgba(140, 140, 140, 0.5)'  // 禁用状态颜色 - 淡灰色
  };

  const handleCommentToggle = () => {
    setShowComments(!showComments);
    setActiveButtons({
      ...activeButtons,
      comment: !activeButtons.comment
    });
  };
  
  const handleEditClick = () => {
    onEdit(note);
    setActiveButtons({
      ...activeButtons,
      edit: !activeButtons.edit
    });
  };

  return (
    <div className="note-card">
      <div className="note-header">
        <div className="note-title">{note.title}</div>
        <div className="menu-dropdown" ref={menuRef} style={{ position: 'relative' }}>
          <button 
            className="menu-button"
            ref={buttonRef}
            onClick={toggleMenu}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              fontSize: '16px',
              color: '#666'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <circle cx="8" cy="3" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="8" cy="13" r="1.5" />
            </svg>
          </button>
          {showMenu && (
            <div className="dropdown-menu" style={{
              position: 'absolute',
              right: 0,
              ...(menuPosition === 'bottom' 
                ? { top: '24px' } 
                : { bottom: '24px' }),
              backgroundColor: '#fff',
              border: '1px solid #eee',
              borderRadius: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              zIndex: 10,
              padding: '5px 0',
              minWidth: '100px'
            }}>
              <div className="menu-item" onClick={handleFavorite} style={{
                padding: '8px 16px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontSize: '14px'
              }}>
                收藏
              </div>
              <div className="menu-item" onClick={handleDeleteConfirm} style={{
                padding: '8px 16px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontSize: '14px'
              }}>
                删除
              </div>
              <div className="menu-item" onClick={handlePinToTop} style={{
                padding: '8px 16px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontSize: '14px'
              }}>
                置顶
              </div>
            </div>
          )}
        </div>
      </div>
      
      {note.tags && note.tags.length > 0 && (
        <div className="note-tags">
          {note.tags.map((tag, index) => (
            <span key={index} className="note-tag">{tag}</span>
          ))}
        </div>
      )}
      
      <div className="note-date" style={{
        fontSize: '13px',
        color: '#888',
        margin: '6px 0 10px 0'
      }}>
        {formatDate(note.createdAt)}
      </div>
      
      <div className="note-content">
        <ReactMarkdown>{note.content}</ReactMarkdown>
      </div>
      
      <div className="note-footer" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '15px',
        paddingTop: '8px',
        width: '100%',
        padding: '0 4%'
      }}>
        <button 
          className="action-btn"
          onClick={handleShare}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: activeButtons.share ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: '8px 0',
            fontSize: '14px',
            transition: 'color 0.2s ease',
            position: 'relative'
          }}
          data-tooltip="转发"
          onMouseOver={(e) => !activeButtons.share && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => e.currentTarget.style.color = activeButtons.share ? BUTTON_COLORS.active : BUTTON_COLORS.default}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M21.8,11.1l-6.5-6.5c-0.4-0.4-1-0.4-1.4,0C13.6,5,13.6,5.5,13.8,5.9l0.2,0.2L18.2,10H8.5C4.9,10,2,12.9,2,16.5v1 c0,0.6,0.4,1,1,1s1-0.4,1-1v-1c0-2.5,2-4.5,4.5-4.5h9.7l-4.2,4.2c-0.4,0.4-0.4,1,0,1.4c0.2,0.2,0.5,0.3,0.7,0.3 c0.3,0,0.5-0.1,0.7-0.3l6.5-6.5c0.1-0.1,0.2-0.2,0.2-0.3c0.1-0.2,0.1-0.5,0-0.8C22,11.3,21.9,11.2,21.8,11.1z"/>
          </svg>
          <span>2</span>
        </button>
        
        <button 
          className="action-btn"
          onClick={handleCommentToggle}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: activeButtons.comment || showComments ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: '8px 0',
            fontSize: '14px',
            transition: 'color 0.2s ease',
            position: 'relative'
          }}
          data-tooltip={showComments ? "收起评论" : "查看评论"}
          onMouseOver={(e) => !(activeButtons.comment || showComments) && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => e.currentTarget.style.color = (activeButtons.comment || showComments) ? BUTTON_COLORS.active : BUTTON_COLORS.default}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M20,2H4C2.9,2,2,2.9,2,4v18l4-4h14c1.1,0,2-0.9,2-2V4C22,2.9,21.1,2,20,2z M20,16H5.2L4,17.2V4h16V16z"/>
          </svg>
          <span>{note.comments.length}</span>
        </button>
        
        <button 
          className="action-btn"
          onClick={handleEditClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: activeButtons.edit ? BUTTON_COLORS.active : BUTTON_COLORS.default,
            padding: '8px 0',
            fontSize: '14px',
            transition: 'color 0.2s ease',
            position: 'relative'
          }}
          data-tooltip="编辑"
          onMouseOver={(e) => !activeButtons.edit && (e.currentTarget.style.color = BUTTON_COLORS.hover)}
          onMouseOut={(e) => e.currentTarget.style.color = activeButtons.edit ? BUTTON_COLORS.active : BUTTON_COLORS.default}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M3,17.2V21h3.8l11-11L14,6.2L3,17.2z M20.7,7c0.4-0.4,0.4-1,0-1.4l-2.3-2.3c-0.4-0.4-1-0.4-1.4,0l-1.8,1.8L19,8.9L20.7,7z"/>
          </svg>
          <span>9</span>
        </button>
      </div>
      
      {showComments && (
        <div className="note-comments">
          <h3>评论</h3>
          
          {note.comments.map(comment => (
            <div key={comment.id} className="comment" style={{
              backgroundColor: '#f7f7f7',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '15px'
            }}>
              <ReactMarkdown>{comment.text}</ReactMarkdown>
              <div className="comment-date" style={{
                fontSize: '12px',
                color: '#888',
                marginTop: '12px',
                textAlign: 'left'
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
                width: '100%',
                minHeight: '60px',
                maxHeight: '280px', // 最大约10行
                height: '60px', // 初始高度约3行
                padding: '10px',
                borderRadius: commentFocused ? '8px' : '4px',
                border: commentFocused ? '1px solid #ff8140' : 'none',
                marginBottom: '10px',
                fontSize: '14px',
                lineHeight: '20px', // 行高
                backgroundColor: commentFocused ? '#fff' : '#f0f0f0',
                outline: 'none',
                resize: 'none', // 禁用手动调整大小
                overflow: 'auto',
                transition: 'height 0.2s ease, background-color 0.2s ease, border 0.2s ease'
              }}
            />
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button 
                onClick={handleAddComment}
                disabled={!commentText.trim()}
                style={{
                  padding: '8px 20px',
                  background: commentText.trim() ? '#ff8140' : 'rgba(255, 129, 64, 0.6)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '22px',
                  cursor: commentText.trim() ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  transition: 'all 0.2s ease'
                }}
              >
                添加评论
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '20px',
            width: '300px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>确认删除</h3>
            <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '14px' }}>
              确定要删除这条笔记吗？此操作不可撤销。
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                onClick={handleCancelDelete}
                style={{
                  padding: '8px 16px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  backgroundColor: '#f5f5f5',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                取消
              </button>
              <button 
                onClick={handleDelete}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: '#ff4d4f',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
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