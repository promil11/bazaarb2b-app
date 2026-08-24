import React from 'react'
import Icon from '../../../assets/icons/user.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const UserIcon = () => {
    return (
        <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
        />
    )
}

export default UserIcon