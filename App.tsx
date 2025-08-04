/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import Navigation from './src/navigation/Navigation';
import {AuthProvider} from './src/context/AuthContext';
import ErrorModal from './src/components/modal/ErrorModal';
import {ToastProvider} from 'react-native-toast-notifications';
import appStyles from './src/styles/StyleSheet';
import {colors} from './src/styles/Colors';
import ToastIcon from './src/components/ToastIcon';

function App(): React.JSX.Element {
    return (
        <ToastProvider
            placement= 'top'
            duration={5000}
            animationType='slide-in'
            animationDuration={250}
            offsetTop={60}
            textStyle={{
                ...appStyles.semiBoldText,
                color: colors.white,
                ...appStyles.fs15,
                ...appStyles.capitalize,
            }}
            style={{
                width: '100%',
                alignItems: 'center',
                gap: 8,
                padding: 15,
            }}
            successIcon={<ToastIcon success={true} danger={false}/>}
            dangerIcon={<ToastIcon danger={true} success={false}/>}
        >
            <AuthProvider>
                <ErrorModal/>
                <Navigation/>
            </AuthProvider>
        </ToastProvider>
    );
}

export default App;
