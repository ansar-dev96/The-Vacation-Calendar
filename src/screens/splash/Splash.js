import React, {useContext, useState} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '../../styles/Colors';
import FullScreenLogo from '../../components/FullScreenLogo';
import {useFocusEffect} from '@react-navigation/native';
import SplashSlider from './partials/SplashSlider';
import {AuthContext} from '../../context/AuthContext';

function Splash({navigation}) {
    // const {userInfo} = useContext(AuthContext);
    const [showLogo, setShowLogo] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            setShowLogo(true);
            const timer = setTimeout(() => {
                setShowLogo(false);
                // if (userInfo) {
                //     navigation.replace('Blogs');
                // } else {
                //     navigation.replace('Login');
                // }
            }, 1500);

            return () => clearTimeout(timer);
        }, [])
    );


    return (
        <SafeAreaView style={[styles.container]} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
            {showLogo ? <FullScreenLogo /> : <SplashSlider navigation={navigation} />}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
})

export default Splash;
