import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  chipsContainer: {
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginVertical: 4,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  chipText: {
    color: '#64748B',
    fontSize: isTablet ? 17 : 14,
    fontWeight: '600',
    fontFamily: 'SF Pro Text',
  },
  activeCat: {
    backgroundColor: 'rgba(34, 55, 148, 0.08)',
    borderColor: '#223794',
  },
  activeCatText: {
    color: '#223794',
    fontWeight: '700',
  },
  dropdownIcon: {
    marginLeft: 8, // Adjust spacing from text
    alignSelf: 'center',
  },
  line: {
    height: 1,
    backgroundColor: '#ddd',  // Customize color to match your design
    marginVertical: 4,
    marginHorizontal: 10,
  },
  nestedContainer: {
    paddingLeft: 20,           // Indent nested items
    borderLeftWidth: 1,
    borderColor: '#ddd',       // Match the line color
    marginVertical: 4,
  },
  childText:{
    paddingLeft: 20,           // Indent nested items
    marginVertical: 4,
  }
});

  export default styles;