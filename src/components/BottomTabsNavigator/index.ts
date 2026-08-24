import { StyleSheet } from 'react-native';
import { getBottomSpace } from 'react-native-iphone-x-helper';
const styles = StyleSheet.create({
  tabBarStyle: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 24,
    height: 60 + getBottomSpace(),
    paddingBottom : getBottomSpace()
  },
})

export default styles 
