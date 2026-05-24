import client from './client';
import type { Author } from '../types';

/** Author API service (secondary entity). Books reference an author via authorId. */
export async function fetchAuthors(signal?: AbortSignal): Promise<Author[]> {
  const res = await client.get<Author[]>('/authors', { signal });
  return res.data;
}
