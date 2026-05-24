/** Reading status of a book. */
export type ReadingStatus = 'to-read' | 'reading' | 'finished';

/** Primary entity. */
export interface Book {
  id: string;
  title: string;
  authorId: string;
  genre: string;
  status: ReadingStatus;
  rating: number; // 0-5; 0 means unrated
  notes: string;
  createdAt: string; // ISO date string
}

/** Secondary entity (a Book has one Author). */
export interface Author {
  id: string;
  name: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthData {
  token: string;
  user: User;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Filter {
  status: ReadingStatus | 'all';
  query: string;
}

export type ApiErrorType = 'validation' | 'server' | 'network' | 'timeout' | 'cancel';

export interface ApiError {
  type: ApiErrorType;
  message: string;
  status?: number;
}

/** Payload used when creating/updating a book (no id/createdAt). */
export interface BookInput {
  title: string;
  authorId: string;
  genre: string;
  status: ReadingStatus;
  rating: number;
  notes: string;
}
