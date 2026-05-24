import type { Credentials, BookInput } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuth(values: Credentials): Partial<Record<keyof Credentials, string>> {
  const errors: Partial<Record<keyof Credentials, string>> = {};
  if (!values.email || !values.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters.';
  }
  return errors;
}

export function validateBook(values: BookInput): Partial<Record<keyof BookInput, string>> {
  const errors: Partial<Record<keyof BookInput, string>> = {};
  const title = (values.title || '').trim();
  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  } else if (title.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  if (!values.authorId) {
    errors.authorId = 'Please choose an author.';
  }

  if (!values.genre || !values.genre.trim()) {
    errors.genre = 'Genre is required.';
  }

  if (values.notes && values.notes.length > 500) {
    errors.notes = 'Notes must be 500 characters or fewer.';
  }
  return errors;
}
