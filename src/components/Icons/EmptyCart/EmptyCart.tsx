import React from 'react'
import Icon from '../../../assets/icons/emptycart.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const EmptyCartIcon = () => {
    return (
        <Icon
            width={isTablet ? 250 : 150}
            height={isTablet ? 250 : 150}
        />
    )
}

export default EmptyCartIcon