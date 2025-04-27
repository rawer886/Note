import React from "react";

const NoteList = ({
  notes,
  onEdit,
  onDelete,
  onAddComment,
  onToggleFavorite,
  onTogglePin,
  onToggleQuickAccess
}) => {
  return (
    <div className="note-list">
      {notes.map((note) => (
        <div key={note.id} className="note-list-item">
          <div className="note-list-header">
            <h3>{note.title}</h3>
            <div className="note-list-actions">
              <button onClick={() => onEdit(note)}>编辑</button>
              <button onClick={() => onDelete(note.id)}>删除</button>
              <button onClick={() => onToggleFavorite(note.id)}>{note.isFavorite ? "取消收藏" : "收藏"}</button>
              <button onClick={() => onTogglePin(note.id)}>{note.isPinned ? "取消置顶" : "置顶"}</button>
              <button onClick={() => onToggleQuickAccess(note.id)}>{note.isQuickAccess ? "移除快捷方式" : "添加快捷方式"}</button>
            </div>
          </div>
          <div className="note-list-meta">
            <span>{new Date(note.updatedAt).toLocaleString("zh-CN")}</span>
            {note.tags && note.tags.length > 0 && (
              <span className="note-list-tags">
                {note.tags.map((tag, idx) => (
                  <span key={idx} className="note-tag">{tag}</span>
                ))}
              </span>
            )}
          </div>
          <div className="note-list-content">
            {note.content.length > 120 ? note.content.slice(0, 120) + "..." : note.content}
          </div>
          {/* 评论功能可根据需要展开 */}
        </div>
      ))}
    </div>
  );
};

export default NoteList; 