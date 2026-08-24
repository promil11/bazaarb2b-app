import React from 'react'
import Icon from '../../../assets/icons/translate.svg';
import { windowWidth } from '../../../constants/common.constants';
const TranslateIcon = ({width = 23, height=23}) => {
    return (
        <Icon
            width={windowWidth >= 600 ? 30 : width}
            height={windowWidth >= 600 ? 30 : height}
        />
    )
}

export default TranslateIcon