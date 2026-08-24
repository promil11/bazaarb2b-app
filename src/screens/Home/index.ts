import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA', // Soft modern background
  },
  headerGradient: {
    // paddingTop: 12,
    // paddingBottom: 8,
    // paddingHorizontal: 16,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.03)',
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20
  },
  logoContainer: {
    justifyContent: "center",
    marginVertical: 7
  },
  logo: {
    width: 100,
    height: 36,
  },
  versionBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(34, 55, 148, 0.08)",
    paddingVertical: 5,
    marginVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#223794',
    marginLeft: 5
  },
  notificationIcon: {
    width: 24,
    height: 24,
  },
  cardContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: 5,
  },
  searchContainer: {
    marginBottom: 8,
    marginHorizontal: 16,
  },
  activeTab: {
    fontWeight: '600',
    color: '#1E293B',
    lineHeight: 24,
    marginHorizontal: 16,
    fontSize: 20,
    marginVertical: 8,
  },
});

export default styles;