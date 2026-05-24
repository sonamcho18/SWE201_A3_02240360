import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { EmptyState } from '../components/StateViews';
import { useAppDispatch, useBookById, useAuthors } from '../state/store';
import { deleteBook } from '../api/books';
import { theme } from '../utils/theme';
import type { BookDetailProps } from '../navigation/types';
import type { ApiError } from '../types';

/** Detail view for a single book: shows everything, offers Edit + Delete. */
export default function BookDetailScreen({ route, navigation }: BookDetailProps) {
  const { id } = route.params;
  const book = useBookById(id);
  const authors = useAuthors();
  const dispatch = useAppDispatch();
  const [deleting, setDeleting] = useState(false);

  if (!book) {
    return (
      <EmptyState
        icon="help-circle-outline"
        title="Book not found"
        subtitle="It may have been removed."
        action={<Button title="Go Back" icon="arrow-back" onPress={() => navigation.goBack()} style={{ marginTop: 16 }} />}
      />
    );
  }

  const author = authors.find((a) => String(a.id) === String(book.authorId));

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteBook(book.id);
      dispatch({ type: 'REMOVE_BOOK', payload: book.id });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Delete failed', (e as ApiError).message || 'Could not delete the book.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert('Remove book', `Remove "${book.title}" from your library?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: handleDelete },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {author ? author.name : 'Unknown author'}</Text>

      <View style={styles.badgeRow}>
        <StatusBadge status={book.status} />
      </View>

      <View style={styles.section}>
        <Field icon="pricetag-outline" label="Genre" value={book.genre || 'Uncategorized'} />
      </View>

      <View style={styles.section}>
        <Label icon="star-outline" text="Rating" />
        {book.rating > 0 ? (
          <View style={{ marginTop: 6 }}>
            <StarRating value={book.rating} size={22} />
          </View>
        ) : (
          <Text style={styles.value}>Not rated yet</Text>
        )}
      </View>

      <View style={styles.section}>
        <Label icon="document-text-outline" text="Notes" />
        <Text style={styles.value}>{book.notes ? book.notes : 'No notes added.'}</Text>
      </View>

      {book.createdAt ? (
        <View style={styles.section}>
          <Field icon="calendar-outline" label="Added" value={new Date(book.createdAt).toLocaleDateString()} />
        </View>
      ) : null}

      <Button
        title="Edit Book"
        icon="create-outline"
        onPress={() => navigation.navigate('BookForm', { mode: 'edit', id: book.id })}
        style={{ marginTop: 24 }}
      />
      <Button
        title="Remove Book"
        icon="trash-outline"
        variant="danger"
        loading={deleting}
        onPress={confirmDelete}
        style={{ marginTop: 12 }}
      />
    </ScrollView>
  );
}

function Label({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.labelRow}>
      <Icon name={icon} size={15} color={theme.colors.textMuted} />
      <Text style={styles.label}>{text}</Text>
    </View>
  );
}

function Field({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <>
      <Label icon={icon} text={label} />
      <Text style={styles.value}>{value}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 24 },
  title: { fontFamily: theme.serif, fontSize: 26, fontWeight: '700', color: theme.colors.text },
  author: { fontSize: 16, color: theme.colors.textMuted, fontStyle: 'italic', marginTop: 4 },
  badgeRow: { marginTop: 12 },
  section: { marginTop: 20 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: { fontSize: 16, color: theme.colors.text, marginTop: 6, lineHeight: 22 },
});
