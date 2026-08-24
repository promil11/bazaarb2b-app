import React from 'react'
import Icon from '../../../assets/icons/logincart.svg';
import { windowWidth } from '../../../constants/common.constants';

const isTablet = windowWidth >= 600

const LoginCartIcon = () => {
    return (
        <Icon
            width={isTablet ? 200 : 150}
            height={isTablet ? 200 : 150}
        />
    )
}

export default LoginCartIcon