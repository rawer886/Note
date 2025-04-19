import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';

const NoteForm = ({ note, onSave, onCancel }) => {
  const [title, setTitle] = useState(note ? note.title : '');
  const [content, setContent] = useState(note ? note.content : '');
  const [tags, setTags] = useState(note && note.tags ? note.tags.join(', ') : '');
  const [showPreview, setShowPreview] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const tagList = tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
    
    onSave({
      title,
      content,
      tags: tagList
    });
  };

  return (
    <div className="note-form">
      <h2>{note ? '编辑笔记' : '创建新笔记'}</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">标题</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入笔记标题"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="tags">标签</label>
          <input
            type="text"
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="标签1, 标签2, 标签3"
          />
        </div>
        
        <div className="form-group">
          <div className="content-header">
            <label htmlFor="content">内容</label>
            <button 
              type="button" 
              onClick={() => setShowPreview(!showPreview)}
              className="preview-btn"
            >
              {showPreview ? '编辑模式' : '预览模式'}
            </button>
          </div>
          
          {showPreview ? (
            <div className="content-preview">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          ) : (
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="支持 Markdown 格式..."
              required
            />
          )}
        </div>
        
        <div className="form-actions">
          <button 
            type="button" 
            className="cancel-btn"
            onClick={onCancel}
          >
            取消
          </button>
          <button 
            type="submit" 
            className="submit-btn"
          >
            保存
          </button>
        </div>
      </form>
    </div>
  );
};

export default NoteForm; 