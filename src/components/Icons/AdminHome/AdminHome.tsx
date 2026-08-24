import React from 'react'
import Icon from '../../../assets/icons/AdminHome.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const AdminHome = () => {
    return (
        <Icon
            width={isTablet ? 33 : 27}
            height={isTablet ? 33 : 27}
        />
    )
}

export default AdminHome