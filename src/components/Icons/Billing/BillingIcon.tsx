import React from 'react'
import Icon from '../../../assets/icons/billing.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const BillingIcon = () => {
    return (
        <Icon
            width={isTablet ? 40 : 24}
            height={isTablet ? 40 : 24}
        />
    )
}

export default BillingIcon