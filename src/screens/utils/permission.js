import {Alert, Linking, PermissionsAndroid, Platform} from 'react-native';
import {request, PERMISSIONS, RESULTS, check} from 'react-native-permissions';

// Request Camera Permission
export const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
        const permission = PERMISSIONS.IOS.CAMERA;

        const status = await check(permission);

        if (status === RESULTS.GRANTED) {
            return true;
        } else if (status === RESULTS.DENIED) {
            const result = await request(permission);
            return result === RESULTS.GRANTED;
        } else if (status === RESULTS.BLOCKED) {
            Alert.alert(
                'Camera Permission Required',
                'Camera access is blocked. Please enable it in Settings.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => Linking.openSettings() }
                ]
            );
            return false;
        }

        return false;
    }
};

// Request Gallery Permission
export const requestGalleryPermission = async () => {
    if (Platform.OS === 'android') {
        const permission = Platform.Version >= 33
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

        const granted = await PermissionsAndroid.request(permission);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
        const permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
        const status = await check(permission);

        if (status === RESULTS.GRANTED) {
            return true;
        } else if (status === RESULTS.DENIED) {
            const result = await request(permission);
            return result === RESULTS.GRANTED;
        } else if (status === RESULTS.BLOCKED) {
            Alert.alert(
                'Gallery Permission Required',
                'Gallery access is blocked. Please enable it in Settings.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => Linking.openSettings() }
                ]
            );
            return false;
        }

        return false;
    }
};
