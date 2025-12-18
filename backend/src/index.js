import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fetch from 'node-fetch';
import jwt from 'jsonwebtoken';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 4000;

await mongoose.connect(process.env.MONGO_URI);
const {Schema} = mongoose;

const User = mongoose.model('User', new Schema({
  name:String, email:{type:String,unique:true}, passwordHash:String, createdAt:{type:Date,default:Date.now}
}));

const DiaryEntry = mongoose.model('DiaryEntry', new Schema(
  {
    userId: String,
    text: String,
    tags: [String],
    sleepHours: Number,
    steps: Number,
    waterIntake: Number,
    heartRate: Number,
    caloriesBurnt: Number,
  },
  { timestamps: true, collection: "diaryentries" }
));

// Simple auth (demo only) - register/login returns JWT
app.post('/auth/register', async (req,res)=>{
  const {name,email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'email+password required'});
  const user = new User({name,email,passwordHash:password});
  await user.save();
  const token = jwt.sign({id:user._id,email:user.email}, process.env.JWT_SECRET);
  res.json({token,userId:user._id});
});

app.post('/auth/login', async (req,res)=>{
  const {email,password} = req.body;
  const user = await User.findOne({email});
  if(!user || user.passwordHash!==password) return res.status(401).json({error:'invalid'});
  const token = jwt.sign({id:user._id,email:user.email}, process.env.JWT_SECRET);
  res.json({token,userId:user._id});
});

function authMiddleware(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({error:'no auth'});
  const token = auth.replace('Bearer ','')||auth;
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; next();
  }catch(e){return res.status(401).json({error:'invalid token'})}
}

// Basic diary endpoints
app.post('/diary', authMiddleware, async (req,res)=>{
  // Updated to accept structured data
  const { text, tags, steps, sleepHours, waterIntake, heartRate, caloriesBurnt } = req.body;
  const e = new DiaryEntry({
    userId: req.user.id,
    text,
    tags,
    steps: Number(steps) || null,
    sleepHours: Number(sleepHours) || null,
    waterIntake: Number(waterIntake) || null,
    heartRate: Number(heartRate) || null,
    caloriesBurnt: Number(caloriesBurnt) || null,
  });
  await e.save();
  res.json({ok:true,entry:e});
});

app.get('/diary', authMiddleware, async (req,res)=>{
  const entries = await DiaryEntry.find({userId:req.user.id}).sort({timestamp:-1}).limit(200);
  res.json(entries);
});

// Proxy chat to AI service
app.post('/chat/message', authMiddleware, async (req,res)=>{
  const body = { userId: req.user.id, message: req.body.message, sessionId: req.body.sessionId||null };
  const r = await fetch(`${process.env.AI_SERVICE_URL}/chat`, {
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
  });
  const json = await r.json();
  res.json(json);
});

// Endpoint for dashboard chart data
app.get('/api/dashboard', authMiddleware, async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ userId: req.user.id }).sort({ timestamp: 'asc' });

    const dailyData = {};
    const allLabels = new Set();

    const initializeDate = (date) => {
      if (!dailyData[date]) {
        // Initialize all potential metrics to null
        dailyData[date] = {
          steps: null, sleepHours: null, waterIntake: null,
          heartRate: null, caloriesBurnt: null
        };
      }
      allLabels.add(date);
    };

    entries.forEach(entry => {
      // Group data by date using the 'createdAt' timestamp
      const entryDate = entry.createdAt.toISOString().split('T')[0];
      initializeDate(entryDate);

      // Aggregate data directly from the entry's fields
      dailyData[entryDate].steps = (dailyData[entryDate].steps || 0) + (entry.steps || 0);
      dailyData[entryDate].sleepHours = entry.sleepHours; // Overwrite as it's likely a single daily value
      dailyData[entryDate].waterIntake = (dailyData[entryDate].waterIntake || 0) + (entry.waterIntake || 0);
      dailyData[entryDate].heartRate = entry.heartRate; // Assuming we take the last reading for the day
      dailyData[entryDate].caloriesBurnt = (dailyData[entryDate].caloriesBurnt || 0) + (entry.caloriesBurnt || 0);
    });

    const sortedLabels = Array.from(allLabels).sort();

    const stepsData = sortedLabels.map(label => dailyData[label]?.steps);
    const sleepData = sortedLabels.map(label => dailyData[label]?.sleepHours);
    const waterData = sortedLabels.map(label => dailyData[label]?.waterIntake);
    const heartRateData = sortedLabels.map(label => dailyData[label]?.heartRate);
    const caloriesData = sortedLabels.map(label => dailyData[label]?.caloriesBurnt);

    res.json({
      labels: sortedLabels,
      datasets: [
        { label: 'Steps', data: stepsData, tension: 0.3, borderColor: 'rgb(75, 192, 192)', spanGaps: true },
        { label: 'Sleep (Hours)', data: sleepData, tension: 0.3, borderColor: 'rgb(255, 99, 132)', spanGaps: true },
        { label: 'Water (L)', data: waterData, tension: 0.3, borderColor: 'rgb(54, 162, 235)', spanGaps: true },
        { label: 'Heart Rate (bpm)', data: heartRateData, tension: 0.3, borderColor: 'rgb(255, 159, 64)', spanGaps: true },
        { label: 'Calories Burnt', data: caloriesData, tension: 0.3, borderColor: 'rgb(153, 102, 255)', spanGaps: true },
      ],
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// New endpoint to get AI-generated health summary
app.get('/api/summary', authMiddleware, async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ userId: req.user.id }).sort({ timestamp: -1 }).limit(30);
    const r = await fetch(`${process.env.AI_SERVICE_URL}/summarize`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries })
    });
    const summary = await r.json();
    res.json(summary);
  } catch (error) {
    console.error("Error fetching summary:", error);
    res.status(500).json({ error: 'Failed to fetch health summary' });
  }
});

app.listen(PORT, ()=>console.log('Backend running on',PORT));
