import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F8F9FA',
    paddingHorizontal : isTablet ? 100 : 0
  },
  containerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  contentContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    marginVertical: 16,
  },
  loadingText: {
    marginTop: 10,  
    fontSize: isTablet ? 20 : 16,
    color: '#64748B',
    fontFamily: 'SF Pro Text',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
    fontSize: isTablet ? 16 : 14,
    fontWeight: '600',
    color: '#475569',
    fontFamily: 'SF Pro Text',
  },
  input: {
    height: 48,
    backgroundColor: "#fff",
  },
  uploadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E2E8F0',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    height: 48,
  },
  uploadButton: {
    backgroundColor: 'rgba(34, 55, 148, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    width: windowWidth * 0.28,
    borderRightColor: '#E2E8F0',
    borderRightWidth: 1.5,
    height: "100%",
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  uploadButtonText: {
    color: '#223794',
    fontWeight: '700',
    fontSize: 13,
    fontFamily: 'SF Pro Text',
  },
  uploadText: {
    fontSize: 14,
    color: '#94A3B8',
    marginLeft: 12,
    flex: 1,
    fontFamily: 'SF Pro Text',
  },
  imageContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  helperErrorText: { 
    marginTop: 4,
    paddingHorizontal: 0,
    color: "#EF4444",
  }
});


export default styles;