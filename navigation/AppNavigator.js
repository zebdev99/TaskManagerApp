import { createNativeStackNavigator } from '@react-navigation/native-stack';

import colors from '../constants/colors';
import AddEditTaskScreen from '../screens/AddEditTaskScreen';
import HomeScreen from '../screens/HomeScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen
        component={HomeScreen}
        name="Home"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        component={AddEditTaskScreen}
        name="AddEditTask"
        options={{
          title: 'Task',
        }}
      />
    </Stack.Navigator>
  );
}
