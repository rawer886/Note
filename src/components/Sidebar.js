import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const Sidebar = ({ notes, onSelectNote, onAddNote, selectedNoteId, onHomeClick }) => {
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  
  // 提取所有笔记中的唯一标签
  useEffect(() => {
    const allTags = new Set();
    notes.forEach(note => {
      if (note.tags && note.tags.length) {
        note.tags.forEach(tag => allTags.add(tag));
      }
    });
    setTags(Array.from(allTags).sort());
  }, [notes]);
  
  const handleTagClick = (tag) => {
    if (selectedTag === tag) {
      setSelectedTag(null);
    } else {
      setSelectedTag(tag);
    }
  };
  
  // 按标签筛选笔记
  const filteredNotes = selectedTag 
    ? notes.filter(note => note.tags && note.tags.includes(selectedTag))
    : notes;
  
  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTag(newTag);
    }
  };

  const addTag = (tag) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag]);
      setNewTag('');
    }
  };

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const getAllTags = () => {
    return tags;
  };

  const getFilteredNotes = () => {
    return filteredNotes;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  // 添加获取笔记摘要内容的函数
  const getNotePreview = (content) => {
    if (!content) return '';
    // 移除Markdown标记并截取前50个字符
    return content.replace(/#{1,6} |`{1,3}|[*_~]{1,2}|\[|\]\(.+\)|!\[.+\]\(.+\)/g, '').trim().substring(0, 50);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>笔记</h1>
      </div>
      
      <div className="sidebar-buttons">
        <button 
          className="sidebar-btn home-btn"
          onClick={onHomeClick}
        >
          首页
        </button>
        <button 
          className="sidebar-btn add-note-btn"
          onClick={onAddNote}
        >
          新建笔记
        </button>
      </div>
      
      <div className="sidebar-section">
        <h2>标签</h2>
        <div className="tag-input">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="添加新标签"
            onKeyPress={handleTagKeyPress}
          />
        </div>
        <div className="tag-list">
          {getAllTags().map((tag, index) => (
            <div 
              key={index} 
              className={`tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
      
      <div className="sidebar-section">
        <h2>笔记列表</h2>
        <div className="note-list">
          {getFilteredNotes().map(note => (
            <div 
              key={note.id} 
              className={`note-item ${selectedNoteId === note.id ? 'selected' : ''}`}
              onClick={() => onSelectNote(note)}
            >
              <div className="note-item-title">{note.title || '无标题笔记'}</div>
              {note.content && (
                <div className="note-item-preview">{getNotePreview(note.content)}</div>
              )}
              <div className="note-item-date">{formatDate(note.updatedAt)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 