import React from 'react'
import Icon from '../../../assets/icons/menu-bar.svg';
import { windowWidth } from '../../../constants/common.constants';

const MenuBarIcon = () => {
  return (
    <Icon 
      width={windowWidth >= 600 ? 30 : 24} 
      height={windowWidth >= 600 ? 30 : 24} 
    />
  )
}

export default MenuBarIcon