const express = require('express');
const mongoose = require('mongoose');
const Todo = require('../models/Todo');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: '할일 목록 조회에 실패했습니다.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: '할일 내용은 필수입니다.' });
    }

    const todo = await Todo.create({ text: text.trim() });
    res.status(201).json(todo);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)[0].message;
      return res.status(400).json({ message });
    }

    res.status(500).json({ message: '할일 생성에 실패했습니다.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
    }

    const update = {};

    if (text !== undefined) {
      if (!text || !text.trim()) {
        return res.status(400).json({ message: '할일 내용은 필수입니다.' });
      }
      update.text = text.trim();
    }

    if (completed !== undefined) {
      update.completed = completed;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: '수정할 내용이 없습니다.' });
    }

    const todo = await Todo.findByIdAndUpdate(id, update, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
    }

    res.json(todo);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)[0].message;
      return res.status(400).json({ message });
    }

    res.status(500).json({ message: '할일 수정에 실패했습니다.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
    }

    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
    }

    res.json({ message: '할일이 삭제되었습니다.' });
  } catch (error) {
    res.status(500).json({ message: '할일 삭제에 실패했습니다.' });
  }
});

module.exports = router;
