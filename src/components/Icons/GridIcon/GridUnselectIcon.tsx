import React from 'react'
import Icon from '../../../assets/icons/gridunselect.svg';
import { windowWidth } from '../../../constants/common.constants';

const GridUnselectIcon = () => {
    return (
        <Icon
            width={windowWidth >= 600 ? 33 : 24}
            height={windowWidth >= 600 ? 33 : 24}
        />
    )
}

export default GridUnselectIcon