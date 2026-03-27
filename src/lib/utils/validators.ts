import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createInterviewSchema = z.object({
  role: z.string().min(2, 'Role must be defined'),
  level: z.enum(['Intern', 'Junior', 'Mid', 'Senior']),
  techStack: z.array(z.string()).min(1, 'At least one tech stack item required'),
  numberOfQuestions: z.number().min(1).max(20),
});

export const updateInterviewSchema = z.object({
  status: z.enum(['pending', 'active', 'completed']).optional(),
  score: z.number().min(0).max(100).optional(),
});

export const createTranscriptSchema = z.object({
  interviewId: z.string().min(1, 'Interview ID is required'),
  speaker: z.enum(['AI', 'User']),
  message: z.string().min(1, 'Message is required'),
});

export const createFeedbackSchema = z.object({
  interviewId: z.string().min(1, 'Interview ID is required'),
});

export const updateUserProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  image: z.string().url('Invalid image URL').optional(),
});
