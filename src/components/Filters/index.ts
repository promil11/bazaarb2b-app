import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: '#fff',
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dropDownContainer: {
    width: 120,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#d9dade',
    borderRadius: 30,
    backgroundColor: '#ffffff',
  },
  filterButton: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 30,
    minHeight: 40,
    padding: 4,
    minWidth: 80,
    borderColor: '#d9dade',
    paddingHorizontal: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  imageFilter: {
    width: 20,
    height: 20,
  },
  viewButton: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 30,
    minHeight: 40,
    padding: 4,
    marginHorizontal: 5,
    borderColor: '#d9dade',
    paddingHorizontal: 8,
  },
  iconFilter: {
    width: 24, // Adjust width for better fit
    height: 24, // Adjust height for better fit
  },
  activeIcon: {
    color: '#223794', // Active color for selected view
  },
  inactiveIcon: {
    color: '#A9A9A9', // Inactive color for unselected view
  },
});

export default styles;
