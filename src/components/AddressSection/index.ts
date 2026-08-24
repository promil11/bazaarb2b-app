import { StyleSheet } from 'react-native'
import { COLOURS } from '../../Util/Color'


const styles = StyleSheet.create({
    section: {
        marginHorizontal: 16,
        marginTop: 20,
        padding: 10,
        borderWidth: 1,
        borderColor: COLOURS.blue,
        borderRadius: 5,
        backgroundColor: '#f8f8f8',
        shadowColor: COLOURS.blue,
        shadowOffset: { width: 10, height: 20 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 3,
      },
      headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
      },
     
      addressContainer: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
  
      },
      addressText: {
        fontSize: 16,
        color: '#555',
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
})

export default styles