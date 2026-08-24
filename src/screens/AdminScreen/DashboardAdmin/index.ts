import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    zIndex: 1,
  },
  headerGradient: {
    paddingBottom: 20,
  },
  searchContainer: {
    height: 50,
    marginBottom: 7,
    alignItems: "center",
    justifyContent: "center",
    top: 10,
    marginHorizontal: 16,
  },
  dashboardTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 16,
  },
  dashboardTitle: {
    fontSize: 16,
    fontWeight: "400",
    color: '#223794',
    fontFamily: 'SF Pro Text ',
    lineHeight: 22.02
  },
  
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 10,
    gap: 10
  },
  filterButtonText: {
    fontSize: 14,
    marginRight: 5,
    color: '#333',
  },
  dashboard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  infoBox: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,

    // Shadow properties
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 14,
    color: '#333',
  },
  infoValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  infoChange: {
    fontSize: 12,
    color: 'red',
    marginTop: 5,
  },
  chartContainer: {
    marginTop: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10,
    
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  chartStyle: {
    borderRadius: 10,
  },

  profileCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,

    // Shadow properties for profile card
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },

  profileInfo: {
    flex: 1,
  },

  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  profileId: {
    color: '#1AB900',
    marginRight: 20,
  },
  profileEmail: {
    color: '#555',
    marginTop: 5,
  },
  profileCommission: {
    color: '#555',
    marginTop: 5,
  },
  viewAllText: {
    color: '#fff',
    fontSize: 16,
  },
  filterDropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative', // Ensures child elements are positioned relative to this container
  },
  dateRangeContainer: {
    position: 'absolute', // Absolute positioning to appear above other content
    top: 50, // Adjust this value to position it right below the dropdown
    right: 20, // Adjust this if you want it aligned differently
    zIndex: 100, // Higher z-index to ensure it appears above other elements
  },
  dateRangeWrapper: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  dropdown: {
    height: 35, // Increased height
    width: 170, // Adjusted width
    borderWidth: 1,
    backgroundColor: '#fff',
    borderRadius: 100, // Adjusted border radius
    borderColor: '#CCCCCC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 10,
    gap: 10
  },
  dropdownContainer: {
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  itemContainerStyle: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#888',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#000',
    flexShrink: 1,         // Prevents the text from shrinking
  },
  itemTextStyle: {
    fontSize: 14,
    color: '#000',
    marginVertical: -10
  },
  iconStyle: {
    width: 20,
    height: 20,
    tintColor: '#888',
  },
});

export default styles;
