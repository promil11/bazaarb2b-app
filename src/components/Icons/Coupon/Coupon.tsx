import React from 'react';
import Icon from '../../../assets/icons/coupon.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const CouponIcon = () => (
    <Icon
    width={isTablet ? 30 : 24}
    height={isTablet ? 30 : 24}
    />
);

export default CouponIcon;