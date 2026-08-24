import { Dimensions, StyleSheet } from 'react-native';
const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
  },
  calendar: {
    borderRadius: 8,
    elevation: 2,
    width: "auto",
    alignSelf: 'center',
  },
  selectedDatesContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  selectedText: {
    fontSize: 14,
  },
  resetButton: {
    marginTop: 15,
    alignItems: 'center',
    backgroundColor: '#50C878',
    padding: 8,
    borderRadius: 4,
    width: width / 3,
    alignSelf: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});


export default styles;
