import React from "react";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import SetupNavigator from "./SetupNavigator";

export default function AppNavigator() {
  const { isAuthenticated, isLoading, isSetupLoading, needsSetup } = useAuth();

  if (isLoading || (isAuthenticated && isSetupLoading)) {
    return <Loading message="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  return needsSetup ? <SetupNavigator /> : <MainNavigator />;
}
