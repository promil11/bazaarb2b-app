import { StyleSheet } from 'react-native';
import { windowWidth } from '../../constants/common.constants';

const isTablet = windowWidth >= 600;
const styles = StyleSheet.create({
  container: {
    marginTop: 14,
    backgroundColor: 'transparent',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: isTablet ? 20 : 17,
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: "SF Pro Text",
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: isTablet ? 64 : 52,
    height: isTablet ? 64 : 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  icon: {
    width: isTablet ? 36 : 30,
    height: isTablet ? 36 : 30,
    resizeMode: 'contain',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  categoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 5,
  },
  category: {
    fontSize: isTablet ? 10 : 9,
    fontWeight: '800',
    letterSpacing: 0.6,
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

