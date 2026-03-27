import { Schema, model, models, Types } from 'mongoose';

const InterviewSchema = new Schema({
  userId: {
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    required: true,
  },
  techStack: {
    type: [String],
    required: true,
  },
  questions: {
    type: [String],
    default: [],
  },
  score: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Interview = models.Interview || model('Interview', InterviewSchema);

export default Interview;
