import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AddHorseScreen from "../screens/AddHorseScreen";
import OwnerSetupScreen from "../screens/OwnerSetupScreen";

const Stack = createNativeStackNavigator();

export default function SetupNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#f6efe5" },
        headerTintColor: "#3f2e24",
        contentStyle: { backgroundColor: "#f8f3eb" },
      }}
    >
      <Stack.Screen name="OwnerSetup" component={OwnerSetupScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="AddFirstHorse"
        component={AddHorseScreen}
        initialParams={{ firstSetup: true }}
        options={{ title: "Add Your First Horse" }}
      />
    </Stack.Navigator>
  );
}
