import React from 'react'
import Icon from '../../../assets/icons/listunselect.svg';
import { windowWidth } from '../../../constants/common.constants';

const ListUnselectedIcon = () => {
    return (
        <Icon
            width={windowWidth >= 600 ? 33 : 24}
            height={windowWidth >= 600 ? 33 : 24}
        />
    )
}

export default ListUnselectedIcon