import mongoose, { Schema, Document, Model } from 'mongoose';

// ─── User ────────────────────────────────────────────────────────────────────
export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  avatar_url?: string;
  provider: string;
  role: string;
  isGuest: boolean;
  skills?: string[];
  display_name?: string;
  createdAt: Date;
  updatedAt: Date;
}
const UserSchema = new Schema<IUser>(
  {
    name:        { type: String, required: true },
    email:       { type: String, required: true, unique: true },
    password:    { type: String },
    avatar_url:  { type: String },
    display_name:{ type: String },
    skills:      { type: [String], default: [] },
    provider:    { type: String, required: true },
    role:        { type: String, default: 'user' },
    isGuest:     { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// ─── Interview Session ────────────────────────────────────────────────────────
export interface IInterviewSession extends Document {
  user_id: mongoose.Types.ObjectId;
  role: string;
  level: string;
  tech_stack: string[];
  question_count: number;
  status: string;
  duration_seconds?: number;
  transcript?: { speaker: string; text: string }[];
  completed_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}
const InterviewSessionSchema = new Schema<IInterviewSession>(
  {
    user_id:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role:             { type: String, required: true },
    level:            { type: String, required: true },
    tech_stack:       { type: [String], default: [] },
    question_count:   { type: Number, default: 5 },
    status:           { type: String, enum: ['pending','in_progress','completed'], default: 'pending' },
    duration_seconds: { type: Number },
    completed_at:     { type: Date },
    transcript:       { type: [{ speaker: String, text: String }], default: [] },
  },
  { timestamps: true }
);
export const InterviewSession: Model<IInterviewSession> =
  mongoose.models.InterviewSession ||
  mongoose.model<IInterviewSession>('InterviewSession', InterviewSessionSchema);

// ─── Interview Feedback ────────────────────────────────────────────────────────
export interface IInterviewFeedback extends Document {
  session_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  overall_score?: number;
  technical_score?: number;
  communication_score?: number;
  confidence_score?: number;
  problem_solving_score?: number;
  clarity_score?: number;
  depth_score?: number;
  question_scores?: { question: string; score: number }[];
  strengths?: string[];
  weaknesses?: string[];
  suggestions?: string[];
  summary?: string;
  createdAt: Date;
}
const InterviewFeedbackSchema = new Schema<IInterviewFeedback>(
  {
    session_id:             { type: Schema.Types.ObjectId, ref: 'InterviewSession', required: true },
    user_id:                { type: Schema.Types.ObjectId, ref: 'User', required: true },
    overall_score:          { type: Number },
    technical_score:        { type: Number },
    communication_score:    { type: Number },
    confidence_score:       { type: Number },
    problem_solving_score:  { type: Number },
    clarity_score:          { type: Number },
    depth_score:            { type: Number },
    question_scores:        { type: [{ question: String, score: Number }], default: [] },
    strengths:              { type: [String], default: [] },
    weaknesses:             { type: [String], default: [] },
    suggestions:            { type: [String], default: [] },
    summary:                { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
export const InterviewFeedback: Model<IInterviewFeedback> =
  mongoose.models.InterviewFeedback ||
  mongoose.model<IInterviewFeedback>('InterviewFeedback', InterviewFeedbackSchema);

// ─── Questions ────────────────────────────────────────────────────────────────
export interface IQuestion extends Document {
  role: string;
  level: string;
  category: string;
  text: string;
  difficulty: number;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}
const QuestionSchema = new Schema<IQuestion>(
  {
    role:       { type: String, required: true },
    level:      { type: String, required: true },
    category:   { type: String, required: true },
    text:       { type: String, required: true },
    difficulty: { type: Number, default: 1 },
    tags:       { type: [String], default: [] },
  },
  { timestamps: true }
);
export const Question: Model<IQuestion> =
  mongoose.models.Question ||
  mongoose.model<IQuestion>('Question', QuestionSchema);

// ─── Transcript ────────────────────────────────────────────────────────────────
export interface ITranscript extends Document {
  session_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  content: { speaker: string; text: string }[];
  duration_seconds?: number;
  createdAt: Date;
  updatedAt: Date;
}
const TranscriptSchema = new Schema<ITranscript>(
  {
    session_id:       { type: Schema.Types.ObjectId, ref: 'InterviewSession', required: true },
    user_id:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content:          { type: [{ speaker: String, text: String }], default: [] },
    duration_seconds: { type: Number },
  },
  { timestamps: true }
);
export const Transcript: Model<ITranscript> =
  mongoose.models.Transcript ||
  mongoose.model<ITranscript>('Transcript', TranscriptSchema);
