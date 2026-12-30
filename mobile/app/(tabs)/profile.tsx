import { useAuth, useUser } from "@clerk/expo";
import { View, Text, ScrollView, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

const ProfileTab = () => {
  const { signOut } = useAuth();
  const { user } = useUser();

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const email = user?.emailAddresses[0]?.emailAddress ?? "";
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
      })
    : null;

  return (
    <ScrollView
      className="bg-surface-dark"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View className="items-center mt-10">
        <View className="rounded-full border-2 border-primary p-1">
          <Image
            source={user?.imageUrl}
            style={{ width: 96, height: 96, borderRadius: 999 }}
            contentFit="cover"
          />
        </View>

        <Text className="text-2xl font-bold text-foreground mt-4">{fullName || "Hawk user"}</Text>
        <Text className="text-muted-foreground mt-1">{email}</Text>
      </View>

      <View className="mx-5 mt-8 bg-surface-card rounded-2xl overflow-hidden">
        <View className="flex-row items-center px-4 py-4">
          <View className="w-10 h-10 rounded-xl bg-primary/15 items-center justify-center">
            <Ionicons name="person-outline" size={20} color="#FFB020" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-subtle-foreground text-xs">Name</Text>
            <Text className="text-foreground font-medium">{fullName || "-"}</Text>
          </View>
        </View>
        <View className="h-px bg-surface-light mx-4" />
        <View className="flex-row items-center px-4 py-4">
          <View className="w-10 h-10 rounded-xl bg-primary/15 items-center justify-center">
            <Ionicons name="mail-outline" size={20} color="#FFB020" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-subtle-foreground text-xs">Email</Text>
            <Text className="text-foreground font-medium" numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>
        {memberSince && (
          <>
            <View className="h-px bg-surface-light mx-4" />
            <View className="flex-row items-center px-4 py-4">
              <View className="w-10 h-10 rounded-xl bg-primary/15 items-center justify-center">
                <Ionicons name="calendar-outline" size={20} color="#FFB020" />
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-subtle-foreground text-xs">Member since</Text>
                <Text className="text-foreground font-medium">{memberSince}</Text>
              </View>
            </View>
          </>
        )}
      </View>

      <Pressable
        className="mx-5 mt-8 bg-red-500/10 rounded-2xl py-4 items-center active:opacity-70 border border-red-500/20"
        onPress={() => signOut()}
        accessibilityRole="button"
        accessibilityLabel="Log out"
      >
        <View className="flex-row items-center">
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text className="ml-2 text-red-500 font-semibold">Log Out</Text>
        </View>
      </Pressable>
    </ScrollView>
  );
};

export default ProfileTab;
