const dns = require('dns');

// ISP DNS가 SRV 조회를 거부하는 경우 Node.js에서 mongodb+srv 연결 실패
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tododb';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const todoRouter = require('./routes/todos');

app.use('/api/todos', todoRouter);

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('연결 성공');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB 연결 실패:', error.message);
    process.exit(1);
  }
}

startServer();
