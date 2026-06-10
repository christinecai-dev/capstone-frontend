import React from "react";
import { Pressable, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import DashboardScreen from "../screens/DashboardScreen";
import HorsesScreen from "../screens/HorsesScreen";
import AddHorseScreen from "../screens/AddHorseScreen";
import HorseImportantDatesScreen from "../screens/HorseImportantDatesScreen";
import CalendarScreen from "../screens/CalendarScreen";
import AddEventScreen from "../screens/AddEventScreen";
import ShowScheduleScreen from "../screens/ShowScheduleScreen";
import AddShowScreen from "../screens/AddShowScreen";
import ExpenseScreen from "../screens/ExpenseScreen";
import AddExpenseScreen from "../screens/AddExpenseScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function screenOptions({ navigation, title, addLabel, addRoute }) {
  return {
    title,
    headerStyle: { backgroundColor: "#f6efe5" },
    headerTintColor: "#3f2e24",
    contentStyle: { backgroundColor: "#f8f3eb" },
    headerRight: addRoute
      ? () => (
          <Pressable onPress={() => navigation.navigate(addRoute)} hitSlop={10}>
            <Text style={{ color: "#6f4e37", fontWeight: "700" }}>{addLabel || "Add"}</Text>
          </Pressable>
        )
      : undefined,
  };
}

function HorsesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HorsesList"
        component={HorsesScreen}
        options={({ navigation }) => screenOptions({ navigation, title: "Horses", addRoute: "AddHorse" })}
      />
      <Stack.Screen name="AddHorse" component={AddHorseScreen} options={{ title: "Add Horse" }} />
      <Stack.Screen name="HorseImportantDates" component={HorseImportantDatesScreen} options={{ title: "Important Dates" }} />
      <Stack.Screen name="AddEvent" component={AddEventScreen} options={{ title: "Add Important Date" }} />
      <Stack.Screen name="AddShow" component={AddShowScreen} options={{ title: "Add Show Entry" }} />
    </Stack.Navigator>
  );
}

function ScheduleStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ImportantDatesList"
        component={CalendarScreen}
        options={({ navigation }) => screenOptions({ navigation, title: "Schedule", addRoute: "AddEvent", addLabel: "Add" })}
      />
      <Stack.Screen name="AddEvent" component={AddEventScreen} options={{ title: "Add Important Date" }} />
      <Stack.Screen
        name="ExpensesList"
        component={ExpenseScreen}
        options={({ navigation }) => screenOptions({ navigation, title: "Expenses", addRoute: "AddExpense" })}
      />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: "Add Expense" }} />
      <Stack.Screen
        name="ShowScheduleList"
        component={ShowScheduleScreen}
        options={({ navigation }) => screenOptions({ navigation, title: "Shows", addRoute: "AddShow", addLabel: "Add" })}
      />
      <Stack.Screen name="AddShow" component={AddShowScreen} options={{ title: "Add Show Entry" }} />
    </Stack.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 16,
          backgroundColor: "#fffaf4",
          borderTopColor: "#e7d9c8",
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 10,
          paddingTop: 10,
          borderRadius: 18,
        },
        tabBarActiveTintColor: "#6f4e37",
        tabBarInactiveTintColor: "#9d8d80",
        tabBarIcon: ({ color, size }) => {
          if (route.name === "Horses") {
            return <MaterialCommunityIcons name="horse-variant" size={size} color={color} />;
          }

          const iconMap = {
            Dashboard: "home-outline",
            Schedule: "calendar-outline",
            Profile: "person-outline",
          };

          return <Ionicons name={iconMap[route.name] || "ellipse-outline"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: "#f6efe5" },
          headerTintColor: "#3f2e24",
        }}
      />
      <Tab.Screen name="Horses" component={HorsesStack} />
      <Tab.Screen name="Schedule" component={ScheduleStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true }} />
    </Tab.Navigator>
  );
}
