import { StyleSheet, Text, View } from 'react-native';

import colors from '../constants/colors';

const PRIORITY_STYLES = {
  High: { backgroundColor: colors.highSoft, textColor: colors.high },
  Medium: { backgroundColor: colors.mediumSoft, textColor: colors.medium },
  Low: { backgroundColor: colors.lowSoft, textColor: colors.low },
};

export default function PriorityBadge({ priority = 'Medium' }) {
  const palette = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;

  return (
    <View style={[styles.badge, { backgroundColor: palette.backgroundColor }]}>
      <Text style={[styles.label, { color: palette.textColor }]}>{priority}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
