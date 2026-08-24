import React from 'react';
import Icon from '../../../assets/icons/cross.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const CrossIcon = () => (
    <Icon
        width={isTablet ? 25 : 16}
        height={isTablet ? 25 : 16}
    />
);

export default CrossIcon;