import React from 'react'
import Icon from '../../../assets/icons/policyfloat.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const PolicyFloatIcon = ({width= 24, height= 24}) => {
    return (
        <Icon
            width={isTablet ? 35 : width}
            height={isTablet ? 35 :  height}
        />
    )
}

export default PolicyFloatIcon