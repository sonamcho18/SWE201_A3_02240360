import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from './Icon';
import { theme } from '../utils/theme';

interface StarRatingProps {
  value: number; // 0-5
  size?: number;
  onChange?: (value: number) => void; // omit for read-only display
}

/** Five-star rating. Editable when onChange is provided, otherwise read-only. */
export default function StarRating({ value, size = 20, onChange }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <View style={styles.row}>
      {stars.map((n) => {
        const filled = n <= value;
        const star = (
          <Icon
            name={filled ? 'star' : 'star-outline'}
            size={size}
            color={filled ? theme.colors.star : theme.colors.textMuted}
          />
        );
        if (!onChange) {
          return <View key={n} style={styles.star}>{star}</View>;
        }
        return (
          <TouchableOpacity
            key={n}
            onPress={() => onChange(n === value ? 0 : n)}
            style={styles.star}
            hitSlop={4}
          >
            {star}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
  star: { padding: 1 },
});
