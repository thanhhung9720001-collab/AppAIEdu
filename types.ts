export enum ViewState {
  HOME = 'HOME',
  CHUNKER = 'CHUNKER',
  DEBUGGER = 'DEBUGGER',
  GUIDE = 'GUIDE', // Changed from RADAR
  LIBRARY = 'LIBRARY',
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  studentId?: string; // Added optional studentId
  loginMethod: 'google' | 'face' | 'email';
}

// Interface for storing user credentials locally
export interface RegisteredUser {
  id: string;
  studentId: string;
  name: string;
  email: string;
  password: string; // In real app, this should be hashed
  avatar: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface ChunkingResult {
  title?: string;
  summary: string;
  flashcards: Flashcard[];
}

export interface SavedSession {
  id: string;
  title: string;
  timestamp: number;
  data: ChunkingResult;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// New Interface for Study Guide
export interface SubjectGuide {
  subjectName: string;
  roadmap: { step: string; description: string }[];
  keywords: string[];
  resources: { name: string; url: string; note: string }[];
  tips: string;
}

// Interface for Career Radar
export interface CareerInsight {
  matchPercentage: number;
  salaryRange: string;
  missingSkills: string[];
  advice: string;
  outdatedContent: string[];
}

export const SUBJECTS = [
  // Học kỳ 1
  { id: 'ai_intro', name: 'Tổng quan về trí tuệ nhân tạo', role: 'AI Researcher / Engineer' },
  { id: 'it_intro', name: 'Nhập môn công nghệ thông tin', role: 'IT Support / General IT' },
  
  // Học kỳ 2
  { id: 'prog_intro', name: 'Nhập môn lập trình (C/C++)', role: 'Software Developer (C++)' },
  { id: 'data_science_sql', name: 'Nhập môn Khoa học dữ liệu (SQL)', role: 'Data Analyst' },
  { id: 'data_preprocessing', name: 'Tiền xử lý dữ liệu', role: 'Data Engineer' },
  
  // Học kỳ 3
  { id: 'data_viz', name: 'Phân tích và trực quan hóa dữ liệu (PowerBI/Tableau)', role: 'BI Analyst' },
  { id: 'dsa', name: 'Cấu trúc dữ liệu và giải thuật (Java)', role: 'Backend Developer (Java)' },
  { id: 'project_1', name: 'Dự án 1', role: 'Fullstack Developer' },
  
  // Học kỳ 4
  { id: 'web_dev', name: 'Xây dựng trang web (HTML/CSS/JS)', role: 'Frontend Developer' },
  { id: 'ml_basic', name: 'Máy học cơ bản (Machine Learning)', role: 'Machine Learning Engineer' },
  { id: 'ai_python', name: 'Phát triển ứng dụng AI với Python', role: 'AI Application Developer' },
  
  // Học kỳ 5
  { id: 'deep_learning', name: 'Học sâu (Deep Learning)', role: 'Deep Learning Specialist' },
  { id: 'nlp', name: 'Ứng dụng Xử lý ngôn ngữ tự nhiên (NLP)', role: 'NLP Engineer' },
  { id: 'computer_vision', name: 'Thị giác máy tính', role: 'Computer Vision Engineer' },
  { id: 'ai_testing', name: 'Đánh giá và kiểm thử mô hình AI', role: 'AI QA Engineer' },
];