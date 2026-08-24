import { StyleSheet } from 'react-native';
import { windowWidth } from '../../constants/common.constants';

const isTablet = windowWidth >= 600;
const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    backgroundColor: 'transparent',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: isTablet ? 22 : 18,
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: "SF Pro Text",
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderLeftWidth: 0,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
    paddingVertical: 20
  },
  iconContainer: {
    width: isTablet ? 68 : 52,
    height: isTablet ? 68 : 52,
    borderRadius: isTablet ? 34 : 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
  },
  icon: {
    width: isTablet ? 38 : 30,
    height: isTablet ? 38 : 30,
    resizeMode: 'contain',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  category: {
    fontSize: isTablet ? 11 : 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontFamily: "SF Pro Text",
  },
  title: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: "SF Pro Text",
    lineHeight: 20,
  },
  description: {
    fontSize: isTablet ? 13 : 11,
    color: '#475569',
    fontFamily: "SF Pro Text",
    lineHeight: 16,
    marginTop: 4,
  },
  chevronContainer: {
    paddingLeft: 10,
    paddingRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chevron: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#94A3B8',
    transform: [{ rotate: '45deg' }],
  },
});

export default styles;

