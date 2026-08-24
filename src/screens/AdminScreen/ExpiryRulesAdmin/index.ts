import { StyleSheet } from "react-native"
import { windowWidth } from "../../../constants/common.constants"
import { COLOURS } from "../../../Util/Color"

const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F8FAFC',
      zIndex: 1,
    },
    containerFlatList: {
      paddingBottom: 100,
    },
    searchContainer: {
      height: 50,
      marginBottom: 7,
      alignItems: "center",
      justifyContent: "center",
      top: 10,
      marginHorizontal: 16,
    },
    headerGradient: {
      paddingBottom: 20
    },
    row: {
      flexDirection: 'row',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderBottomWidth: 1,
      borderColor: '#E2E8F0',
      alignItems: 'center',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerText: {
      fontWeight: '700',
      color: '#1E293B',
    },
    cell: {
      flex: 1,
      paddingHorizontal: 4,
      fontSize: 14,
    },
    footerText: {
      textAlign: 'right',
      padding: 10,
      color: '#64748B',
      fontSize: 12,
    },
    card: {
      marginHorizontal: 16,
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      marginVertical: 8,
      shadowColor: '#223794',
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
      borderWidth: 1,
      borderColor: '#F1F5F9',
    },
    name: {
      backgroundColor: '#EEF2F6',
      color: '#223794',
      fontSize: 12,
      fontWeight: '700',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      overflow: 'hidden',
      marginRight: 10,
    },
    subTitle: {
      color: '#1E293B',
      fontSize: isTablet ? 18 : 15,
      fontWeight: '600',
    },
    line: {
      height: 1,
      backgroundColor: '#F1F5F9',
      marginVertical: 12,
    },
    lineAlign: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    metricsContainer: {
      flexDirection: 'row',
      flex: 1,
      alignItems: 'center',
    },
    metricItem: {
      marginRight: 24,
    },
    metricLabel: {
      fontSize: 11,
      color: '#64748B',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 2,
    },
    metricValue: {
      fontSize: 14,
      fontWeight: '700',
      color: '#334155',
    },
    info: {
      fontSize: isTablet ? 18 : 14,
      color: '#475569',
      marginVertical: 2,
    },
    statusBadge: {
      alignSelf: 'center',
      borderRadius: 12,
      paddingVertical: 6,
      paddingHorizontal: 12,
      minWidth: 72,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statusText: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.3,
    },
  
    // MODAL //
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    containerModal: {
      width: '85%',
      backgroundColor: '#FFFFFF',
      padding: 24,
      borderRadius: 20,
      alignItems: 'center',
      shadowColor: '#0F172A',
      shadowOpacity: 0.15,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 8,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 8,
      color: '#1E293B',
    },
    message: {
      fontSize: 14,
      marginBottom: 24,
      textAlign: 'center',
      color: '#64748B',
      lineHeight: 20,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
    },
    button: {
      flex: 1,
      paddingVertical: 12,
      marginHorizontal: 6,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      backgroundColor: '#F1F5F9',
    },
    confirmButton: {
      backgroundColor: '#223794',
    },
    cancelText: {
      color: '#475569',
      fontWeight: '600',
      fontSize: 14,
    },
    confirmText: {
      color: '#FFFFFF',
      fontWeight: '600',
      fontSize: 14,
    },
  
    addButton: {
      position: "absolute",
      bottom: 24,
      right: 20,
      backgroundColor: '#223794',
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: "center",
      alignItems: "center",
      shadowColor: '#223794',
      shadowOpacity: 0.3,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
    },
    addButtonText: {
      color: "#FFFFFF",
      fontSize: 32,
      fontWeight: '300',
      marginTop: -2,
    },
})

export default styles