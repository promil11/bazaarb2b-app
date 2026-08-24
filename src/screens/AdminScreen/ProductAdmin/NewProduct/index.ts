import { Platform, StyleSheet } from "react-native"
import { COLOURS } from "../../../../Util/Color"
import { windowWidth } from "../../../../constants/common.constants"
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
    label: {
        fontSize: isTablet ? 16 : 13,
        fontWeight: '600',
        marginBottom: 6,
        color: "#64748B",
        marginRight: 5,
        marginTop: 8,
        fontFamily: 'SF Pro Text',
    },
    formSectionHeader: {
        fontSize: isTablet ? 20 : 16,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 24,
        marginBottom: 12,
        fontFamily: 'SF Pro Text',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        paddingBottom: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePreviewContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 8,
    },
    imageWrapper: {
        position: 'relative',
        margin: 4,
        width: 90,
        height: 100,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    primaryImage: {
        borderColor: '#2563EB',
        borderWidth: 2,
    },
    primaryButton: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(15,23,42,0.7)',
        padding: 4,
        alignItems: 'center',
    },
    btnStyle: {
        backgroundColor: COLOURS.blue,
        borderRadius: 12,
        height: 48,
        justifyContent: "center",
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
        fontFamily: 'SF Pro Text',
    },
    deleteButton: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 12,
        padding: 4,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    container: {
        paddingHorizontal: 16,
        backgroundColor: '#F8FAFC',
    },
    input: {
        marginBottom: 15,
        borderRadius: 10,
        height: 46,
        width: "100%",
        backgroundColor: "#FFFFFF",
    },
    additionalInput: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        paddingHorizontal: 12,
        borderRadius: 10,
        marginBottom: 20,
        height: 46,
        backgroundColor: '#FFFFFF',
    },
    containerLoading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    switch: {
        ...Platform.select({
            ios: {
                transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }]
            }
        })
    },
    labelContainerProduct: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginLeft: 5,
        padding: 0,
        position: "absolute",
        top: -10
    },
    containerTopHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    uploadContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: '#E2E8F0',
        padding: 10,
        borderWidth: 1,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        height: 52,
        marginBottom: 15,
    },
    uploadButton: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    uploadText: {
        fontSize: 13,
        color: '#64748B',
        fontFamily: 'SF Pro Text',
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    imageUploader: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        height: 110,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#FFFFFF',
        borderStyle: 'dashed',
        marginTop: 5,
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 16,
        marginBottom: 40,
        gap: 12,
    },
    sectionContainer: {
        marginBottom: 0,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
        gap: 10,
    },
    inputGroup: {
        flex: 1,
    },
    labelRole: {
        marginBottom: 6,
        fontSize: isTablet ? 16 : 13,
        color: '#64748B',
        fontWeight: '600',
        fontFamily: 'SF Pro Text',
    },
    errorText: {
        color: "#EF4444",
        fontSize: 12,
        marginTop: 2,
        fontWeight: '500',
    },
    priceTypeContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 18,
    },
    radioGroup: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
    },
    radioOption: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 24,
    },
    radioCircle: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: "#94A3B8",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 8,
    },
    radioDot: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: COLOURS.blue,
    },
    radioLabel: {
        fontSize: 14,
        color: "#475569",
        fontWeight: '500',
        fontFamily: 'SF Pro Text',
    },
    field: {
        width: '48%',
    },
})

export default styles;