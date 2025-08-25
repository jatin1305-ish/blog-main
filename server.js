const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const cron = require("node-cron");
const User = require('./models/User');
const Post = require('./models/Post');
dotenv.config();

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// === Cloudinary Setup ===
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
const storage = multer.memoryStorage();
const upload = multer({ storage });

app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(fileStr, { folder: "mern_blog" });
    res.json({ url: result.secure_url });
  } catch (err) {
    console.error("Cloudinary upload error:", err.message);
    res.status(500).json({ error: 'Image upload failed', details: err.message });
  }
});

// === Scheduled Publishing (every minute) ===
cron.schedule("* * * * *", async () => {
  const now = new Date();
  await Post.updateMany(
    { status: "scheduled", scheduledFor: { $lte: now } },
    { $set: { status: "published", scheduledFor: null } }
  );
});

// === Load API Routes ===
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', require('./routes/analytics'));

// === MongoDB Connect and Demo Seed ===
mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log('✅ MongoDB connected');
    seedUsers();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });

// === Root Route ===
app.get('/', (req, res) => {
  res.send('🚀 MERN Blog API Running...');
});

// === Start Server ===
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// === Admin/User Demo Seed ===
async function seedUsers() {
  const existingAdmin = await User.findOne({ email: "mohit@gmail.com" });
  const existingUser = await User.findOne({ email: "rohit@gmail.com" });

  if (!existingAdmin) {
    const admin = new User({
      name: "Admin Mohit",
      email: "mohit@gmail.com",
      password: await bcrypt.hash("12345", 10),
      role: "admin"
    });
    await admin.save();
    console.log('✅ Admin user created: mohit@gmail.com | 12345');
  }
  if (!existingUser) {
    const user = new User({
      name: "User Rohit",
      email: "rohit@gmail.com",
      password: await bcrypt.hash("1234", 10),
      role: "user"
    });
    await user.save();
    console.log('✅ Normal user created: rohit@gmail.com | 1234');
  }
}
