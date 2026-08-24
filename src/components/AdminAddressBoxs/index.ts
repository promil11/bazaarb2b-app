import { StyleSheet } from 'react-native'
import { windowWidth } from '../../constants/common.constants'

const styles = StyleSheet.create({
  mainAddressContainer: {
    marginVertical: 10,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    flex: 1
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  footerContainer: {
    flexDirection: "column", // Stack the items vertically by default
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 16,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#1F3F88", // Example primary color
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: windowWidth * 0.8, // Make button responsive (80% of screen width)
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  addNewContainer: {
    marginTop: 10,
  },
  addNewText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F3F88",
    textDecorationLine: "underline",
  },
})
export default styles

