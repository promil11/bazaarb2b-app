import { StyleSheet } from 'react-native'
import { windowWidth } from '../../constants/common.constants'
import { COLOURS } from '../../Util/Color'

const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  modalView: {
    width: '100%',
    height: "90%",
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 20,
  },
  additionalInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 10,
    height: 48,
    marginBottom: 8,
  },
  modalHeader: {
    fontSize: isTablet ? 16 : 14,
    marginBottom: 15,
    marginTop: 25,
    textAlign: 'left',
    color: "#64748B",
    fontWeight: "600",
    lineHeight: 20,
    fontFamily: "SF Pro Text",
  },
  iconContainer: {
    display: "flex",
    flexDirection: 'row',
    justifyContent: "space-between",
    top: 0,
    width: "10%",
    position: "absolute",
    right: 0
  },
  input: {
    width: '100%',
    backgroundColor: "#FFFFFF",
    marginBottom: 4,
  },
  label: {
    fontSize: isTablet ? 15 : 13,
    fontWeight: "700",
    marginBottom: 6,
    lineHeight: 18,
    color: "#475569",
    fontFamily: "SF Pro Text",
  },
  inputContainer: {
    marginBottom: 12,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 20,
    marginBottom: 40,
  },
  saveButton: {
    backgroundColor: '#223794',
    justifyContent: "center",
    borderRadius: 10,
    alignItems: 'center',
    height: 48,
    marginVertical: 10,
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  closeContainerBottom: { display: "flex", flexDirection: "row", justifyContent: "space-between" },
  button: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect, // Gray color for the circle
    borderRadius: 100, // Circular effect
  },
})

export default styles