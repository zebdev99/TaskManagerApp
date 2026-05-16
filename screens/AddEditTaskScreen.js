import DateTimePicker from '@react-native-community/datetimepicker';
import { useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import colors from '../constants/colors';
import { createTask, updateTask } from '../services/taskService';

const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['pending', 'completed'];

function formatDate(date) {
  if (!date) {
    return 'Select a due date';
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function AddEditTaskScreen({ navigation, route }) {
  const existingTask = route.params?.task;
  const isEditing = Boolean(existingTask);

  const [title, setTitle] = useState(existingTask?.title || '');
  const [description, setDescription] = useState(existingTask?.description || '');
  const [priority, setPriority] = useState(existingTask?.priority || 'Medium');
  const [status, setStatus] = useState(existingTask?.status || 'pending');
  const [dueDate, setDueDate] = useState(existingTask?.due_date ? new Date(existingTask.due_date) : null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Edit Task' : 'Add Task' });
  }, [isEditing, navigation]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === 'dismissed') {
      return;
    }

    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setTitleError('Title is required.');
      return;
    }

    setTitleError('');
    setSaving(true);

    try {
      const payload = {
        description,
        dueDate,
        priority,
        status,
        title,
      };

      if (isEditing) {
        await updateTask(existingTask.id, payload);
      } else {
        await createTask(payload);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Save failed', error.message || 'Unable to save the task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>{isEditing ? 'Update task details' : 'Create a new task'}</Text>
          <Text style={styles.subheading}>Keep tasks organized with status, due date, and priority.</Text>

          <Text style={styles.label}>Title</Text>
          <TextInput
            onChangeText={(value) => {
              setTitle(value);
              if (value.trim()) {
                setTitleError('');
              }
            }}
            placeholder="Finish landing page copy"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, titleError && styles.inputError]}
            value={title}
          />
          {!!titleError && <Text style={styles.errorText}>{titleError}</Text>}

          <Text style={styles.label}>Description</Text>
          <TextInput
            multiline
            onChangeText={setDescription}
            placeholder="Add notes, deliverables, or context"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, styles.textArea]}
            textAlignVertical="top"
            value={description}
          />

          <Text style={styles.label}>Priority</Text>
          <View style={styles.optionRow}>
            {PRIORITIES.map((item) => {
              const isSelected = priority === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setPriority(item)}
                  style={[styles.optionChip, isSelected && styles.selectedChip]}
                >
                  <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Status</Text>
          <View style={styles.optionRow}>
            {STATUSES.map((item) => {
              const isSelected = status === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setStatus(item)}
                  style={[styles.optionChip, isSelected && styles.selectedChip]}
                >
                  <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>
                    {item === 'pending' ? 'Pending' : 'Completed'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Due date</Text>
          <Pressable onPress={() => setShowDatePicker(true)} style={styles.dateCard}>
            <Text style={styles.dateText}>{formatDate(dueDate)}</Text>
            <Text style={styles.dateHint}>Tap to choose a date</Text>
          </Pressable>

          {!!dueDate && (
            <Pressable onPress={() => setDueDate(null)} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear due date</Text>
            </Pressable>
          )}

          {showDatePicker && (
            <DateTimePicker
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              mode="date"
              onChange={handleDateChange}
              value={dueDate || new Date()}
            />
          )}

          <Pressable disabled={saving} onPress={handleSave} style={[styles.saveButton, saving && styles.disabledButton]}>
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>{isEditing ? 'Save Changes' : 'Create Task'}</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: colors.textPrimary, fontSize: 24, fontWeight: '800', marginBottom: 8 },
  subheading: { color: colors.textSecondary, fontSize: 14, lineHeight: 22, marginBottom: 24 },
  label: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 10, marginTop: 8 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: 12, marginTop: 8 },
  textArea: { minHeight: 120 },
  optionRow: { flexDirection: 'row', gap: 10, marginBottom: 10, marginTop: 2 },
  optionChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 14,
  },
  selectedChip: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionLabel: { color: colors.textPrimary, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  selectedLabel: { color: colors.white },
  dateCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  dateText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', marginBottom: 4 },
  dateHint: { color: colors.textSecondary, fontSize: 13 },
  clearButton: { alignSelf: 'flex-start', marginTop: 12 },
  clearButtonText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 18,
    marginTop: 28,
    paddingVertical: 16,
  },
  disabledButton: { opacity: 0.7 },
  saveButtonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
