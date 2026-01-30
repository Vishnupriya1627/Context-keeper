import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  codeChanges: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  filesChanged: [{
    type: String,
  }],
  summary: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

export default mongoose.model('Session', sessionSchema);