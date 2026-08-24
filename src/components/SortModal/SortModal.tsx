// import React from 'react';
// import { Modal, TouchableOpacity, View } from 'react-native';
// import { Dropdown } from 'react-native-element-dropdown';
// import styles from '.';
// import CrossIcon from '../Icons/Cross/CrossIcon';
// import { color } from 'react-native-elements/dist/helpers';

// const FilterModal = ({ isVisible, onClose, data, value, onChange, placeholder, clearValue }: any) => {
//     const getValue = () => {
//         return typeof value === 'object' && value !== null ? value?.value : value;
//     };

//     return (
//         <Modal
//             animationType="slide"
//             transparent={true}
//             visible={isVisible}
//             onRequestClose={onClose}
//         >
//             <View style={styles.modalOverlay}>
//                 <View style={styles.modalContainer}>
//                     <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//                         <CrossIcon />
//                     </TouchableOpacity>
//                     <Dropdown
//                         style={styles.dropdown}
//                         data={data}
//                         labelField="label"
//                         valueField="value"
//                         placeholder={placeholder}
//                         value={value}
//                         onChange={onChange}
//                         selectedTextStyle={styles.selectedTextStyle}
//                         placeholderStyle={styles.placeholderStyle}
//                         itemTextStyle={styles.itemTextStyle}
//                         containerStyle={styles.dropdownContainer}
//                         itemContainerStyle={styles.itemContainerStyle}
//                         dropdownPosition="bottom"
//                         iconStyle={styles.iconStyle}
//                         search
//                         inputSearchStyle={{
//                             color: '#272525ff'
//                         }}
//                         searchPlaceholder='Please search...'
//                         searchPlaceholderTextColor='#60606a'
//                     />
//                     {(getValue() || getValue() === 0) && getValue() != "all" ? (
//                         <TouchableOpacity onPress={clearValue} style={styles.clearButton}>
//                             <CrossIcon />
//                         </TouchableOpacity>
//                     ) : null}
//                 </View>
//             </View>
//         </Modal>
//     );
// };



// export default FilterModal;

import React, { useState, useEffect } from 'react';
import { Modal, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import styles from '.';
import CrossIcon from '../Icons/Cross/CrossIcon';

const FilterModal = ({ isVisible, onClose, data, value, onChange, placeholder, clearValue }: any) => {

    const [filteredData, setFilteredData] = useState(data);

    useEffect(() => {
        setFilteredData(data);
    }, [data]);

    useEffect(() => {
        if (!isVisible) {
            setFilteredData(data);
        }
    }, [isVisible]);

    const handleSearch = (text: string) => {

        const filtered = data.filter((item: any) =>
            item?.label?.toLowerCase().includes(text.toLowerCase())
        );

        setFilteredData(filtered);
    };

    const getValue = () => {
        return typeof value === 'object' && value !== null ? value?.value : value;
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>

                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <CrossIcon />
                    </TouchableOpacity>

                    <Dropdown
                        style={styles.dropdown}
                        data={filteredData}
                        labelField="label"
                        valueField="value"
                        placeholder={placeholder}
                        value={value}
                        onChange={onChange}
                        selectedTextStyle={styles.selectedTextStyle}
                        placeholderStyle={styles.placeholderStyle}
                        itemTextStyle={styles.itemTextStyle}
                        containerStyle={styles.dropdownContainer}
                        itemContainerStyle={styles.itemContainerStyle}
                        dropdownPosition="bottom"
                        iconStyle={styles.iconStyle}
                        search
                        autoScroll={false}
                        onChangeText={handleSearch}
                        inputSearchStyle={{
                            color: '#0F172A',
                            borderColor: '#E2E8F0',
                            borderRadius: 10,
                            backgroundColor: '#F8FAFC',
                            fontSize: 14,
                            fontFamily: 'SF Pro Text',
                            height: 42,
                        }}
                        searchPlaceholder="Please search..."
                        searchPlaceholderTextColor="#94A3B8"
                        activeColor="#EFF6FF"
                    />

                    {(getValue() || getValue() === 0) && getValue() != "all" ? (
                        <TouchableOpacity onPress={clearValue} style={styles.clearButton}>
                            <CrossIcon />
                        </TouchableOpacity>
                    ) : null}

                </View>
            </View>
        </Modal>
    );
};

export default FilterModal;