import { Schema, model, models, Types } from 'mongoose';

const TranscriptSchema = new Schema({
  interviewId: {
    type: Types.ObjectId,
    ref: 'Interview',
    required: true,
  },
  speaker: {
    type: String,
    enum: ['AI', 'User'],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const Transcript = models.Transcript || model('Transcript', TranscriptSchema);

export default Transcript;
