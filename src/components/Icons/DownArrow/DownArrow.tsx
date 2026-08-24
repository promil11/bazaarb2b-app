import React from 'react'
import Icon from '../../../assets/icons/downarrow.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const DownArrowIcon = ({width=15, height=15}) => {
    return (
        <Icon
            width={isTablet ? 20 : width}
            height={isTablet ? 20 : height}
        />
    )
}

export default DownArrowIcon