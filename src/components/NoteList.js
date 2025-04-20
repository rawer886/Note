import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import NoteCard from './NoteCard';

const NoteList = ({ notes, onEdit, onDelete, onAddComment, onToggleFavorite }) => {
  if (notes.length === 0) {
    return (
      <div className="empty-notes">
        <p>暂无笔记</p>
      </div>
    );
  }

  return (
    <div className="notes-container">
      {notes.map(note => (
        <NoteCard 
          key={note.id} 
          note={note} 
          onEdit={onEdit} 
          onDelete={onDelete}
          onAddComment={onAddComment}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
};

export default NoteList; 