const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const JWT_SECRET = 'supersecretkey';

mongoose.connect('mongodb://127.0.0.1:27017/goldline', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// 회원가입
app.post('/signup', async (req, res) => {
  const { username, password, fullname, phone, telegram, wallet } = req.body;
  try {
    const user = new User({ username, password, fullname, phone, telegram, wallet });
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.json({ token, username: user.username, points: user.points });
  } catch {
    res.status(400).json({ error: '이미 존재하는 사용자입니다.' });
  }
});

// 로그인
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: '사용자를 찾을 수 없음' });
  const match = await user.comparePassword(password);
  if (!match) return res.status(400).json({ error: '비밀번호가 틀림' });
  const token = jwt.sign({ id: user._id }, JWT_SECRET);
  res.json({ token, username: user.username, points: user.points });
});

// Socket.io 인증
const auth = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return next(new Error("인증 실패"));
    socket.user = user;
    next();
  } catch {
    next(new Error("인증 실패"));
  }
};

io.use(auth);

io.on('connection', (socket) => {
  console.log(`${socket.user.username} 접속`);
  socket.emit('updatePoints', socket.user.points);

  const sendLeaderboard = async () => {
    const users = await User.find({}, 'username points');
    io.emit('leaderboard', users);
  };
  sendLeaderboard();

  socket.on('placeBet', async ({ choice, amount }) => {
    const user = await User.findById(socket.user._id);
    if (user.points < amount) return;

    user.points -= amount;

    const winningChoice = Math.random() > 0.5 ? 'A' : 'B';
    let win = false;

    if (choice.includes(winningChoice)) {
      user.points += amount * 2;
      win = true;
    }

    await user.save();
    socket.emit('betResult', { win, winningChoice, points: user.points });
    sendLeaderboard();
  });

  socket.on('disconnect', () => console.log(`${socket.user.username} 종료`));
});

server.listen(5000, () => console.log('백엔드 서버 실행: http://localhost:5000'));
