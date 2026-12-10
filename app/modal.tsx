import { getTemplates, Template } from "@/utils/templates";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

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
      <ScrollView contentContainerClassName="gap-4">
        {templates.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => {
              router.dismiss();
              router.push({
                pathname: "/tasks/new",
                params: { templateId: t.id },
              });
            }}
          >
            <Text>{t.id}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
