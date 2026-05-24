import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import StatusBadge from './StatusBadge';
import StarRating from './StarRating';
import Icon from './Icon';
import { theme, statusMeta } from '../utils/theme';
import type { Book } from '../types';

interface BookCardProps {
  book: Book;
  authorName?: string;
  onPress: () => void;
}

/** A book list item styled like a spine: a colored edge keyed to reading status. */
export default function BookCard({ book, authorName, onPress }: BookCardProps) {
  const spineColor = statusMeta(book.status).color;
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={onPress}>
      {/* colored spine */}
      <View style={[styles.spine, { backgroundColor: spineColor }]} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          by {authorName || 'Unknown author'}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.genrePill}>
            <Icon name="pricetag-outline" size={11} color={theme.colors.accent} />
            <Text style={styles.genre}>{book.genre || 'Uncategorized'}</Text>
          </View>
          <StatusBadge status={book.status} />
        </View>

        {book.rating > 0 ? (
          <View style={styles.ratingRow}>
            <StarRating value={book.rating} size={14} />
          </View>
        ) : null}
      </View>
      <Icon name="chevron-forward" size={20} color={theme.colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  spine: { width: 6, alignSelf: 'stretch' },
  body: { flex: 1, padding: 14, paddingLeft: 14 },
  title: { fontFamily: theme.serif, fontSize: 17, fontWeight: '700', color: theme.colors.text },
  author: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2, fontStyle: 'italic' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  genrePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.accent + '18',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  genre: { fontSize: 11, color: theme.colors.accent, fontWeight: '700' },
  ratingRow: { marginTop: 8 },
});
