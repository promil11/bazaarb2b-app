import React from 'react';
import Icon from '../../../assets/icons/cart.svg';
import { windowWidth } from '../../../constants/common.constants';

const CartIcon = () => (
  <Icon 
    width={windowWidth >= 600 ? 30 : 24} 
    height={windowWidth >= 600 ? 30 : 24} 
  />
);
  
export default CartIcon;