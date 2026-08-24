import React from 'react'
import Icon from '../../../assets/icons/selectedbox.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const SelectedBox = () => {
    return (
        <Icon
        width={isTablet ? 25 : 20}
        height={isTablet ? 25 : 20}
        />
    )
}

export default SelectedBox