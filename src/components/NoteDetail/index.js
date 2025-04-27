import React from "react";

const NoteDetail = ({
  note,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleQuickAccess,
  onExport
}) => {
  if (!note) return null;
  return (
    <div className="note-detail">
      <div className="note-detail-header">
        <h2>{note.title}</h2>
        <div className="note-detail-actions">
          <button className="note-btn edit-btn" onClick={() => onEdit(note)} data-tooltip="编辑笔记">
            编辑
          </button>
          <button className="note-btn delete-btn" onClick={() => onDelete(note.id)} data-tooltip="删除笔记">
            删除
          </button>
          <button className="note-btn" onClick={() => onToggleFavorite(note.id)} data-tooltip={note.isFavorite ? "取消收藏" : "收藏笔记"}>
            {note.isFavorite ? "取消收藏" : "收藏"}
          </button>
          <button className="note-btn" onClick={() => onToggleQuickAccess(note.id)} data-tooltip={note.isQuickAccess ? "从快速访问移除" : "添加到快速访问"}>
            {note.isQuickAccess ? "移除快速访问" : "添加到快速访问"}
          </button>
          <button className="note-btn" onClick={() => onExport(note)} data-tooltip="导出笔记">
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
  );
};

export default NoteDetail; 