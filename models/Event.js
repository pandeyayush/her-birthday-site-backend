import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
  visitId: {
    type: String,
    required: true,
    index: true,
  },
  event: {
    type: String,
    required: true,
  },
  section: {
    type: String,
    required: true,
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
