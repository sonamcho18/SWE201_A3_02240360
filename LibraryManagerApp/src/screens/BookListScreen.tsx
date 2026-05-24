import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import BookCard from '../components/BookCard';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { Loading, ErrorView, EmptyState } from '../components/StateViews';
import { fetchBooks } from '../api/books';
import { fetchAuthors } from '../api/authors';
import { useAppDispatch, useBooks, useAuthors, useFilter } from '../state/store';
import { saveFilter } from '../state/persistence';
import { theme, statusMeta } from '../utils/theme';
import { READING_STATUSES } from '../config';
import type { BookListProps } from '../navigation/types';
import type { ReadingStatus } from '../types';

type StatusFilter = ReadingStatus | 'all';

/** Primary list screen: fetches books + authors on focus, with search and status filter. */
export default function BookListScreen({ navigation }: BookListProps) {
  const dispatch = useAppDispatch();
  const books = useBooks();
  const authors = useAuthors();
  const filter = useFilter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const [bookData, authorData] = await Promise.all([
        fetchBooks(controller.signal),
        fetchAuthors(controller.signal),
      ]);
      dispatch({ type: 'SET_BOOKS', payload: bookData });
      dispatch({ type: 'SET_AUTHORS', payload: authorData });
    } catch (e) {
      const err = e as { type?: string; message?: string };
      if (err && err.type === 'cancel') return;
      setError(err && err.message ? err.message : 'Failed to load books.');
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        if (controllerRef.current) controllerRef.current.abort();
      };
    }, [load])
  );

  const setStatusFilter = (status: StatusFilter) => {
    const next = { ...filter, status };
    dispatch({ type: 'SET_FILTER', payload: { status } });
    void saveFilter(next);
  };

  const setQuery = (query: string) => {
    dispatch({ type: 'SET_FILTER', payload: { query } });
  };

  const authorName = useMemo(() => {
    const map: Record<string, string> = {};
    authors.forEach((a) => {
      map[String(a.id)] = a.name;
    });
    return map;
  }, [authors]);

  const visibleBooks = useMemo(() => {
    const q = (filter.query || '').trim().toLowerCase();
    return books.filter((b) => {
      const matchesStatus = filter.status === 'all' || b.status === filter.status;
      const aName = (authorName[String(b.authorId)] || '').toLowerCase();
      const matchesQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        aName.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [books, filter, authorName]);

  if (loading && books.length === 0) {
    return <Loading message="Loading your shelf..." />;
  }
  if (error && books.length === 0) {
    return <ErrorView message={error} onRetry={load} />;
  }

  const chips: StatusFilter[] = ['all', ...READING_STATUSES];

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <Icon name="search" size={18} color={theme.colors.textMuted} />
        <TextInput
          style={styles.search}
          placeholder="Search title, author, or genre..."
          placeholderTextColor={theme.colors.textMuted}
          value={filter.query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.filterRow}>
        {chips.map((status) => {
          const active = filter.status === status;
          const label = status === 'all' ? 'All' : statusMeta(status).label;
          return (
            <TouchableOpacity
              key={status}
              onPress={() => setStatusFilter(status)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {visibleBooks.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="No books found"
          subtitle={
            books.length === 0
              ? 'Add your first book to start your shelf.'
              : 'Try a different search or filter.'
          }
          action={
            <Button
              title="Add Book"
              icon="add"
              onPress={() => navigation.navigate('BookForm', { mode: 'create' })}
              style={{ marginTop: 16, paddingHorizontal: 32 }}
            />
          }
        />
      ) : (
        <FlatList
          data={visibleBooks}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={load}
          renderItem={({ item }) => (
            <BookCard
              book={item}
              authorName={authorName[String(item.authorId)]}
              onPress={() => navigation.navigate('BookDetail', { id: item.id })}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('BookForm', { mode: 'create' })}
        activeOpacity={0.85}
      >
        <Icon name="add" size={28} color={theme.colors.surface} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    paddingHorizontal: 14,
  },
  search: { flex: 1, paddingVertical: 11, fontSize: 15, color: theme.colors.text },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginBottom: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipText: { color: theme.colors.textMuted, fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: theme.colors.surface },
  list: { padding: 16, paddingTop: 8, paddingBottom: 96 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
});
