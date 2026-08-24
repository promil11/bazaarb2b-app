import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
    //modal
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        width: '90%',
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 10,
        alignItems: 'center',
    },
    productImageModal: {
        width: 200,
        height: 200,
        objectFit: 'contain',
        aspectRatio: 1 / 1,
        marginHorizontal: "auto", alignItems: "center"
    },
    closeButton: {
        position: 'absolute',
        top: 10,
        right: 10,
    },
    listContainer: {
        padding: 10,
    },
    productContainer: {
        display: "flex",
        flexDirection: 'row',
        paddingTop: 10,
        paddingBottom: 5,
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 10,
        borderColor: '#ddd',
        borderWidth: 1,
        justifyContent: "space-between",
    },
    productImage: {
        objectFit: 'contain',
        aspectRatio: 1.2 / 1,
        marginVertical: "auto",
    },
    productDetails: {
    },
    productNameList: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    priceText: {
        fontSize: isTablet ? 17 : 14,
        color: '#333',
        paddingHorizontal: 4,
        paddingVertical: 1,
        borderWidth: 1, borderColor: "#ddd"
    },
    vatText: {
        fontSize: isTablet ? 17 : 14,
        color: '#333',
    },
    totalText: {
        fontSize: isTablet ? 17 : 14,
        color: COLOURS.blue,
        fontWeight: 'bold',
    },
    deleteButton: {

    },
    deleteIcon: {
        fontSize: 20,
        color: COLOURS.blue,

    },
    productName: {
        fontSize: isTablet ? 18 : 14,
        fontWeight: '500',
        marginBottom: 3,
        backgroundColor: "#fff",
        width: windowWidth * 0.6,
        flexWrap: "wrap",
        color: "#000",
    },


    priceDetails: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        marginTop: 5,
        width: windowWidth * 0.7,
        paddingRight: 20,
      },
      innerPriceDetail: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10, // Added space between rows
      },
      column: {
        flex: 1,
        marginRight: 10,
      },
      columnUpper: {
        display: "flex", flexDirection: "row"
      },
      labelText: {
        fontSize: isTablet ? 17 : 14,
        color: '#333',
        marginBottom: 5,
      },
      inputBox: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        fontSize: 16,
        backgroundColor: '#fff',
        marginBottom: 5,
        color: "#000"
      },
      valueText: {
        fontSize: 16,
        color: '#000',
      },
      errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
      },
})

export default styles