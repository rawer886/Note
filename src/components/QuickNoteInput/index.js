import React from "react";
import QuickNoteToolbar from "../QuickNoteToolbar";

const QuickNoteInput = ({
  quickNoteContent,
  setQuickNoteContent,
  handleQuickNotePublish,
  textareaRef,
  inputFocused,
  setInputFocused,
  hasSelectedText,
  isMultilineSelected,
  adjustTextareaHeight,
  checkSelection,
  checkMultilineSelection,
  setHasSelectedText,
  setIsMultilineSelected
}) => {
  return (
    <div
      className="quick-note-container"
      style={{
        padding: "8px",
        borderRadius: "12px",
        backgroundColor: "#fff",
        border: "none",
        boxShadow: "none",
      }}>
      <div
        style={{
          background: "#f5f5f5",
          borderRadius: "8px",
          padding: "0",
          marginBottom: "8px",
        }}>
        <textarea
          ref={textareaRef}
          className="custom-textarea"
          placeholder="记录内心的想法..."
          value={quickNoteContent}
          onChange={(e) => {
            const newValue = e.target.value;
            setQuickNoteContent(newValue);
            if (newValue.length === 0) {
              e.target.style.height = "84px";
            } else {
              adjustTextareaHeight(e);
            }
          }}
          onSelect={(e) => {
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            setHasSelectedText(start !== end);
            if (start !== end) {
              const selectedText = quickNoteContent.substring(start, end);
              checkMultilineSelection();
            }
          }}
          onMouseUp={() => {
            checkSelection();
            checkMultilineSelection();
          }}
          onMouseDown={() => {
            checkSelection();
            checkMultilineSelection();
          }}
          onKeyUp={() => {
            checkSelection();
            checkMultilineSelection();
          }}
          onKeyDown={() => {
            checkSelection();
            checkMultilineSelection();
          }}
          onClick={() => {
            checkSelection();
            checkMultilineSelection();
          }}
          onFocus={() => {
            setInputFocused(true);
            checkSelection();
          }}
          onBlur={() => {
            setInputFocused(false);
            setTimeout(() => {
              if (!document.activeElement.classList.contains('tool-btn')) {
                setHasSelectedText(false);
              }
            }, 100);
          }}
          style={{
            width: "100%",
            minHeight: "84px",
            maxHeight: "560px",
            padding: "8px",
            fontSize: "14px",
            lineHeight: "28px",
            color: "#666",
            background: "transparent",
            border: inputFocused ? "1px solid #ff8140" : "none",
            borderRadius: "8px",
            boxSizing: "border-box",
            display: "block",
            resize: "none",
            outline: "none",
            transition: "height 0.2s ease",
            overflow: "auto",
          }}></textarea>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
        <QuickNoteToolbar
          quickNoteContent={quickNoteContent}
          setQuickNoteContent={setQuickNoteContent}
          textareaRef={textareaRef}
          hasSelectedText={hasSelectedText}
          isMultilineSelected={isMultilineSelected}
          adjustTextareaHeight={adjustTextareaHeight}
          setHasSelectedText={setHasSelectedText}
          setIsMultilineSelected={setIsMultilineSelected}
        />
        <button
          className="publish-btn"
          onClick={handleQuickNotePublish}
          disabled={!quickNoteContent.trim()}
          style={{
            padding: "8px 20px",
            backgroundColor: quickNoteContent.trim() ? "#ff8140" : "rgba(255, 129, 64, 0.6)",
            color: "white",
            border: "none",
            borderRadius: "16px",
            cursor: quickNoteContent.trim() ? "pointer" : "not-allowed",
            fontSize: "14px",
            fontWeight: "500",
            transition: "all 0.2s ease",
          }}>
          快速笔记
        </button>
      </div>
    </div>
  );
};

export default QuickNoteInput; 