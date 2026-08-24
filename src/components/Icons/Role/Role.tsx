import React from 'react'
import Icon from '../../../assets/icons/role.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600
const RoleIcon = () => {
    return (
        <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
        />
    )
}

export default RoleIcon