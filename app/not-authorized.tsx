// app/not-authorized.tsx
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function NotAuthorizedPage() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Not Authorized</Text>
      <Text style={styles.message}>
        You do not have permission to view this page.
      </Text>
      <Link href="/" style={styles.link}>
        Go back to home
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#cc0000",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  link: {
    fontSize: 16,
    color: "#007AFF",
  },
});
