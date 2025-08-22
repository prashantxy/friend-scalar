const express = require('express');
const prisma = require('../config/db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.post('/', authMiddleware(['instructor']), async (req, res) => {
  const { title, description } = req.body;
  try {
    const course = await prisma.course.create({
      data: { title, description, instructorId: req.user.id },
    });
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  const courses = await prisma.course.findMany({
    include: { instructor: { select: { name: true } } },
  });
  res.json(courses);
});

router.get('/:id', async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { instructor: { select: { name: true } }, lectures: true },
  });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json(course);
});

module.exports = router;