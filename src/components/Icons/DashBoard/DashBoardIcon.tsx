import React from 'react';
import Icon from '../../../assets/icons/dashboard.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const DashBoardIcon = () => (
    <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
    />
);

export default DashBoardIcon;