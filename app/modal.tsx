import { getTemplates, Template } from "@/utils/templates";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

export default function ModalScreen() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const templates = await getTemplates();
      setTemplates(templates);
    })();
  }, []);

  return (
    <View className="h-full flex items-center justify-center">
      <View className="gap-4">
        {templates.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => {
              router.push({
                pathname: "/tasks/new",
                params: { templateId: t.id },
              });
            }}
            className="flex items-center justify-center bg-gray-400 rounded-xl"
          >
            <Text>{t.label}</Text>
            <Text>{t.id}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
