import UserItem from "@/components/UserItem";
import { useGetOrCreateChat } from "@/hooks/useChats";
import { useUsers } from "@/hooks/useUsers";
import { useSocketStore } from "@/lib/socket";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const NewChatScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: allUsers, isLoading } = useUsers();
  const { mutate: getOrCreateChat, isPending: isCreatingChat } = useGetOrCreateChat();
  const { onlineUsers } = useSocketStore();

  const query = searchQuery.trim().toLowerCase();
  const users = allUsers?.filter(
    (u) =>
      !query || u.name?.toLowerCase().includes(query) || u.email?.toLowerCase().includes(query)
  );

  const handleUserSelect = (user: User) => {
    getOrCreateChat(user._id, {
      onSuccess: (chat) => {
        router.dismiss();
        setTimeout(() => {
          router.push({
            pathname: "/chat/[id]",
            params: {
              id: chat._id,
              participantId: chat.participant._id,
              name: chat.participant.name,
              avatar: chat.participant.avatar,
            },
          });
        }, 100);
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-dark" edges={["top", "bottom"]}>
      <View className="flex-1 bg-surface-dark">
        <View className="px-5 pt-3 pb-3 border-b border-surface-light flex-row items-center">
          <Pressable
            className="w-9 h-9 rounded-full items-center justify-center mr-2 bg-surface-card"
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={20} color="#FFB020" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-foreground text-xl font-semibold">New chat</Text>
            <Text className="text-muted-foreground text-xs mt-0.5">
              Search for a user to start chatting
            </Text>
          </View>
        </View>

        <View className="px-5 pt-3 pb-2">
          <View className="flex-row items-center bg-surface-card rounded-full px-3 py-1.5 gap-2 border border-surface-light">
            <Ionicons name="search" size={18} color="#666B75" />
            <TextInput
              placeholder="Search users"
              placeholderTextColor="#666B75"
              className="flex-1 text-foreground text-sm"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#666B75" />
              </Pressable>
            )}
          </View>
        </View>

        <View className="flex-1">
          {isCreatingChat || isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#FFB020" />
            </View>
          ) : !users || users.length === 0 ? (
            <View className="flex-1 items-center justify-center px-5">
              <Ionicons name="person-outline" size={64} color="#666B75" />
              <Text className="text-muted-foreground text-lg mt-4">No users found</Text>
              <Text className="text-subtle-foreground text-sm mt-1 text-center">
                Try a different search term
              </Text>
            </View>
          ) : (
            <FlatList
              className="flex-1 px-5 pt-4"
              data={users}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
              ListHeaderComponent={
                <Text className="text-muted-foreground text-xs mb-3">USERS</Text>
              }
              renderItem={({ item }) => (
                <UserItem
                  user={item}
                  isOnline={onlineUsers.has(item._id)}
                  onPress={() => handleUserSelect(item)}
                />
              )}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default NewChatScreen;
