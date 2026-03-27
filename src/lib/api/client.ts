export interface IInterview {
  _id: string;
  user_id?: string;
  role: string;
  level: string;
  tech_stack?: string[];
  techStack?: string[]; // for backwards compatibility on frontend
  status?: string;
  question_count?: number;
  numberOfQuestions?: number;
  createdAt?: string;
  [key: string]: any;
}

export interface IQuestion {
  _id: string;
  role: string;
  level: string;
  category: string;
  text: string;
  difficulty: number;
  tags?: string[];
  [key: string]: any;
}

export interface ITranscript {
  _id: string;
  session_id: string;
  user_id?: string;
  content: { speaker: string; text: string }[];
  duration_seconds?: number;
  createdAt?: string;
  [key: string]: any;
}

export interface IFeedback {
  _id: string;
  session_id: string;
  overall_score: number;
  technical_score?: number;
  communication_score?: number;
  confidence_score?: number;
  problem_solving_score?: number;
  question_scores?: { question: string; score: number }[];
  strengths?: string[];
  weaknesses?: string[];
  suggestions?: string[];
  summary?: string;
  createdAt?: string;
  [key: string]: any;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  avatar_url?: string;
  provider?: string;
  role?: string;
  isGuest?: boolean;
  skills?: string[];
  display_name?: string;
  createdAt?: string;
  [key: string]: any;
}

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

async function fetcher<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = await response.json();
  return data;
}

export const apiClient = {
  // Auth
  register: (data: any) =>
    fetcher<{ id: string; name: string; email: string; role: string }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  // Interviews
  getInterviews: (page = 1, limit = 10) =>
    fetcher<{ interviews: IInterview[] }>(
      `/api/interviews?page=${page}&limit=${limit}`
    ),

  getInterview: (id: string) =>
    fetcher<{ interview: IInterview; questions: IQuestion[] }>(
      `/api/interviews/${id}`
    ),

  createInterview: (data: {
    role: string;
    level: string;
    techStack: string[];
    numberOfQuestions: number;
  }) => fetcher<IInterview>('/api/interviews', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  updateInterview: (id: string, data: Partial<IInterview>) =>
    fetcher<IInterview>(`/api/interviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteInterview: (id: string) =>
    fetcher<{ message: string }>(`/api/interviews/${id}`, {
      method: 'DELETE',
    }),

  // Transcripts
  getTranscripts: (interviewId: string) =>
    fetcher<ITranscript[]>(`/api/transcripts/${interviewId}`),

  saveTranscript: (data: {
    interviewId: string;
    speaker: 'AI' | 'User';
    message: string;
  }) =>
    fetcher<ITranscript>('/api/transcripts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Feedback
  getFeedback: (interviewId: string) =>
    fetcher<IFeedback>(`/api/feedback/${interviewId}`),

  generateFeedback: (interviewId: string) =>
    fetcher<IFeedback>('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({ interviewId }),
    }),

  // User
  getUserProfile: () => fetcher<IUser>('/api/user/profile'),

  updateUserProfile: (data: Partial<IUser>) =>
    fetcher<IUser>('/api/user/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};
