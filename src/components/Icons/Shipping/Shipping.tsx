import React from 'react'
import Icon from '../../../assets/icons/shipping.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const ShippingIcon = () => {
    return (
        <Icon
            width={isTablet ? 40 : 24}
            height={isTablet ? 40 : 24}
        />
    )
}

export default ShippingIcon