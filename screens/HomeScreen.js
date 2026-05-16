import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FilterTabs from '../components/FilterTabs';
import TaskCard from '../components/TaskCard';
import colors from '../constants/colors';
import { deleteTask, getTasks, toggleTaskStatus } from '../services/taskService';

const SORT_OPTIONS = [
  { label: 'Created', value: 'created_at' },
  { label: 'Due Date', value: 'due_date' },
  { label: 'Priority', value: 'priority' },
];

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

function sortTasks(tasks, activeSort) {
  return [...tasks].sort((firstTask, secondTask) => {
    if (activeSort === 'due_date') {
      if (!firstTask.due_date && !secondTask.due_date) {
        return 0;
      }

      if (!firstTask.due_date) {
        return 1;
      }

      if (!secondTask.due_date) {
        return -1;
      }

      return new Date(firstTask.due_date) - new Date(secondTask.due_date);
    }

    if (activeSort === 'priority') {
      return (
        (PRIORITY_ORDER[firstTask.priority] ?? PRIORITY_ORDER.Medium) -
        (PRIORITY_ORDER[secondTask.priority] ?? PRIORITY_ORDER.Medium)
      );
    }

    return new Date(secondTask.created_at) - new Date(firstTask.created_at);
  });
}

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeSort, setActiveSort] = useState('created_at');

  const loadTasks = useCallback(async ({ showLoader = false, showRefresh = false } = {}) => {
    if (showLoader) {
      setLoading(true);
    }

    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      setError('');
      const data = await getTasks();
      setTasks(data);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load tasks.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks({ showLoader: true });
    }, [loadTasks]),
  );

  const visibleTasks = useMemo(() => {
    const filteredTasks =
      activeFilter === 'all' ? tasks : tasks.filter((task) => task.status === activeFilter);

    return sortTasks(filteredTasks, activeSort);
  }, [activeFilter, activeSort, tasks]);

  const showBlockingError = Boolean(error) && !tasks.length;

  const handleDelete = (taskId) => {
    Alert.alert('Delete task', 'Are you sure you want to delete this task?', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Delete',
        onPress: async () => {
          try {
            await deleteTask(taskId);
            setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
          } catch (deleteError) {
            Alert.alert('Delete failed', deleteError.message || 'Unable to delete task.');
          }
        },
      },
    ]);
  };

  const handleToggleStatus = async (task) => {
    try {
      const updatedTask = await toggleTaskStatus(task.id, task.status);
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) => (currentTask.id === updatedTask.id ? updatedTask : currentTask)),
      );
    } catch (toggleError) {
      Alert.alert('Update failed', toggleError.message || 'Unable to update task status.');
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons color={colors.textSecondary} name="file-tray-outline" size={56} />
      <Text style={styles.emptyTitle}>{activeFilter === 'all' ? 'No tasks yet' : `No ${activeFilter} tasks`}</Text>
      <Text style={styles.emptyText}>Create your first task or change the filter to see more items.</Text>
      <Pressable onPress={() => navigation.navigate('AddEditTask')} style={styles.emptyButton}>
        <Text style={styles.emptyButtonText}>Add Task</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Task Manager</Text>
          <Text style={styles.headerSubtitle}>{visibleTasks.length} visible tasks</Text>
        </View>
        <Pressable onPress={() => navigation.navigate('AddEditTask')} style={styles.addButton}>
          <Ionicons color={colors.white} name="add" size={24} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <FilterTabs activeFilter={activeFilter} onChange={setActiveFilter} />

        <Text style={styles.sectionLabel}>Sort by</Text>
        <View style={styles.sortRow}>
          {SORT_OPTIONS.map((option) => {
            const isSelected = activeSort === option.value;

            return (
              <Pressable
                key={option.value}
                onPress={() => setActiveSort(option.value)}
                style={[styles.sortChip, isSelected && styles.activeSortChip]}
              >
                <Text style={[styles.sortText, isSelected && styles.activeSortText]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loaderText}>Loading tasks...</Text>
          </View>
        ) : showBlockingError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <Pressable onPress={() => loadTasks({ showLoader: true })} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {!!error && (
              <View style={styles.inlineError}>
                <Text style={styles.inlineErrorText}>{error}</Text>
              </View>
            )}
            <FlatList
              contentContainerStyle={styles.listContent}
              data={visibleTasks}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={renderEmptyState}
              refreshControl={
                <RefreshControl
                  colors={[colors.primary]}
                  onRefresh={() => loadTasks({ showRefresh: true })}
                  refreshing={refreshing}
                  tintColor={colors.primary}
                />
              }
              renderItem={({ item }) => (
                <TaskCard
                  onDelete={() => handleDelete(item.id)}
                  onEdit={() => navigation.navigate('AddEditTask', { task: item })}
                  onToggleStatus={() => handleToggleStatus(item)}
                  task={item}
                />
              )}
              showsVerticalScrollIndicator={false}
              style={styles.list}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerTitle: { color: colors.textPrimary, fontSize: 28, fontWeight: '800' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 18,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  sectionLabel: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 12 },
  sortRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  sortChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 12,
  },
  activeSortChip: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  sortText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  activeSortText: { color: colors.primary },
  errorCard: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 20,
    marginTop: 10,
    padding: 18,
  },
  errorTitle: { color: colors.danger, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  errorMessage: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  inlineError: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 16,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inlineErrorText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.danger,
    borderRadius: 12,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  retryButtonText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  loaderWrap: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  loaderText: { color: colors.textSecondary, fontSize: 14, marginTop: 12 },
  list: { flex: 1 },
  listContent: { flexGrow: 1, paddingBottom: 24 },
  emptyState: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 48, paddingTop: 80 },
  emptyTitle: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 18 },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    maxWidth: 260,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  emptyButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});
