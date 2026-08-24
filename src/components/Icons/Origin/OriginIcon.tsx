import React from 'react';
import Icon from '../../../assets/icons/origin.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const OriginIcon = () => (
    <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
    />
);

export default OriginIcon;