import React from "react";

const QuickNoteToolbar = ({
  quickNoteContent,
  setQuickNoteContent,
  textareaRef,
  hasSelectedText,
  isMultilineSelected,
  adjustTextareaHeight,
  setHasSelectedText,
  setIsMultilineSelected
}) => {
  return (
    <div
      className="note-tools"
      style={{
        display: "flex",
        gap: "8px",
      }}>
      {/* 添加标签按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const tagText = prompt("请输入标签，多个标签用逗号分隔");
          if (tagText) {
            const tags = tagText
              .split(",")
              .map((tag) => tag.trim())
              .filter((tag) => tag);
            const tagString = tags.map((tag) => `#${tag}`).join(" ");
            setQuickNoteContent((prev) => `${prev}${prev ? " " : ""}${tagString}`);
          }
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="添加标签">
        <span>🏷️</span>
      </button>

      {/* H1按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const headingMarks = "# ";
          const textareaEl = textareaRef.current;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const beforeText = text.substring(0, start);
          const selectedText = text.substring(start, end);
          const afterText = text.substring(end);

          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

          setQuickNoteContent(newText);

          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
          }, 0);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="一级标题">
        <span>H1</span>
      </button>

      {/* H2按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const headingMarks = "## ";
          const textareaEl = textareaRef.current;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const beforeText = text.substring(0, start);
          const selectedText = text.substring(start, end);
          const afterText = text.substring(end);

          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

          setQuickNoteContent(newText);

          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
          }, 0);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="二级标题">
        <span>H2</span>
      </button>

      {/* H3按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const headingMarks = "### ";
          const textareaEl = textareaRef.current;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const beforeText = text.substring(0, start);
          const selectedText = text.substring(start, end);
          const afterText = text.substring(end);

          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

          setQuickNoteContent(newText);

          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
          }, 0);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="三级标题">
        <span>H3</span>
      </button>

      {/* H4按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const headingMarks = "#### ";
          const textareaEl = textareaRef.current;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const beforeText = text.substring(0, start);
          const selectedText = text.substring(start, end);
          const afterText = text.substring(end);

          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + headingMarks + selectedText + afterText;

          setQuickNoteContent(newText);

          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + headingMarks.length + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
          }, 0);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="四级标题">
        <span>H4</span>
      </button>

      {/* 代码块按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          if (!textareaEl) return;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const selectedText = text.substring(start, end);
          const beforeText = text.substring(0, start);
          const afterText = text.substring(end);
          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + "```\n" + selectedText + "\n```" + afterText;
          setQuickNoteContent(newText);
          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + 4 + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
            adjustTextareaHeight();
          }, 10);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="代码块">
        <span>{"</>"}</span>
      </button>

      {/* 待办事项按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          if (!textareaEl) return;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const selectedText = text.substring(start, end);
          const beforeText = text.substring(0, start);
          const afterText = text.substring(end);
          let newText;
          if (selectedText.trim()) {
            const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
            const todoText = selectedText
              .split("\n")
              .map(line => line.trim() ? `- [ ] ${line}` : line)
              .join("\n");
            newText = beforeText + (needNewLine ? "\n" : "") + todoText + afterText;
          } else {
            const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
            newText = beforeText + (needNewLine ? "\n" : "") + "- [ ] " + afterText;
          }
          setQuickNoteContent(newText);
          setTimeout(() => {
            textareaEl.focus();
            let newPosition;
            if (selectedText.trim()) {
              const todoTextLength = selectedText
                .split("\n")
                .map(line => line.trim() ? line.length + 6 : line.length)
                .reduce((total, len) => total + len, 0);
              newPosition = beforeText.length + (beforeText.length > 0 && !beforeText.endsWith("\n") ? 1 : 0) + todoTextLength;
            } else {
              newPosition = beforeText.length + (beforeText.length > 0 && !beforeText.endsWith("\n") ? 1 : 0) + 6;
            }
            textareaEl.setSelectionRange(newPosition, newPosition);
            adjustTextareaHeight();
          }, 10);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "20px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="待办事项">
        <span style={{ 
          display: "inline-block", 
          transform: "scale(1.2)",
          marginTop: "-2px"
        }}>☐</span>
      </button>

      {/* 加粗按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          if (!textareaEl) return;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          if (start !== end) {
            const selectedText = text.substring(start, end);
            const beforeText = text.substring(0, start);
            const afterText = text.substring(end);
            const newText = beforeText + "**" + selectedText + "**" + afterText;
            setQuickNoteContent(newText);
            setTimeout(() => {
              textareaEl.focus();
              const newPosition = start + selectedText.length + 4;
              textareaEl.setSelectionRange(newPosition, newPosition);
              adjustTextareaHeight();
            }, 10);
          }
        }}
        disabled={!hasSelectedText}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: hasSelectedText ? "#666" : "#ccc",
          border: "none",
          borderRadius: "6px",
          cursor: hasSelectedText ? "pointer" : "not-allowed",
          fontSize: "16px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: hasSelectedText ? 1 : 0.6,
        }}
        title="加粗">
        <span>B</span>
      </button>

      {/* 斜体按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          if (!textareaEl) return;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          if (start !== end) {
            const selectedText = text.substring(start, end);
            const beforeText = text.substring(0, start);
            const afterText = text.substring(end);
            const newText = beforeText + "_" + selectedText + "_" + afterText;
            setQuickNoteContent(newText);
            setTimeout(() => {
              textareaEl.focus();
              const newPosition = start + selectedText.length + 2;
              textareaEl.setSelectionRange(newPosition, newPosition);
              adjustTextareaHeight();
            }, 10);
          }
        }}
        disabled={!hasSelectedText}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: hasSelectedText ? "#666" : "#ccc",
          border: "none",
          borderRadius: "6px",
          cursor: hasSelectedText ? "pointer" : "not-allowed",
          fontSize: "16px",
          fontStyle: "italic",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: hasSelectedText ? 1 : 0.6,
        }}
        title="斜体">
        <span>I</span>
      </button>

      {/* 行内代码按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          if (!textareaEl) return;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          if (start !== end) {
            const selectedText = text.substring(start, end);
            if (selectedText.includes("\n")) return;
            const beforeText = text.substring(0, start);
            const afterText = text.substring(end);
            const newText = beforeText + "`" + selectedText + "`" + afterText;
            setQuickNoteContent(newText);
            setTimeout(() => {
              textareaEl.focus();
              const newPosition = start + selectedText.length + 2;
              textareaEl.setSelectionRange(newPosition, newPosition);
              adjustTextareaHeight();
            }, 10);
          } else {
            const beforeText = text.substring(0, start);
            const afterText = text.substring(end);
            const newText = beforeText + "``" + afterText;
            setQuickNoteContent(newText);
            setTimeout(() => {
              textareaEl.focus();
              const newPosition = start + 1;
              textareaEl.setSelectionRange(newPosition, newPosition);
              adjustTextareaHeight();
            }, 10);
          }
        }}
        disabled={isMultilineSelected}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: isMultilineSelected ? "#ccc" : "#666",
          border: "none",
          borderRadius: "6px",
          cursor: isMultilineSelected ? "not-allowed" : "pointer",
          fontSize: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: isMultilineSelected ? 0.6 : 1,
        }}
        title={isMultilineSelected ? "多行文本不能设置为行内代码" : "行内代码"}>
        <span>{"``"}</span>
      </button>

      {/* 引用按钮 */}
      <button
        className="tool-btn"
        onClick={() => {
          const textareaEl = textareaRef.current;
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          const text = quickNoteContent;
          const selectedText = text.substring(start, end);
          const beforeText = text.substring(0, start);
          const afterText = text.substring(end);
          const needNewLine = beforeText.length > 0 && !beforeText.endsWith("\n");
          const newText = beforeText + (needNewLine ? "\n" : "") + "> " + selectedText + afterText;
          setQuickNoteContent(newText);
          setTimeout(() => {
            const newPosition = beforeText.length + (needNewLine ? 1 : 0) + 2 + selectedText.length;
            textareaEl.focus();
            textareaEl.setSelectionRange(newPosition, newPosition);
          }, 0);
        }}
        style={{
          padding: "5px",
          width: "30px",
          height: "30px",
          backgroundColor: "#f5f5f5",
          color: "#666",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="引用">
        <span>{'>'}</span>
      </button>
    </div>
  );
};

export default QuickNoteToolbar; 