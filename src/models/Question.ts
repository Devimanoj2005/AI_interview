import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuestion extends Document {
  interviewId: mongoose.Types.ObjectId;
  questionText: string;
  order: number;
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    interviewId: {
      type: Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
    },
    questionText: { type: String, required: true },
    order: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Question: Model<IQuestion> =
  mongoose.models.Question ||
  mongoose.model<IQuestion>('Question', QuestionSchema);
