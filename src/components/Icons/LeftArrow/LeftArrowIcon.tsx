import React from 'react'
import Icon from '../../../assets/icons/ep_back.svg';
import { windowWidth } from '../../../constants/common.constants';

const LeftArrowIcon = () => {
  return (
    <Icon 
      width={windowWidth >= 600 ? 30 : 24} 
      height={windowWidth >= 600 ? 30 : 24} 
    />
  )
}

export default LeftArrowIcon