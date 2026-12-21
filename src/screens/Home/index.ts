import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  stickyHeaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  headerGradient: {
    paddingTop: 2,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 55, 148, 0.06)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContentContainer: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingTop: 8,
    paddingBottom: 28,
  },
});

export default styles;