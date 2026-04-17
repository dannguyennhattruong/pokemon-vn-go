const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
const publicDir = path.resolve(__dirname, 'public');
app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/auth/telegram', require('./routes/telegram-auth'));
app.use('/api/monsters', require('./routes/monsters'));
app.use('/api/landmarks', require('./routes/landmarks'));
app.use('/api/spawn', require('./routes/spawn'));
app.use('/api/battle', require('./routes/battle'));
app.use('/api/shop', require('./routes/shop'));
app.use('/api/daily', require('./routes/daily'));
app.use('/api/evolution', require('./routes/evolution'));
app.use('/api/gym', require('./routes/gym'));
app.use('/api/quests', require('./routes/quests'));
app.use('/api/eggs', require('./routes/eggs'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/events', require('./routes/events'));
app.use('/api/friends', require('./routes/friends'));
app.use('/api/breeding', require('./routes/breeding'));
app.use('/api/achievements', require('./routes/achievements'));
app.use('/api/gacha', require('./routes/gacha'));
app.use('/api/pois', require('./routes/pois'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', game: 'Pokemon VN GO' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎮 Pokemon VN GO server running on port ${PORT}`);
});
