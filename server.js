const express = require('express');
const cors = require('cors');
const prisma = require('./config/db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/lectures', require('./routes/lectures'));
app.use('/api/progress', require('./routes/progress'));

app.use(require('./middleware/error'));
app.get("/", (req, res) => {
  res.send("API is working ");
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});