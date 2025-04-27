const path = require('path');

/**
 * 笔记数据模型
 */
class Note {
  /**
   * 创建一个新的笔记实例
   * @param {string} id - 笔记ID
   * @param {string} title - 笔记标题
   * @param {string} path - 笔记文件夹相对路径
   * @param {string[]} tags - 笔记标签数组
   * @param {string} createdAt - 创建时间
   * @param {string} updatedAt - 更新时间
   * @param {boolean} isPinned - 是否置顶
   * @param {boolean} isFavorite - 是否收藏
   * @param {boolean} isQuickAccess - 是否快捷方式
   * @param {boolean} isDeleted - 是否在垃圾箱
   * @param {string} deletedAt - 删除时间
   * @param {string} originPath - 原始路径（用于还原）
   */
  constructor({
    id, title, path, tags = [], createdAt, updatedAt,
    isPinned = false, isFavorite = false, isQuickAccess = false,
    isDeleted = false, deletedAt = null, originPath = null
  }) {
    this.id = id;
    this.title = title;
    this.path = path;
    this.tags = tags;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.isPinned = isPinned;
    this.isFavorite = isFavorite;
    this.isQuickAccess = isQuickAccess;
    this.isDeleted = isDeleted;
    this.deletedAt = deletedAt;
    this.originPath = originPath;
  }

  /**
   * 从对象创建笔记
   * @param {Object} obj - 包含笔记属性的对象
   * @returns {Note} 新的笔记实例
   */
  static fromObject(obj) {
    return new Note(obj);
  }

  /**
   * 将笔记转换为普通对象
   * @returns {Object} 包含笔记属性的对象
   */
  toObject() {
    return { ...this };
  }

  // 新增：根据类型和时间/目录生成笔记文件夹路径
  static getNoteDir({ type, createdAt, customDirs = [] }) {
    const base = type === 'quick' ? 'quick_notes' : 'normal_notes';
    if (type === 'quick') {
      // 快速笔记：按年月日自动分目录
      const date = new Date(createdAt);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      return [base, year, month].join(path.sep);
    } else {
      // 普通笔记：自定义目录
      return [base, ...customDirs].join(path.sep);
    }
  }

  // 新增：返回垃圾箱目录名
  static getTrashDir() {
    return 'trash';
  }
}

module.exports = {
  Note
}; 