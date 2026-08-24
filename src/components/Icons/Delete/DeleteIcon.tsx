import React from 'react'
import Icon from '../../../assets/icons/delete.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600

const DeleteIcon = () => {
    return (
        <Icon
            width={isTablet ? 35 : 24}
            height={isTablet ? 35 : 24}
        />
    )
}

export default DeleteIcon