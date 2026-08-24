import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, TextInput, View } from "react-native";
import MinusIcon from "../Icons/Minus/MinusIcon";
import PlusIcon from "../Icons/Plus/PlusIcon";
import styles from "./index";

const Quantities = ({ quantity,setQuantity,setQuantityError, width = 144,btnSize}: any) => {
  const {t} = useTranslation()
  const handleClick = (type: any) => {
    const steps = quantity?.steps ? parseInt(quantity?.steps) : 1;
    const min: any = quantity?.min ? parseInt(quantity?.min) : 1;
    const max: any = quantity?.max != "" ? quantity?.max == null ? 10000000 : (quantity?.max ? parseInt(quantity?.max) : 1) : "";
    if (
      type === "Increasing" &&
      ((parseInt(quantity.current) < max &&
        parseInt(quantity.current) + steps <= max) ||
        max == "")
    ){
      setQuantity({ ...quantity, current: parseInt(quantity.current) + steps });
    } 
    if (   type === "Decreasing" &&   parseInt(quantity.current) > min &&parseInt(quantity.current) - steps >= min ) {
      setQuantity({ ...quantity, current: parseInt(quantity.current) - steps });
    }
  };

  const validateQuantity = (value: any) => {
    const { min, max, steps } = quantity;
    if (parseInt(value) < parseInt(min)) {
      return `${t("common.NearestPossibleQuantityIs")} ${min}`;
    } else if (parseInt(value) > parseInt(max)) {
      return `${t("common.NearestPossibleQuantityIs")} ${max}`;
    } else if ((parseInt(value) - parseInt(min)) % steps !== 0) {
      const nearestValidValue = Math.round((value - min) / steps) * steps + min;
      return `${t("common.QuantityNotValid")} ${nearestValidValue}`;
    } else {
      return null;
    }
  };

  useEffect(() => {
    const value = parseInt(quantity?.current, 10);
    setQuantityError(validateQuantity(quantity?.current));
  }, [quantity?.current]);


  return (
    <View style={[styles.container, { width: width}]}>
      <Pressable
      style={({ pressed }) => [
        styles.upperButton, 
        pressed ? styles.pressedStyleItem : null,
      ]}
        disabled={parseInt(quantity?.current) === parseInt(quantity?.min)}
        onPress={() => handleClick("Decreasing")}
      >
        <View style={[styles.button]}>
          <MinusIcon width={btnSize} height={btnSize} />
        </View>
      </Pressable>
      <TextInput
        value={quantity?.min > Number("100000") ? quantity?.current : quantity?.current?.toString().length > 5 ? `${quantity?.current?.toString().slice(0,5)}...` : quantity?.current?.toString()}
        onChangeText={(text) =>
          setQuantity({ ...quantity, current: parseInt(text.toString() < "0" ? "0" : text || "0", 10) })
        }
        style={[styles.input]}
        keyboardType="numeric"
      />
      <Pressable
        style={({ pressed }) => [
          styles.upperButton, 
          pressed ? styles.pressedStyleItem : null,
        ]}
        disabled={
          parseInt(quantity?.current) === parseInt(quantity?.max) ||
          parseInt(quantity?.current) + parseInt(quantity?.steps) >
          parseInt(quantity?.max)
        }
        onPress={() => handleClick("Increasing")}
      >
        <View style={[styles.button]}>
          <PlusIcon width={btnSize} height={btnSize} />
        </View>
      </Pressable>
    </View>
  );
};

export default Quantities;
