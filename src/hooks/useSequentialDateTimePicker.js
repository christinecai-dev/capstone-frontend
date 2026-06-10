import { Platform } from "react-native";
import { useCallback, useState } from "react";

export default function useSequentialDateTimePicker({ getValue, setValue }) {
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState("date");

  const openPicker = useCallback(() => {
    setStep("date");
    setIsVisible(true);
  }, []);

  const closePicker = useCallback(() => {
    setIsVisible(false);
    setStep("date");
  }, []);

  const handleChange = useCallback((_, selectedValue) => {
    if (!selectedValue) {
      if (Platform.OS === "android") {
        closePicker();
      }
      return;
    }

    const currentValue = getValue();
    const nextDate = currentValue ? new Date(currentValue) : new Date();

    if (step === "date") {
      nextDate.setFullYear(
        selectedValue.getFullYear(),
        selectedValue.getMonth(),
        selectedValue.getDate()
      );

      if (!currentValue) {
        nextDate.setHours(12, 0, 0, 0);
      }

      setValue(nextDate.toISOString());

      if (Platform.OS === "android") {
        setIsVisible(false);
        setTimeout(() => {
          setStep("time");
          setIsVisible(true);
        }, 0);
      }
      return;
    }

    nextDate.setHours(selectedValue.getHours(), selectedValue.getMinutes(), 0, 0);
    setValue(nextDate.toISOString());
    closePicker();
  }, [closePicker, getValue, setValue, step]);

  const handleDone = useCallback(() => {
    if (step === "date") {
      setStep("time");
      return;
    }

    closePicker();
  }, [closePicker, step]);

  return {
    isVisible,
    step,
    openPicker,
    closePicker,
    handleChange,
    handleDone,
  };
}
