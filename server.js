const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middleware
// Allow CORS from the configured client URL in production, but during local development
// allow any origin so the frontend dev server (which may change ports) can connect.
const corsOptions = process.env.NODE_ENV === 'production'
  ? { origin: process.env.CLIENT_URL }
  : { origin: (origin, callback) => callback(null, true), credentials: true };
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

// MongoDB user schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const inMemoryUsers = [];
const inMemoryProjects = [];

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  studentName: { type: String, required: true, trim: true },
  githubLink: { type: String, required: true, trim: true },
  imageUrl: {
    type: String,
    default: 'https://via.placeholder.com/1200x700?text=SkillForge+Project'
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

const Project = mongoose.model('Project', projectSchema);

const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication token is required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const isMongoConnected = () => mongoose.connection.readyState === 1;

const createUserRecord = async (userData) => {
  if (isMongoConnected()) {
    return User.create(userData);
  }

  const existingUser = inMemoryUsers.find((user) => user.email === userData.email);
  if (existingUser) {
    throw new Error('User already exists with this email');
  }

  const user = {
    _id: new mongoose.Types.ObjectId().toString(),
    ...userData,
    createdAt: new Date()
  };

  inMemoryUsers.push(user);
  return user;
};

const findUserRecord = async (email) => {
  if (isMongoConnected()) {
    return User.findOne({ email });
  }

  return inMemoryUsers.find((user) => user.email === email) || null;
};

const createProjectRecord = async (projectData) => {
  if (isMongoConnected()) {
    return Project.create(projectData);
  }

  const project = {
    _id: new mongoose.Types.ObjectId().toString(),
    ...projectData,
    createdAt: new Date()
  };

  inMemoryProjects.push(project);
  return project;
};

const listProjectsRecord = async (filter = {}) => {
  if (isMongoConnected()) {
    return Project.find(filter).populate('owner', 'name email').sort({ createdAt: -1 });
  }

  const categoryFilter = filter.category ? filter.category : '';
  return inMemoryProjects
    .filter((project) => {
      if (!categoryFilter) return true;
      return project.category.toLowerCase().includes(categoryFilter.toLowerCase());
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const listUserProjectsRecord = async (ownerId) => {
  if (isMongoConnected()) {
    return Project.find({ owner: ownerId }).sort({ createdAt: -1 });
  }

  return inMemoryProjects
    .filter((project) => project.owner.toString() === ownerId.toString())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'SkillForge Hub API is running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is healthy' });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const existingUser = await findUserRecord(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUserRecord({
      name,
      email,
      password: hashedPassword
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await findUserRecord(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

app.post('/api/projects', authenticateUser, async (req, res) => {
  try {
    const { title, description, category, studentName, githubLink, imageUrl } = req.body;

    if (!title || !description || !category || !studentName || !githubLink) {
      return res.status(400).json({ message: 'Please provide title, description, category, student name, and GitHub link' });
    }

    const project = await createProjectRecord({
      title,
      description,
      category,
      studentName,
      githubLink,
      imageUrl,
      owner: req.userId
    });

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Project creation error:', error);
    res.status(500).json({ message: 'Project creation failed', error: error.message });
  }
});

app.get('/api/projects', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category
      ? { category: { $regex: new RegExp(category, 'i') } }
      : {};

    const projects = await listProjectsRecord(filter);

    res.json({
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error('Project list error:', error);
    res.status(500).json({ message: 'Failed to fetch projects', error: error.message });
  }
});

app.get('/api/projects/my-projects', authenticateUser, async (req, res) => {
  try {
    const projects = await listUserProjectsRecord(req.userId);

    res.json({
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error('My projects error:', error);
    res.status(500).json({ message: 'Failed to fetch your projects', error: error.message });
  }
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  });

const startServer = (port = PORT) => {
  const server = app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const fallbackPort = port + 1;
      console.error(`Port ${port} is already in use. Trying ${fallbackPort} instead...`);
      server.close(() => startServer(fallbackPort));
    } else {
      console.error('Server error:', error);
      process.exit(1);
    }
  });
};

startServer();
