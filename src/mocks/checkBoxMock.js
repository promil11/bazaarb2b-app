import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const CheckBox = ({
  value = false,
  onValueChange,
  disabled = false,
  tintColors,
  style,
}: any) => {
  const checkedColor = tintColors?.true || '#223794';
  const uncheckedBorder = tintColors?.false || '#CBD5E1';

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onValueChange && onValueChange(!value)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!value, disabled: !!disabled }}
      style={[
        {
          width: 22,
          height: 22,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: value ? checkedColor : uncheckedBorder,
          backgroundColor: value ? checkedColor : '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {value ? (
        <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 6L9 17L4 12"
            stroke="#FFFFFF"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : (
        <View />
      )}
    </Pressable>
  );
};

export default CheckBox;
export { CheckBox };
