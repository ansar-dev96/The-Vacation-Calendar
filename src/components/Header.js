import React, {useContext} from 'react';
import {
    Image,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {colors} from '../styles/Colors';
import appStyles from '../styles/StyleSheet';
import {AuthContext} from '../context/AuthContext';
import {BASE_URL} from '../Config';

function Header({title, backBtn, setSidebar}) {
    const {userProfile, userInfo} = useContext(AuthContext);
    const isNotActiveAccount = !userInfo?.subscription;
    const navigation = useNavigation();

    return (
        <View
            style={[
                styles.headerContainer,
                appStyles.dFlexROW,
                appStyles.alignItemsCenter,
                appStyles.JustifyContentBetween,
                {gap: 10},
            ]}>
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10}]}>
                {backBtn && (
                    <TouchableOpacity
                        style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginTop: 4}]}
                        onPress={() => navigation.goBack()}>
                        <Image
                            source={require('../assets/media/icons/ArrowLeft.png')}
                            resizeMode={'cover'}
                            style={[{width: 26, height: 26}]}
                        />
                    </TouchableOpacity>
                )}
                <Text
                    style={[
                        appStyles.semiBoldText,
                        appStyles.fs22,
                        {
                            color: colors.white,
                            marginBottom: -4,
                        },
                    ]}>
                    {title}
                </Text>
            </View>
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10}]}>

                <TouchableOpacity
                    activeOpacity={userInfo?.user?.role !== 'Guest' ? 0.5 : 1}
                    onPress={() => {
                        if (userInfo?.user?.role !== 'Guest') {
                            navigation.navigate('Profile');
                        }
                    }}
                >
                    {
                        !isNotActiveAccount ? (
                            <View>
                                {userProfile.profile_photo_path ? (
                                    <Image
                                        source={{uri: `${BASE_URL}/storage/${userProfile.profile_photo_path}`}}
                                        resizeMode={'cover'}
                                        style={{width: 40, height: 40, borderRadius: 50}}
                                    />
                                ) : (
                                    <>
                                        <Image
                                            source={require('../assets/media/icons/default-profile-photo.png')}
                                            style={{width: 40, height: 40, borderRadius: 50}}
                                            resizeMode={'cover'}/>
                                    </>
                                )}

                            </View>
                        ) : (
                            <Image
                                source={require('../assets/media/icons/default-profile-photo.png')}
                                style={{width: 40, height: 40, borderRadius: 500}}
                                resizeMode={'cover'}/>
                        )
                    }
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSidebar(show => !show)}>
                    <Image
                        source={require('../assets/media/icons/Sort.png')}
                        resizeMode={'cover'}
                        style={{width: 28, height: 28}}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        backgroundColor: colors.secondary,
        width: '100%',
        paddingTop: Platform.OS === 'ios' ? 5 : 25,
        paddingBottom: 20,
        paddingHorizontal: 15,
    },
});

export default Header;
