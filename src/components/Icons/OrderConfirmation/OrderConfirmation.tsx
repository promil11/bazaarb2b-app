import React from 'react'
import Icon from '../../../assets/icons/orderconfirmation.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const OrderConfirmationIcon = () => {
    return (
        <Icon
            width={isTablet ? 300 : 200}
            height={isTablet ? 300 :200}
        />
    )
}

export default OrderConfirmationIcon