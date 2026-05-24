import client from './client';
import type { Book, BookInput } from '../types';

/**
 * Book API service. Returns typed data or throws a normalized ApiError.
 * Endpoints (JSON Server):
 *   GET /books, GET /books/:id, POST /books, PATCH /books/:id, DELETE /books/:id
 */

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  const res = await client.get<Book[]>('/books', {
    params: { _sort: 'createdAt', _order: 'desc' },
    signal,
  });
  return res.data;
}

export async function fetchBookById(id: string, signal?: AbortSignal): Promise<Book> {
  const res = await client.get<Book>(`/books/${id}`, { signal });
  return res.data;
}

export async function createBook(payload: BookInput, signal?: AbortSignal): Promise<Book> {
  const body = { ...payload, createdAt: new Date().toISOString() };
  const res = await client.post<Book>('/books', body, { signal });
  return res.data;
}

export async function updateBook(
  id: string,
  payload: Partial<BookInput>,
  signal?: AbortSignal
): Promise<Book> {
  const res = await client.patch<Book>(`/books/${id}`, payload, { signal });
  return res.data;
}

export async function deleteBook(id: string, signal?: AbortSignal): Promise<string> {
  await client.delete(`/books/${id}`, { signal });
  return id;
}
