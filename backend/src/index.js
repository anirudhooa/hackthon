/**
 * SCCMS Backend - Mock Server API
 * Smart City Complaint Management System
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// --- MOCK DATA ---
const mockComplaints = [
  { id: 'c1', category: 'Pothole', title: 'Deep pothole on Main Street', status: 'pending', date: '2025-02-18', address: '123 Main St' },
  { id: 'c2', category: 'Drainage', title: 'Blocked drain in sector 4', status: 'resolved', date: '2025-02-15', address: 'Sector 4 Market' }
];

const mockProjects = [
  { id: 'p1', title: 'Road Widening - Main Street', desc: 'Expanding the main arterial road to ease traffic.', status: 'Planning Phase', votesUp: 1234, votesDown: 89, date: 'Q3 2025' },
  { id: 'p2', title: 'New Public Library Construction', desc: 'Building a modern 4-story library in Downtown district.', status: 'Active Construction', votesUp: 5420, votesDown: 12, date: 'ETA: Dec 2026' }
];

const mockEvents = [
  { id: 'e1', title: 'City Cleanup Drive', desc: 'Join us to clean up the Central Park.', date: 'March 15, 2025', host: 'Parks Dept', attendees: 145 },
  { id: 'e2', title: 'Townhall Meeting', desc: 'Monthly Q&A with the Mayor regarding city budget.', date: 'April 2, 2025', host: 'Mayor Office', attendees: 320 }
];

// --- ROUTES ---

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Auth - Tester Accounts
app.post('/api/auth/login', (req, res) => {
  const { type, aadhaar, otp, email, password } = req.body;

  if (type === 'citizen' && aadhaar === '123456789012' && otp === '123456') {
    return res.json({ token: 'mock-token-citizen', user: { name: 'Test Citizen', role: 'citizen' } });
  }

  if (type === 'admin' && email === 'admin@sccms.gov' && password === 'admin') {
    return res.json({ token: 'mock-token-admin', user: { name: 'City Admin', role: 'admin' } });
  }

  res.status(401).json({ error: 'Invalid credentials. Use the provided test accounts.' });
});

// Complaints
app.get('/api/complaints', (req, res) => res.json(mockComplaints));
app.post('/api/complaints', (req, res) => {
  const newComplaint = { id: crypto.randomUUID(), ...req.body, status: 'pending', date: new Date().toISOString().split('T')[0] };
  mockComplaints.unshift(newComplaint);
  res.status(201).json(newComplaint);
});

// Projects
app.get('/api/projects', (req, res) => res.json(mockProjects));
app.post('/api/projects/:id/vote', (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // 'up' or 'down'
  const project = mockProjects.find(p => p.id === id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  if (type === 'up') project.votesUp += 1;
  else if (type === 'down') project.votesDown += 1;
  else return res.status(400).json({ error: 'Invalid vote type' });

  res.json(project);
});

// Events
app.get('/api/events', (req, res) => res.json(mockEvents));
app.post('/api/events', (req, res) => {
  const newEvent = { id: crypto.randomUUID(), ...req.body };
  mockEvents.unshift(newEvent);
  res.status(201).json(newEvent);
});
app.post('/api/events/:id/join', (req, res) => {
  const { id } = req.params;
  const event = mockEvents.find(e => e.id === id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  event.attendees += 1;
  res.json(event);
});

// SOS
app.post('/api/sos', (req, res) => {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ error: 'Reason is required' });
  res.status(201).json({ id: crypto.randomUUID(), status: 'active', message: 'SOS received.' });
});

// Fallback handlers
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`SCCMS Mock API running at http://localhost:${PORT}`);
});
