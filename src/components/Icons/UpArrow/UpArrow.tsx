import React from 'react'
import Icon from '../../../assets/icons/uparrow.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const UpArrowIcon = () => {
    return (
        <Icon
        width={isTablet ? 20 : 15}
        height={isTablet ? 20 : 15}
        />
    )
}

export default UpArrowIcon