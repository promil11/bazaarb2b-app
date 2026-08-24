import React from 'react';
import Icon from '../../../assets/icons/wishlist.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const WishListIcon = ({width=isTablet ? 30 : 24, height=isTablet ? 30 : 24 }) => (
    <Icon
    width={width}
    height={height}
    />
);

export default WishListIcon;