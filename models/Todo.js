const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, '할일 내용은 필수입니다.'],
      trim: true,
      maxlength: [200, '할일은 200자 이하로 입력해주세요.'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'todos',
  }
);

todoSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Todo', todoSchema);
