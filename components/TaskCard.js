import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import colors from '../constants/colors';
import PriorityBadge from './PriorityBadge';

function ActionButton({ icon, label, onPress, textColor = colors.textPrimary }) {
  return (
    <Pressable onPress={onPress} style={styles.actionButton}>
      <Ionicons color={textColor} name={icon} size={16} />
      <Text style={[styles.actionText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

function formatDate(value) {
  if (!value) {
    return 'No due date';
  }

  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function TaskCard({ task, onDelete, onEdit, onToggleStatus }) {
  const isCompleted = task.status === 'completed';

  return (
    <View style={[styles.card, isCompleted && styles.completedCard]}>
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <Text numberOfLines={1} style={[styles.title, isCompleted && styles.completedTitle]}>
            {task.title}
          </Text>
          <Text style={styles.subtleText}>
            Created {formatDate(task.created_at)}
          </Text>
        </View>
        <PriorityBadge priority={task.priority} />
      </View>

      {!!task.description && (
        <Text numberOfLines={3} style={styles.description}>
          {task.description}
        </Text>
      )}

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons color={colors.textSecondary} name="calendar-outline" size={16} />
          <Text style={styles.metaText}>{formatDate(task.due_date)}</Text>
        </View>
        <View style={[styles.statusPill, isCompleted ? styles.donePill : styles.pendingPill]}>
          <Text style={[styles.statusText, isCompleted ? styles.doneText : styles.pendingText]}>
            {isCompleted ? 'Completed' : 'Pending'}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <ActionButton
          icon={isCompleted ? 'refresh-outline' : 'checkmark-circle-outline'}
          label={isCompleted ? 'Pending' : 'Complete'}
          onPress={onToggleStatus}
          textColor={isCompleted ? colors.warning : colors.success}
        />
        <ActionButton icon="create-outline" label="Edit" onPress={onEdit} />
        <ActionButton icon="trash-outline" label="Delete" onPress={onDelete} textColor={colors.danger} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    padding: 18,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  completedCard: {
    opacity: 0.88,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  titleWrap: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
  },
  subtleText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 14,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginLeft: 8,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pendingPill: {
    backgroundColor: colors.warningSoft,
  },
  donePill: {
    backgroundColor: colors.successSoft,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pendingText: {
    color: colors.warning,
  },
  doneText: {
    color: colors.success,
  },
  actions: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 16,
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: 4,
    paddingVertical: 10,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});
