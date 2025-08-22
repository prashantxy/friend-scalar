const express = require('express');
const prisma = require('../config/db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.post('/:lectureId', authMiddleware(['student']), async (req, res) => {
  const { lectureId } = req.params;
  try {
    const lecture = await prisma.lecture.findUnique({
      where: { id: parseInt(lectureId) },
    });
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });

    const progress = await prisma.progress.upsert({
      where: {
        studentId_courseId: {
          studentId: req.user.id,
          courseId: lecture.courseId,
        },
      },
      update: {
        completedLectures: { connect: { id: parseInt(lectureId) } },
      },
      create: {
        studentId: req.user.id,
        courseId: lecture.courseId,
        completedLectures: { connect: { id: parseInt(lectureId) } },
      },
    });
    res.json(progress);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/quiz/:lectureId', authMiddleware(['student']), async (req, res) => {
  const { lectureId } = req.params;
  const { answers } = req.body;
  try {
    const lecture = await prisma.lecture.findUnique({
      where: { id: parseInt(lectureId) },
    });
    if (!lecture || lecture.type !== 'quiz') {
      return res.status(400).json({ message: 'Invalid lecture' });
    }

    const quiz = lecture.quiz;
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctOption) score++;
    });
    const percentage = (score / quiz.questions.length) * 100;
    const passed = percentage >= 70;

    const progress = await prisma.progress.upsert({
      where: {
        studentId_courseId: {
          studentId: req.user.id,
          courseId: lecture.courseId,
        },
      },
      update: {
        quizScores: {
          push: { lectureId: parseInt(lectureId), score: percentage, passed },
        },
        ...(passed && { completedLectures: { connect: { id: parseInt(lectureId) } } }),
      },
      create: {
        studentId: req.user.id,
        courseId: lecture.courseId,
        quizScores: [{ lectureId: parseInt(lectureId), score: percentage, passed }],
        ...(passed && { completedLectures: { connect: { id: parseInt(lectureId) } } }),
      },
    });

    res.json({ score: percentage, passed });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/:courseId', authMiddleware(['student']), async (req, res) => {
  const progress = await prisma.progress.findUnique({
    where: {
      studentId_courseId: {
        studentId: req.user.id,
        courseId: parseInt(req.params.courseId),
      },
    },
    include: { completedLectures: true },
  });
  res.json(progress || {});
});

module.exports = router;