import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import InputField from '../components/InputField';
import Button from '../components/Button';
import Icon from '../components/Icon';
import StarRating from '../components/StarRating';
import { useForm } from '../hooks/useForm';
import { useAppDispatch, useBookById, useAuthors } from '../state/store';
import { createBook, updateBook } from '../api/books';
import { validateBook } from '../utils/validation';
import { theme, statusMeta } from '../utils/theme';
import { READING_STATUSES } from '../config';
import type { BookFormProps } from '../navigation/types';
import type { BookInput, ReadingStatus, ApiError } from '../types';

/** Create OR edit a book depending on route.params.mode. */
export default function BookFormScreen({ route, navigation }: BookFormProps) {
  const params = route.params;
  const isEdit = params.mode === 'edit';
  const editId = params.mode === 'edit' ? params.id : undefined;

  const existing = useBookById(editId ?? '');
  const authors = useAuthors();
  const dispatch = useAppDispatch();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<BookInput>(
    {
      title: isEdit && existing ? existing.title : '',
      authorId: isEdit && existing ? String(existing.authorId) : '',
      genre: isEdit && existing ? existing.genre : '',
      status: isEdit && existing ? existing.status : 'to-read',
      rating: isEdit && existing ? existing.rating : 0,
      notes: isEdit && existing ? existing.notes : '',
    },
    validateBook
  );

  const onSubmit = async () => {
    if (!form.validateAll()) return;
    setSubmitting(true);
    const payload: BookInput = {
      title: form.values.title.trim(),
      authorId: form.values.authorId,
      genre: form.values.genre.trim(),
      status: form.values.status,
      rating: form.values.rating,
      notes: form.values.notes.trim(),
    };
    try {
      if (isEdit && editId) {
        const updated = await updateBook(editId, payload);
        dispatch({ type: 'UPDATE_BOOK', payload: updated });
      } else {
        const created = await createBook(payload);
        dispatch({ type: 'ADD_BOOK', payload: created });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert(
        isEdit ? 'Update failed' : 'Create failed',
        (e as ApiError).message || 'Could not save the book.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <InputField
          label="Title *"
          icon="book-outline"
          value={form.values.title}
          onChangeText={(t) => form.handleChange('title', t)}
          onBlur={() => form.handleBlur('title')}
          error={form.errors.title}
          touched={form.touched.title}
          placeholder="e.g. The Hobbit"
          maxLength={100}
        />

        {/* Author picker (secondary entity) */}
        <Text style={styles.label}>Author *</Text>
        <View style={styles.row}>
          {authors.map((a) => {
            const active = String(form.values.authorId) === String(a.id);
            return (
              <TouchableOpacity
                key={a.id}
                onPress={() => form.handleChange('authorId', String(a.id))}
                style={[styles.option, active && styles.optionActive]}
              >
                <Text style={[styles.optionText, active && styles.optionTextActive]}>{a.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {form.touched.authorId && form.errors.authorId ? (
          <Text style={styles.error}>{form.errors.authorId}</Text>
        ) : null}

        <InputField
          label="Genre *"
          icon="pricetag-outline"
          value={form.values.genre}
          onChangeText={(t) => form.handleChange('genre', t)}
          onBlur={() => form.handleBlur('genre')}
          error={form.errors.genre}
          touched={form.touched.genre}
          placeholder="e.g. Fantasy"
          maxLength={40}
        />

        {/* Status picker */}
        <Text style={styles.label}>Reading status</Text>
        <View style={styles.row}>
          {READING_STATUSES.map((s: ReadingStatus) => {
            const active = form.values.status === s;
            const meta = statusMeta(s);
            return (
              <TouchableOpacity
                key={s}
                onPress={() => form.handleChange('status', s)}
                style={[styles.option, active && styles.optionActive]}
              >
                <Icon name={meta.icon} size={15} color={active ? theme.colors.surface : theme.colors.textMuted} />
                <Text style={[styles.optionText, active && styles.optionTextActive]}>{meta.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Rating */}
        <Text style={styles.label}>Your rating</Text>
        <View style={styles.ratingBox}>
          <StarRating value={form.values.rating} size={30} onChange={(v) => form.handleChange('rating', v)} />
          <Text style={styles.ratingHint}>
            {form.values.rating > 0 ? `${form.values.rating} / 5` : 'Tap to rate (optional)'}
          </Text>
        </View>

        <InputField
          label="Notes"
          value={form.values.notes}
          onChangeText={(t) => form.handleChange('notes', t)}
          onBlur={() => form.handleBlur('notes')}
          error={form.errors.notes}
          touched={form.touched.notes}
          placeholder="Thoughts, quotes, where you stopped..."
          multiline
          maxLength={500}
        />

        <Button
          title={isEdit ? 'Save Changes' : 'Add to Library'}
          icon={isEdit ? 'save-outline' : 'add'}
          onPress={onSubmit}
          loading={submitting}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 24 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  optionActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  optionText: { color: theme.colors.textMuted, fontWeight: '700' },
  optionTextActive: { color: theme.colors.surface },
  error: { color: theme.colors.danger, fontSize: 13, marginTop: -10, marginBottom: 14 },
  ratingBox: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  ratingHint: { color: theme.colors.textMuted, fontSize: 13 },
});
