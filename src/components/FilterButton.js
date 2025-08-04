import React from 'react';
import ButtonStyles from '../styles/ButtonStyles';
import {Text, TouchableOpacity} from 'react-native';
import appStyles from '../styles/StyleSheet';
import {colors} from '../styles/Colors';

function FilterButton({text, onPress, isActive}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                isActive ? ButtonStyles.primaryBtn : ButtonStyles.grayBtn,
                {paddingHorizontal: 30},
            ]}
        >
            <Text
                style={[
                    isActive ? appStyles.semiBoldText : appStyles.regularText,
                    appStyles.fs14,
                    appStyles.textCenter,
                    appStyles.capitalize,{color: isActive ? colors.white : colors.secondary},
                ]}
            >
                {text}
            </Text>
        </TouchableOpacity>
    );
}

export default FilterButton;
