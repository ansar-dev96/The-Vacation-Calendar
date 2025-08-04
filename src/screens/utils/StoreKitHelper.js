import { NativeModules, Platform } from 'react-native';
import * as StoreKitHelper from './StoreKitHelper';


export async function openExternalPurchaseLink(url) {
    if (Platform.OS !== 'ios') {
        console.warn('Not running on iOS — external link not supported.');
        return;
    }

    if (!StoreKitHelper) {
        console.warn('StoreKitHelper not available');
        return;
    }

    try {
        await StoreKitHelper.openExternalPurchaseLink(url);
    } catch (e) {
        console.warn('Error opening external purchase link', e);
    }
}
