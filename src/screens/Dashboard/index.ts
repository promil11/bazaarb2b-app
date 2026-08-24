import { StyleSheet } from 'react-native';
import { windowWidth } from '../../constants/common.constants';
const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    zIndex: 1,
  },
  headerGradient: {
    paddingBottom: 20,
    zIndex: 1,
    marginTop: 10
  },
  searchContainer: {
    height: 50,
    marginBottom: 7,
    alignItems: "center",
    justifyContent: "center",
    top: 10,
    marginHorizontal: 16,
  },
  content: {
    flex: 1,
    top: 10,
    marginHorizontal: 16,
  },
  dashboardTitle: {
    fontSize: isTablet ? 25 : 18,
    fontWeight: '800',
    color: '#223794',
    fontFamily: 'SF Pro Text',
  },
  welcomeCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  welcomeTitle: {
    fontSize: isTablet ? 16 : 13,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontFamily: 'SF Pro Text',
  },
  userNameText: {
    fontSize: isTablet ? 26 : 22,
    fontWeight: "800",
    color: "#1E293B",
    marginTop: 4,
    fontFamily: 'SF Pro Text',
  },
  welcomeBodyText: {
    fontSize: isTablet ? 16 : 14,
    color: "#475569",
    lineHeight: 20,
    marginTop: 12,
    fontFamily: 'SF Pro Text',
  },
  gridContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    width: "100%",
  },
  gridCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    justifyContent: "space-between",
    minHeight: 140,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: isTablet ? 17 : 15,
    fontWeight: "700",
    color: "#1E293B",
    lineHeight: 18,
    fontFamily: 'SF Pro Text',
  },
  cardSubtitle: {
    fontSize: isTablet ? 13 : 11,
    color: "#64748B",
    marginTop: 6,
    fontFamily: 'SF Pro Text',
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  cardActionText: {
    fontSize: isTablet ? 14 : 12,
    fontWeight: "700",
    color: "#223794",
    fontFamily: 'SF Pro Text',
  },
});

export default styles;
