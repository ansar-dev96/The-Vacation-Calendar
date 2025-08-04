import React, {useContext, useState} from 'react';
import {View, TouchableOpacity, Image, Text, StyleSheet, Platform, Linking, Modal} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {colors} from '../styles/Colors';
import appStyles from '../styles/StyleSheet';
import ButtonStyles from '../styles/ButtonStyles';

import {AuthContext} from '../context/AuthContext';
import {BASE_URL} from '../Config';

function Footer() {
    const {userInfo, activeAccount, notificationsCount} = useContext(AuthContext);
    const navigation = useNavigation();
    const route = useRoute();

    const isActive = !!activeAccount;
    const isActiveAccount = activeAccount?.status === 'ACTIVE';
    const isNotActiveAccount = !isActive || !isActiveAccount;
    const userRole = userInfo?.user?.role;
    const isAdministrator = userRole === 'Administrator';

    const [showInactiveModal, setShowInactiveModal] = useState(false);

    const navigateToSubscriptionScreen = () => {
        setShowInactiveModal(false); // close modal before navigating
        if (Platform.OS === 'ios') {
            navigation.navigate('Subscription');
        } else {
            navigation.navigate('PayPalSubscription');
        }
    };

    const handleCalendarClick = () => {
        if (isAdministrator && isNotActiveAccount) {
            setShowInactiveModal(true); // just show modal
        } else {
            navigation.navigate('Calendar');
        }
    };

    const handleNotificationClick = () => {
        if (isAdministrator && isNotActiveAccount) {
            setShowInactiveModal(true); // just show modal
        } else {
            navigation.navigate('Notifications');
        }
    };


    const footerBar = [
        {
            title: 'Calendar',
            unActiveIcon: require('../assets/media/icons/calander.png'),
            activeIcon: require('../assets/media/icons/calander-active.png'),
            onPress: handleCalendarClick,
            relatedRoutes: ['Calendar', 'ScheduleVacation', 'ScheduleTask'],
        },
        {
            title: 'Photo Albums',
            unActiveIcon: require('../assets/media/icons/photo.png'),
            activeIcon: require('../assets/media/icons/photo-active.png'),
            onPress: () => navigation.navigate('PhotoAlbums'),
            relatedRoutes: ['PhotoAlbums', 'PhotoAlbumView', 'AddPhotoAlbum', 'EditPhotoAlbum'],
            width: 23,
            height: 23,
        },
        {
            title: 'Local Guide',
            unActiveIcon: require('../assets/media/icons/local-book.png'),
            activeIcon: require('../assets/media/icons/local-book-active.png'),
            onPress: () => navigation.navigate('LocalGuide'),
            relatedRoutes: ['LocalGuide', 'LocalGuideDetail', 'AddLocalGuide', 'EditLocalGuide'],
            width: 22,
            height: 22,
        },
        {
            title: 'Blogs',
            unActiveIcon: require('../assets/media/icons/blog.png'),
            activeIcon: require('../assets/media/icons/blog-active.png'),
            onPress: () => navigation.navigate('Blogs'),
            relatedRoutes: ['Blogs', 'BlogDetail', 'AddBlog', 'EditBlog'],
        },
        ...(userRole === 'Guest'
            ? [
                {
                    title: 'Bulletins',
                    unActiveIcon: require('../assets/media/icons/frame.png'),
                    activeIcon: require('../assets/media/icons/frame-active.png'),
                    onPress: () => navigation.navigate('BulletinBoard'),
                    relatedRoutes: ['BulletinBoard'],
                    width: 26,
                    height: 26,
                },
            ]
            : [
                {
                    title: 'Notifications',
                    unActiveIcon: require('../assets/media/icons/bell.png'),
                    activeIcon: require('../assets/media/icons/bell-active.png'),
                    onPress: handleNotificationClick,
                    relatedRoutes: ['Notifications'],
                    showBadge: true,
                }
                ,
            ]),
    ];

    const handleOpenPortal = () => {
        Linking.openURL(`${BASE_URL}/login`);
    };

    return (
        <View style={{paddingTop: 0}}>
            <View style={[styles.footerContainer]}>
                {footerBar.map((item, index) => {
                    const isActive = item?.relatedRoutes?.includes(route.name);
                    return (
                        <TouchableOpacity key={index} onPress={item.onPress} style={[styles.iconContainer]}>
                            <View style={{position: 'relative'}}>
                                <Image
                                    source={isActive ? item.activeIcon : item.unActiveIcon}
                                    resizeMode={'contain'}
                                    style={{width: item.width ?? 24, height: item.height ?? 24}}
                                />

                                {item.showBadge && notificationsCount > 0 && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>
                                            {notificationsCount > 99 ? '99+' : notificationsCount}
                                        </Text>
                                    </View>
                                )}
                            </View>

                            <Text style={[styles.text, isActive ? styles.activeText : styles.inactiveText]}>
                                {item.title}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>


            <Modal
                animationType="fade"
                transparent={true}
                visible={showInactiveModal}
                onRequestClose={() => setShowInactiveModal(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={[styles.modalContent, {alignItems: 'center', justifyContent: 'center'}]}>
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowInactiveModal(false)}>
                            <Image
                                source={require('../assets/media/icons/cross-black.png')}
                                style={{width: 35, height: 35}}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>

                        <Image
                            source={require('../assets/media/icons/circle-exclamation.png')}
                            style={{width: 50, height: 50, marginVertical: 10}}
                            resizeMode="contain"
                        />

                        <Text style={[
                            appStyles.boldText,
                            appStyles.fs18,
                            {color: colors.secondary, textAlign: 'center', marginBottom: 15},
                        ]}>
                            Account Not Active
                        </Text>

                        <Text style={[
                            appStyles.regularText,
                            appStyles.fs13,
                            {color: colors.secondary, textAlign: 'center', paddingHorizontal: 20, marginBottom: 20},
                        ]}>
                            Your account is currently inactive. Please activate your account via the web portal.
                        </Text>

                        <View style={{width: '100%', gap: 10}}>
                            {Platform.OS === 'ios' && (
                                <TouchableOpacity
                                    onPress={navigateToSubscriptionScreen}
                                    style={[ButtonStyles.secondaryBtn, {width: '100%'}]}
                                >
                                    <Text style={[appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                                        Manage In-App Subscription
                                    </Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                onPress={handleOpenPortal}
                                style={[ButtonStyles.primaryBtn, {width: '100%'}]}
                            >
                                <Text style={[appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                                    Go to Web Portal
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Platform.OS === 'ios' ? 25 : 20,
        paddingTop: 22,
        paddingBottom: Platform.OS === 'ios' ? 32 : 22,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
    },
    text: {
        fontSize: 10,
    },
    activeText: {
        color: colors.primary,
    },
    inactiveText: {
        color: colors.secondary,
    },
    badge: {
        position: 'absolute',
        top: -6,
        left: 13,
        backgroundColor: colors.primary,
        borderRadius: 10,
        paddingHorizontal: 5,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
    },

    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    modalContent: {
        backgroundColor: colors.white,
        width: '95%',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 20,
        alignItems: 'center',
    },
    modalTop: {
        paddingTop: 10,
        position: 'relative',
        paddingHorizontal: 15,
        alignItems: 'flex-start',
    },
    closeBtn: {
        position: 'absolute',
        top: 5,
        right: 5,
    },

});

export default Footer;
