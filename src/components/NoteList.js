import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import NoteCard from './NoteCard';

const NoteList = ({ notes, onEdit, onDelete, onAddComment, onToggleFavorite, onTogglePin, onToggleQuickAccess }) => {
  if (notes.length === 0) {
    return (
      <div className="empty-notes">
        <p>暂无笔记</p>
      </div>
    );
  }

  // 对笔记进行排序，置顶笔记显示在最前面
  const sortedNotes = [...notes].sort((a, b) => {
    // 首先按置顶状态排序
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    
    // 如果都是置顶的，则按照置顶时间排序（如果有的话）
    if (a.isPinned && b.isPinned && a.pinnedAt && b.pinnedAt) {
      return new Date(b.pinnedAt) - new Date(a.pinnedAt);
    }
    
    // 如果都不是置顶的，或者有一个没有pinnedAt，则按创建时间排序
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="notes-container">
      {sortedNotes.map(note => (
        <NoteCard 
          key={note.id} 
          note={note} 
          onEdit={onEdit} 
          onDelete={onDelete}
          onAddComment={onAddComment}
          onToggleFavorite={onToggleFavorite}
          onTogglePin={onTogglePin}
          onToggleQuickAccess={onToggleQuickAccess}
        />
      ))}
    </div>
  );
};

export default NoteList; 