import React from 'react';
import {Image, View} from 'react-native';

function ToastIcon({success, danger}) {
    return (
        <View>
            {success && <Image source={require('../assets/media/icons/toast-success-circle.png')} style={{width: 24, height: 24}} />}
            {danger && <Image source={require('../assets/media/icons/toast-error-icon.png')} style={{width: 20, height: 22}} />}
        </View>
    );
}

export default ToastIcon;
