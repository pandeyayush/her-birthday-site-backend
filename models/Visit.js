import mongoose from 'mongoose';

const VisitSchema = new mongoose.Schema({
  visitId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  endedAt: {
    type: Date,
  },
  duration: {
    type: Number,
    default: 0, // in seconds
  },
  completed: {
    type: Boolean,
    default: false,
  },
  device: {
    type: String,
    default: 'Unknown',
  },
  browser: {
    type: String,
    default: 'Unknown',
  },
  operatingSystem: {
    type: String,
    default: 'Unknown',
  },
  screenResolution: {
    type: String,
    default: 'Unknown',
  },
  language: {
    type: String,
    default: 'Unknown',
  },
  timezone: {
    type: String,
    default: 'Unknown',
  },
  userAgent: {
    type: String,
  },
  firstVisit: {
    type: Boolean,
    default: false,
  },
  totalEvents: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Visit || mongoose.model('Visit', VisitSchema);
