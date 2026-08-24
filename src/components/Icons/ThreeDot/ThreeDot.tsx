import React from 'react';
import Icon from '../../../assets/icons/threedot.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const ThreeDotIcon = () => (
    <Icon
        width={isTablet ? 20 : 18}
        height={isTablet ? 20: 18}
    />
);

export default ThreeDotIcon;