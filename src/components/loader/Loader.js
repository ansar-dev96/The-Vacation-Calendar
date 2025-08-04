import React from 'react';
import {Image, View, StyleSheet, ActivityIndicator} from 'react-native';
import {colors} from '../../styles/Colors';

const Loader = () => {
    return (
        <View style={styles.loaderContainer}>
            {/*<Image*/}
            {/*    source={require('../../assets/loader/loader-latest.gif')}*/}
            {/*    resizeMode="contain"*/}
            {/*    style={styles.loaderImage}*/}
            {/*/>*/}

            <ActivityIndicator size="large" color={colors.primary}/>

        </View>

    );
};

const styles = StyleSheet.create({
    loaderContainer: {
        ...StyleSheet.absoluteFillObject, // Makes the loader cover the entire screen
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.65)', // Semi-transparent background
        zIndex: 1000, // Ensure it appears above other components
    },
    loaderImage: {
        width: 70,
        height: 70,
    },
});

export default Loader;
