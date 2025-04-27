import React, { useState, useEffect } from "react";

const NoteForm = ({ note, onSave, onCancel }) => {
  const [title, setTitle] = useState(note ? note.title : "");
  const [content, setContent] = useState(note ? note.content : "");
  const [tags, setTags] = useState(note && note.tags ? note.tags.join(",") : "");

  useEffect(() => {
    if (note) {
      setTitle(note.title || "");
      setContent(note.content || "");
      setTags(note.tags ? note.tags.join(",") : "");
    } else {
      setTitle("");
      setContent("");
      setTags("");
    }
  }, [note]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const tagArr = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag);
    onSave({
      title,
      content,
      tags: tagArr
    });
  };

  return (
    <form className="note-form" onSubmit={handleSubmit} style={{ padding: 24, background: "#fff", borderRadius: 12, maxWidth: 600, margin: "0 auto" }}>
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: "100%", padding: 8, fontSize: 16, borderRadius: 6, border: "1px solid #eee" }}
          required
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <textarea
          placeholder="内容"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: "100%", minHeight: 120, padding: 8, fontSize: 15, borderRadius: 6, border: "1px solid #eee" }}
          required
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="标签（用逗号分隔）"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          style={{ width: "100%", padding: 8, fontSize: 15, borderRadius: 6, border: "1px solid #eee" }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
        <button type="button" onClick={onCancel} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: "#eee", color: "#666", fontSize: 15, cursor: "pointer" }}>取消</button>
        <button type="submit" style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: "#ff8140", color: "#fff", fontSize: 15, cursor: "pointer" }}>保存</button>
      </div>
    </form>
  );
};

export default NoteForm; 