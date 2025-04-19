/**
 * 笔记数据模型
 */
class Note {
  /**
   * 创建一个新的笔记实例
   * @param {string} id - 笔记ID
   * @param {string} title - 笔记标题
   * @param {string} content - 笔记内容
   * @param {string[]} tags - 笔记标签数组
   * @param {string} createdAt - 创建时间
   * @param {string} updatedAt - 更新时间
   * @param {Array} comments - 评论数组
   */
  constructor(id, title, content, tags = [], createdAt, updatedAt, comments = []) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.tags = tags;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.comments = comments;
  }

  /**
   * 从对象创建笔记
   * @param {Object} obj - 包含笔记属性的对象
   * @returns {Note} 新的笔记实例
   */
  static fromObject(obj) {
    return new Note(
      obj.id,
      obj.title,
      obj.content,
      obj.tags || [],
      obj.createdAt,
      obj.updatedAt,
      obj.comments || []
    );
  }

  /**
   * 将笔记转换为普通对象
   * @returns {Object} 包含笔记属性的对象
   */
  toObject() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      tags: this.tags,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      comments: this.comments
    };
  }
}

/**
 * 评论数据模型
 */
class Comment {
  /**
   * 创建一个新的评论实例
   * @param {string} id - 评论ID
   * @param {string} text - 评论内容
   * @param {string} createdAt - 创建时间
   */
  constructor(id, text, createdAt) {
    this.id = id;
    this.text = text;
    this.createdAt = createdAt;
  }

  /**
   * 从对象创建评论
   * @param {Object} obj - 包含评论属性的对象
   * @returns {Comment} 新的评论实例
   */
  static fromObject(obj) {
    return new Comment(
      obj.id,
      obj.text,
      obj.createdAt
    );
  }

  /**
   * 将评论转换为普通对象
   * @returns {Object} 包含评论属性的对象
   */
  toObject() {
    return {
      id: this.id,
      text: this.text,
      createdAt: this.createdAt
    };
  }
}

module.exports = {
  Note,
  Comment
}; 