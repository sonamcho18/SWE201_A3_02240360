import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from './Icon';
import { statusMeta } from '../utils/theme';
import type { ReadingStatus } from '../types';

/** Small pill (icon + label) showing a book's reading status. */
export default function StatusBadge({ status }: { status: ReadingStatus }) {
  const meta = statusMeta(status);
  return (
    <View style={[styles.badge, { backgroundColor: meta.color + '1A', borderColor: meta.color }]}>
      <Icon name={meta.icon} size={12} color={meta.color} />
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: { fontSize: 11, fontWeight: '700' },
});
