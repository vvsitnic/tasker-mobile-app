import CustomTextInput from "@/components/CustomTextInput";
import { useSubtasks } from "@/utils/subtasks";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const now = new Date();

export default function Subtask() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, maxDueDate } = useLocalSearchParams<{
    id?: string;
    maxDueDate?: string;
  }>();
  const addSubtask = useSubtasks((s) => s.addSubtask);
  const updateSubtask = useSubtasks((s) => s.updateSubtask);
  const getSubtask = useSubtasks((s) => s.getSubtask);
  const removeSubtask = useSubtasks((s) => s.removeSubtask);
  const [dueDate, setDueDate] = useState(new Date());
  const [label, setLabel] = useState("");
  const [labelEmpty, setLabelEmpty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (id) {
      const subtask = getSubtask(id);
      if (subtask) {
        setDueDate(new Date(subtask.dueDate));
        setLabel(subtask.label);
      }
    }
  }, [id, setDueDate, setLabel, getSubtask]);

  return (
    <View
      className="flex flex-1 bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="px-3 mb-5">
        {labelEmpty && (
          <Text className="text-red-400 italic font-semibold">
            Label is required
          </Text>
        )}
        <CustomTextInput label={label} onChangeText={setLabel} />
        <View className="flex flex-row gap-2 items-center">
          <Text className="">Due Date:</Text>
          {Platform.OS == "android" && (
            <>
              <Text>{dueDate.toLocaleString()}</Text>
              <Button
                color="#6750a4"
                title="date"
                onPress={() => setShowDatePicker(true)}
              />
            </>
          )}
          {(Platform.OS == "ios" || showDatePicker) && (
            <DateTimePicker
              value={dueDate}
              onValueChange={(event, selectedDate) => {
                setDueDate(selectedDate);
                setShowDatePicker(false);
              }}
              onDismiss={() => setShowDatePicker(false)}
              mode="datetime"
              minimumDate={now}
              maximumDate={
                maxDueDate && now.getTime() <= +maxDueDate
                  ? new Date(+maxDueDate)
                  : undefined
              }
            />
          )}
        </View>
      </View>
      <View className="mt-auto flex flex-row justify-around">
        {id != undefined && (
          <Button
            color="#6750a4"
            title="Delete"
            onPress={() => {
              removeSubtask(id + "");
              router.back();
            }}
            disabled={id == undefined}
          />
        )}
        <Button
          color="#6750a4"
          title="Back"
          onPress={() => {
            router.back();
          }}
        />
        {id ? (
          <Button
            color="#6750a4"
            title="Update"
            onPress={() => {
              updateSubtask(id, { label, dueDate: dueDate.getTime() });
              router.back();
            }}
          />
        ) : (
          <Button
            color="#6750a4"
            title="Create"
            onPress={() => {
              if (label.length === 0) {
                setLabelEmpty(true);
                return;
              }
              addSubtask(label, dueDate.getTime());
              router.back();
            }}
          />
        )}
      </View>
    </View>
  );
}
