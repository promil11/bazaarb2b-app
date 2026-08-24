import React from 'react'
import Icon from '../../../assets/icons/grid.svg';
import { windowWidth } from '../../../constants/common.constants';

const GridIcon = () => {
    return (
        <Icon
            width={windowWidth >= 600 ? 33 : 24}
            height={windowWidth >= 600 ? 33 : 24}
        />
    )
}

export default GridIcon