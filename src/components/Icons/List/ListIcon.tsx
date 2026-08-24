import React from 'react'
import Icon from '../../../assets/icons/list.svg';
import { windowWidth } from '../../../constants/common.constants';

const ListIcon = () => {
    return (
        <Icon
            width={windowWidth >= 600 ? 33 : 24}
            height={windowWidth >= 600 ? 33 : 24}
        />
    )
}

export default ListIcon