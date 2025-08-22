const express = require('express');
const prisma = require('../config/db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.post('/', authMiddleware(['instructor']), async (req, res) => {
  const { courseId, title, type, content, quiz, order } = req.body;
  try {
    const lecture = await prisma.lecture.create({
      data: {
        courseId: parseInt(courseId),
        title,
        type,
        content: type === 'reading' ? content : null,
        quiz: type === 'quiz' ? quiz : null,
        order,
      },
    });
    res.status(201).json(lecture);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/:courseId', authMiddleware(), async (req, res) => {
  const lectures = await prisma.lecture.findMany({
    where: { courseId: parseInt(req.params.courseId) },
    orderBy: { order: 'asc' },
  });
  res.json(lectures);
});

module.exports = router;