import ChatItem from "@/components/ChatItem";
import EmptyUI from "@/components/EmptyUI";
import { useChats } from "@/hooks/useChats";
import { Chat } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";

const ChatsTab = () => {
  const router = useRouter();
  const { data: chats, isLoading, error, refetch } = useChats();

  if (isLoading) {
    return (
      <View className="flex-1 bg-surface items-center justify-center">
        <ActivityIndicator size="large" color="#FFB020" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-surface items-center justify-center px-8">
        <Ionicons name="cloud-offline-outline" size={48} color="#666B75" />
        <Text className="text-muted-foreground text-lg mt-4 text-center">
          Could not load your chats
        </Text>
        <Pressable
          onPress={() => refetch()}
          className="mt-6 px-6 py-3 bg-primary rounded-full active:opacity-80"
        >
          <Text className="text-surface-dark font-semibold">Retry</Text>
        </Pressable>
      </View>
    );
  }

  const handleChatPress = (chat: Chat) => {
    router.push({
      pathname: "/chat/[id]",
      params: {
        id: chat._id,
        participantId: chat.participant._id,
        name: chat.participant.name,
        avatar: chat.participant.avatar,
      },
    });
  };

  return (
    <View className="flex-1 bg-surface">
      <FlatList
        data={chats}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <ChatItem chat={item} onPress={() => handleChatPress(item)} />}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}
        ListHeaderComponent={<Header />}
        ListEmptyComponent={
          <EmptyUI
            title="No chats yet"
            subtitle="Start a conversation"
            iconName="chatbubbles-outline"
            iconColor="#666B75"
            iconSize={64}
            buttonLabel="New Chat"
            onPressButton={() => router.push("/new-chat")}
          />
        }
      />
    </View>
  );
};

export default ChatsTab;

function Header() {
  const router = useRouter();

  return (
    <View className="px-5 pt-2 pb-4">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-subtle-foreground text-xs font-semibold uppercase tracking-widest">
            Hawk
          </Text>
          <Text className="text-2xl font-bold text-foreground">Chats</Text>
        </View>
        <Pressable
          className="size-10 bg-primary rounded-full items-center justify-center active:opacity-80"
          onPress={() => router.push("/new-chat")}
          accessibilityRole="button"
          accessibilityLabel="Start a new chat"
        >
          <Ionicons name="create-outline" size={20} color="#0A0B0E" />
        </Pressable>
      </View>
    </View>
  );
}
