import { Schema, model, models, Types } from 'mongoose';

const FeedbackSchema = new Schema({
  interviewId: {
    type: Types.ObjectId,
    ref: 'Interview',
    required: true,
  },
  overallScore: {
    type: Number,
    required: true,
  },
  technicalScore: {
    type: Number,
    required: true,
  },
  communicationScore: {
    type: Number,
    required: true,
  },
  confidenceScore: {
    type: Number,
    required: true,
  },
  strengths: {
    type: [String],
    default: [],
  },
  weaknesses: {
    type: [String],
    default: [],
  },
  suggestions: {
    type: [String],
    default: [],
  },
});

const Feedback = models.Feedback || model('Feedback', FeedbackSchema);

export default Feedback;
