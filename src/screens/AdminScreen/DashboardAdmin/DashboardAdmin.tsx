import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppDispatch } from '../../../redux/store';
import { setComeFromAdminPanel } from '../../../redux/slices/userSlice/userSlice';
import { useNavigation } from '@react-navigation/core';


const CustomBackTabButton = (props: any) => {
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();

  return (
    <TouchableOpacity
      {...props}
      onPress={() => {
        dispatch(setComeFromAdminPanel(true));
        (navigation as any).navigate("Home");
      }}
      style={{
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
      }}
    >
      <Ionicons name="arrow-back" size={24} color="black" />
      <Text style={{ fontSize: 12, color: "black" }}>Back To</Text>
    </TouchableOpacity>
  );
};

export default CustomBackTabButton;
