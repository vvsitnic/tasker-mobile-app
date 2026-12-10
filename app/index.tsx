import { Pressable, Text, View } from "react-native";

import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import { getTasks, getTodayProgress, Task } from "@/db/tasks";
import { useDbVersion } from "@/utils/dbVersion";
import SegmentedControl from "@expo/ui/community/segmented-control";
import Checkbox from "expo-checkbox";
import { useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sortIndex, setSortIndex] = useState(0);
  const [showCompleteTasks, setShowCompleteTasks] = useState(true);
  const [dailyTasksPercentage, setDailyTasksPercentage] = useState(0);
  const dbVersion = useDbVersion((s) => s.version);
  const db = useSQLiteContext();

  useEffect(() => {
    (async () => {
      const progress = await getTodayProgress(db);
      setDailyTasksPercentage(progress.percent);
    })();
  }, [dbVersion, db, setDailyTasksPercentage]);

  return (
    <View className="flex flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="flex justify-center items-center p-3">
        <Text className="text-xl font-semibold">Tasker</Text>
        <Text>Daily Progress: {dailyTasksPercentage}%</Text>
      </View>
      <View
        className="grow bg-gray-100 px-2 mx-2 pt-4 rounded-2xl"
        style={{ marginBottom: insets.bottom }}
      >
        <View className="flex flex-row mb-4 gap-2 items-center">
          <Text className="">Sorting:</Text>
          <SegmentedControl
            style={{ flexGrow: 1 }}
            values={["Due Date", "Label"]}
            selectedIndex={sortIndex}
            onChange={(event) => {
              setSortIndex(event.nativeEvent.selectedSegmentIndex);
            }}
          />
        </View>
        <View className="flex flex-row gap-2 mb-2">
          <Text className="">Show complete tasks:</Text>
          <Checkbox
            value={showCompleteTasks}
            onValueChange={(v) => setShowCompleteTasks(v)}
            color="#6750a4"
          />
        </View>
        <TasksList
          showCompleteTasks={showCompleteTasks}
          sortIndex={sortIndex}
        />
      </View>
      <View
        className="flex gap-2"
        style={{ position: "absolute", right: 12, bottom: insets.bottom + 4 }}
      >
        <Pressable
          className="size-14 flex items-center justify-center bg-[#6750a4] rounded-2xl"
          onPress={() => {
            router.navigate("/modal");
          }}
        >
          <Text className="text-3xl text-white">tmp</Text>
        </Pressable>

        <Pressable
          className="size-14 flex items-center justify-center bg-[#6750a4] rounded-2xl"
          onPress={() => router.navigate("/tasks/new")}
        >
          <Text className="text-3xl text-white">+</Text>
        </Pressable>
      </View>
    </View>
  );
}

function TasksList({
  showCompleteTasks,
  sortIndex,
}: {
  showCompleteTasks: boolean;
  sortIndex: number;
}) {
  const db = useSQLiteContext();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sortedTasks, setSortedTasks] = useState<Task[]>([]);
  const dbVersion = useDbVersion((s) => s.version);

  const load = useCallback(async () => setTasks(await getTasks(db)), [db]);
  useEffect(() => {
    load();
  }, [dbVersion, load]);

  useEffect(() => {
    if (sortIndex === 0) setSortedTasks(tasks);
    else
      setSortedTasks(
        [...tasks].sort((a, b) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        }),
      );
  }, [tasks, sortIndex]);

  return (
    <TaskListContainer>
      {sortIndex === 0 ? (
        <SortedByDueDateTaskList
          tasks={tasks}
          showCompleteTasks={showCompleteTasks}
        />
      ) : (
        <SortedByName
          sortedTasks={sortedTasks}
          showCompleteTasks={showCompleteTasks}
        />
      )}
    </TaskListContainer>
  );
}

function SortedByDueDateTaskList({
  tasks,
  showCompleteTasks,
}: {
  tasks: Task[];
  showCompleteTasks: boolean;
}) {
  const router = useRouter();

  const day = new Date();
  const today = day.setHours(0, 0, 0, 0);
  const tomorrow = day.setDate(day.getDate() + 1);
  const nextWeek = day.setDate(day.getDate() + ((8 - day.getDay()) % 7));

  const getTitle = (due: number) => {
    if (due < today) return "Overdue";
    if (due < tomorrow) return "Due today";
    if (due < nextWeek) return "Due this week";
    return "Other";
  };

  let currentTitle = "";
  return tasks.map((t) => {
    if (t.isCompleted && !showCompleteTasks) return;

    const title = getTitle(t.dueDate);
    const showDivider = title !== currentTitle;
    currentTitle = title;

    return (
      <Fragment key={t.id}>
        {showDivider && (
          <Text className="bg-[#8570bf] text-white py-1 px-2 rounded-xl">
            {title}
          </Text>
        )}
        <TaskListNode
          t={t}
          onPress={() =>
            router.navigate({
              pathname: "/tasks/[id]/edit",
              params: { id: t.id },
            })
          }
        />
      </Fragment>
    );
  });
}

function SortedByName({
  sortedTasks,
  showCompleteTasks,
}: {
  sortedTasks: Task[];
  showCompleteTasks: boolean;
}) {
  const router = useRouter();

  return sortedTasks.map((t) => {
    return (
      (!t.isCompleted || showCompleteTasks) && (
        <TaskListNode
          key={t.id}
          t={t}
          onPress={() =>
            router.navigate({
              pathname: "/tasks/[id]/edit",
              params: { id: t.id },
            })
          }
        />
      )
    );
  });
}
