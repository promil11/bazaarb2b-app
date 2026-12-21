import React from 'react'
import Icon from '../../../assets/icons/orderconfirmation.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
interface OrderConfirmationIconProps {
    size?: number;
}

const OrderConfirmationIcon = ({ size }: OrderConfirmationIconProps) => {
    const dimension = size ?? (isTablet ? 300 : 200);
    return (
        <Icon
            width={dimension}
            height={dimension}
        />
    )
}

export default OrderConfirmationIcon