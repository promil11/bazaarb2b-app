import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native'; // For navigation
import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import styles from '.';
import { windowWidth } from '../../constants/common.constants';
import PolicyFloatIcon from '../Icons/PolicyFloating/PolicyFloating';

const FloatingButton = () => {
    const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [position, setPosition] = useState({ x: windowWidth - 70, y: 10 + getBottomSpace(), // Adds padding for notches
  });

  const handlePress = () => {
    navigation.navigate('Impressum'); // Navigate to your Policy screen
  };

  return (
    <View style={[styles.floatingButton, { bottom: position.y, left: position.x }]}>
      <TouchableOpacity onPress={handlePress}>
        <PolicyFloatIcon />
      </TouchableOpacity>
    </View>
  );
};



export default FloatingButton;
