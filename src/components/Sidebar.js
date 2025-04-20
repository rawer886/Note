import React from 'react';

const Sidebar = ({ onAddNote, onHomeClick, onFavoritesClick }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-buttons">
        <button 
          className="sidebar-btn home-btn"
          onClick={onHomeClick}
        >
          首页
        </button>
        <button 
          className="sidebar-btn favorite-btn"
          onClick={onFavoritesClick}
        >
          收藏
        </button>
        <button 
          className="sidebar-btn add-note-btn"
          onClick={onAddNote}
        >
          新建笔记
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 