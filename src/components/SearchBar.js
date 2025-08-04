import React, {useEffect, useState} from 'react';
import {Image, StyleSheet, TextInput, View} from 'react-native';
import appStyles from '../styles/StyleSheet';
import {colors} from '../styles/Colors';

function SearchBar({text, setSearch, isBorder}) {
    const [input, setInput] = useState('');

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            // if (input.length < 0) {
            //     setSearch(input);
            // } else {
            //     console.log('Search input:', input);
                console.log('Input is empty. Setting search to an empty string.');
                setSearch(input);
            // }
        }, 800);

        return () => clearTimeout(delayDebounceFn);
    }, [input]);


    return (
        <View style={[styles.searchbarContainer, {borderColor: isBorder ? colors.darkWhite : colors.primaryLight2}]}>
            <TextInput
                value={input}
                onChangeText={setInput} // Update local input state
                placeholder={text ? text : 'Search here...'}
                placeholderTextColor={colors.mediumGrey}
                style={[
                    appStyles.flex1,
                    appStyles.regularText,
                    appStyles.fs14,
                    {
                        color: colors.secondary,
                        height: 42,
                    },
                ]}
            />
            {
                !isBorder && (
                    <Image
                        source={require('../assets/media/icons/search.png')}
                        style={{width: 25, height: 25}}
                        resizeMode={'contain'}
                    />
                )
            }
        </View>
    );
}

const styles = StyleSheet.create({
    searchbarContainer: {
        paddingHorizontal: 18,
        paddingVertical: 5,
        borderWidth: 1,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
});

export default SearchBar;
