import React from 'react'
import Icon from '../../../assets/icons/policy.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const PolicyIcon = ({width= 24, height= 24}) => {
    return (
        <Icon
        width={isTablet ? 30 : width}
        height={isTablet ? 30 : height}
        />
    )
}

export default PolicyIcon