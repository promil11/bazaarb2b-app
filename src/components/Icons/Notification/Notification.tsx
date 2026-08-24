import React from 'react'
import Icon from '../../../assets/icons/notification.svg';
import { windowWidth } from '../../../constants/common.constants';

const NotificationIcon = () => {
    return (
        <Icon
            width={windowWidth >= 600 ? 30 : 24}
            height={windowWidth >= 600 ? 30 : 24}
        />
    )
}

export default NotificationIcon