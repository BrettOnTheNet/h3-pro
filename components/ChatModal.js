// components/ChatModal.js
// Displays the chat interface as a modal overlay on top of the
// current screen. It accepts visibility and callbacks from the
// parent. The ChatScreen itself handles its own internal state and
// API calls. You could also implement a mini chat UI here instead of
// reusing the full screen.

import colors from '@//constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ChatScreen from '../screens/ChatScreen';

export default function ChatModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>Assistant</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <ChatScreen isModal />
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: colors.secondary,
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
});
