import React from 'react';
import Icon from '../../../assets/icons/flavour.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const FlavourIcon = () => (
    <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
    />
);

export default FlavourIcon;