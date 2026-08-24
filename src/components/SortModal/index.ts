import { StyleSheet, Platform } from "react-native";

const styles = StyleSheet.create({
  modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.4)', // Slate-900 backdrop
      justifyContent: 'flex-end',
  },
  modalContainer: {
      backgroundColor: '#FFFFFF',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      padding: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 28,
      height: '65%',
  },
  closeButton: {
      alignSelf: 'flex-end',
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 8,
  },
  dropdown: {
      width: '100%',
      marginTop: 0,
      borderWidth: 1,
      borderColor: '#E2E8F0',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 8,
      height: 50,
      backgroundColor: '#FFFFFF',
  },
  dropdownContainer: {
      borderWidth: 1,
      borderColor: '#F1F5F9',
      borderRadius: 16,
      backgroundColor: '#FFFFFF',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
      elevation: 5,
      marginTop: 4,
      overflow: 'hidden',
  },
  itemContainerStyle: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: '#F8FAFC',
  },
  itemTextStyle: {
      fontSize: 14,
      color: "#334155", // Slate-700
      fontFamily: 'SF Pro Text',
  },
  selectedTextStyle: {
      color: '#0F172A',
      fontSize: 14,
      fontWeight: '600',
      fontFamily: 'SF Pro Text',
  },
  placeholderStyle: {
      color: '#94A3B8', // Slate-400
      fontSize: 14,
      fontFamily: 'SF Pro Text',
  },
  iconStyle: {
      marginRight: 4,
      tintColor: '#64748B',
  },
  clearButton: {
      position: 'absolute',
      right: 48,
      top: 76,
  },
});

export default styles;