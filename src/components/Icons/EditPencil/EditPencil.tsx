import React from 'react'
import Icon from '../../../assets/icons/editpencil.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600 
const EditPencilIcon = () => {
    return (
        <Icon
            width={isTablet ? 40: 28}
            height={isTablet ? 40: 28}
        />
    )
}

export default EditPencilIcon