import React from 'react'
import Icon from '../../../assets/icons/product.svg';
import { windowWidth } from '../../../constants/common.constants';
const isTablet = windowWidth >= 600
const ProductIcon = () => {
    return (
        <Icon
        width={isTablet ? 30 : 24}
        height={isTablet ? 30 : 24}
        />
    )
}

export default ProductIcon