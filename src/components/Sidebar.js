import React, {useContext, useEffect, useRef, useState} from 'react';
import {
    Animated,
    Image, Linking, Modal,
    PanResponder,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity, View,
} from 'react-native';
import {colors} from '../styles/Colors';
import appStyles from '../styles/StyleSheet';
import {AuthContext} from '../context/AuthContext';
import NavigationService from '../navigation/NavigationService';
import {BASE_URL} from '../Config';

function Sidebar({sidebar, setSidebar}) {
    const {userInfo, logout, vacationApprovalCount, activeAccount} = useContext(AuthContext);
    const count = vacationApprovalCount || 0;

    const userRole = userInfo?.user?.role;
    const isAdministrator = userRole === 'Administrator';
    const isGuest = userRole === 'Guest';

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleNavigation = async (itemName) => {
        console.log('=== SIDEBAR DEBUG START ===');
        console.log('Sidebar: Navigation clicked for:', itemName);
        console.log('Sidebar: NavigationService exists:', !!NavigationService);
        console.log('Sidebar: NavigationService.navigate exists:', !!NavigationService.navigate);
        console.log('Sidebar: NavigationService.isReady:', NavigationService?.isReady ? NavigationService.isReady() : 'no isReady method');

        // Start closing sidebar animation but don't wait for it
        console.log('Sidebar: Starting animation...');
        Animated.timing(translateX, {
            toValue: 400,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            console.log('Sidebar: Animation completed, setting sidebar to false');
            setSidebar(false);
        });

        if (itemName === 'Log Out') {
            logout();
        } else if (itemName === 'Profile Information' && !isGuest) {
            NavigationService.navigate('Profile', null);
        } else if (itemName === 'Guest Book') {
            NavigationService.navigate('GuestBook', null);
        } else if (itemName === 'Bulletins') {
            NavigationService.navigate('BulletinBoard', null);
        } else if (itemName === 'Subscription') {
            const platform = activeAccount?.platform?.toLowerCase();
            if (platform === 'paypal' || Platform.OS === 'android') {
                NavigationService.navigate('PayPalSubscription');
            } else {
                NavigationService.navigate('Subscription');
            }
        } else if (itemName === 'Food Items') {
            NavigationService.navigate('FoodShopping', null);
        } else if (itemName === 'Privacy Policy') {
            Linking.openURL(`${BASE_URL}/privacy-policy`);
        } else if (itemName === 'Terms of Service') {
            Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/');
        } else if (itemName === 'Vacation Approval') {
            NavigationService.navigate('VacationApproval', null);
        }

        console.log('=== SIDEBAR DEBUG END ===');
    };

    let sidebarItems = [
        ...(isGuest
                ? []
                : [
                    {
                        name: 'Profile Information',
                        icon: require('../assets/media/icons/user-white.png'),
                    },
                ]
        ),
        {
            name: 'Guest Book',
            icon: require('../assets/media/icons/guest-book.png'),
        },
        {
            name: 'Bulletins',
            icon: require('../assets/media/icons/frame.png'),
        },
        {
            name: 'Food Items',
            icon: require('../assets/media/icons/food-items.png'),
        },
        ...(!isAdministrator
                ? []
                : [
                    {
                        name: 'Vacation Approval',
                        icon: require('../assets/media/icons/calander.png'),
                    },
                ]
        ),
        {
            name: 'Subscription',
            icon: require('../assets/media/icons/frame.png'),
        },
        {
            name: 'Privacy Policy',
            icon: require('../assets/media/icons/frame.png'),
        },
        {
            name: 'Terms of Service',
            icon: require('../assets/media/icons/price.png'),
        },
        {
            name: 'Log Out',
            icon: require('../assets/media/icons/exit.png'),
        },
    ];

    const translateX = useRef(new Animated.Value(300)).current;

    useEffect(() => {
        Animated.timing(translateX, {
            toValue: sidebar ? 0 : 400,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [sidebar]);

    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                // Only handle pan if it's a clear swipe gesture (AAB fix)
                return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 50;
            },
            onPanResponderMove: (evt, gestureState) => {
                if (gestureState.dx > 0) {
                    translateX.setValue(gestureState.dx);
                }
            },
            onPanResponderRelease: (evt, gestureState) => {
                if (gestureState.dx > 100) { // Changed threshold for better touch detection
                    Animated.timing(translateX, {
                        toValue: 400,
                        duration: 300,
                        useNativeDriver: true,
                    }).start(() => setSidebar(false));
                } else {
                    Animated.timing(translateX, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }).start();
                }
            },
        }),
    ).current;

    const closeSidebar = () => {
        Animated.timing(translateX, {
            toValue: 400,
            duration: 300,
            useNativeDriver: true,
        }).start(() => setSidebar(false));
    };

    const handleDeleteAccount = async () => {
        setDeleting(true);
        try {
            console.log('Sidebar: Attempting to delete account...');
            const response = await fetch(`${BASE_URL}/api/guest/user/delete-user`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userInfo.token}`,
                },
            });

            if (response.ok) {
                console.log('Sidebar: Account deleted successfully');
                logout();
            } else {
                console.error('Sidebar: Delete account failed with status:', response.status);
            }
        } catch (err) {
            console.error('Sidebar: Error deleting user:', err);
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    return (
        <>
            <Animated.View
                style={[styles.sidebarContainer, {transform: [{translateX}], elevation: 20, zIndex: 999}]}
                {...panResponder.panHandlers}
                pointerEvents="auto" // Changed from "box-none" to "auto" for better touch handling
            >
                <Image
                    source={require('../assets/media/icons/logo.png')}
                    resizeMode="contain"
                    style={{
                        width: '100%',
                        height: 70,
                        marginBottom: Platform.OS === 'ios' ? 10 : 20,
                    }}
                />

                {sidebarItems.map((item, index) => (
                    <View
                        key={index}
                        pointerEvents="auto" // Changed from "box-none" to "auto"
                        style={{width: '100%'}}
                    >
                        <TouchableOpacity
                            style={[
                                styles.sidebarItem,
                                index !== sidebarItems.length - 1 && styles.sidebarItemWithBorder,
                            ]}
                            onPress={() => {
                                console.log('TouchableOpacity clicked for:', item.name);
                                console.log('Current timestamp:', Date.now());
                                handleNavigation(item.name);
                            }}
                            activeOpacity={0.7}
                            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}} // Added for better touch area
                        >
                            <Image source={item.icon} style={styles.sidebarIcon}/>
                            <Text
                                style={[
                                    appStyles.regularText,
                                    appStyles.fs14,
                                    {color: colors.secondary},
                                ]}
                            >
                                {item.name}
                            </Text>
                            {item.name === 'Vacation Approval' && count > 0 && (
                                <Text style={styles.badge}>
                                    {count > 99 ? '99+' : count}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                ))}

                <TouchableOpacity
                    style={[
                        styles.sidebarItem,
                        {
                            marginTop: 'auto',
                            alignItems: 'center',
                            flexDirection: 'row',
                            justifyContent: 'center',
                            borderColor: colors.lightBlueGrey,
                        },
                    ]}
                    onPress={() => setShowDeleteModal(true)}
                    activeOpacity={0.7}
                    hitSlop={{top: 10, bottom: 10, left: 10, right: 10}} // Added for better touch area
                >
                    <Image
                        source={require('../assets/media/icons/trash.png')}
                        style={{width: 20, height: 20, marginBottom: 10}}
                    />
                    <Text
                        style={[
                            appStyles.regularText,
                            appStyles.fs16,
                            {color: 'red', marginBottom: 10},
                        ]}
                    >
                        Delete Account
                    </Text>
                </TouchableOpacity>
            </Animated.View>

            {sidebar && (
                <TouchableOpacity
                    style={[styles.overlay]}
                    onPress={() => {
                        console.log('Overlay clicked - closing sidebar');
                        closeSidebar();
                    }}
                    activeOpacity={1}
                />
            )}

            <Modal
                transparent
                animationType="fade"
                visible={showDeleteModal}
                onRequestClose={() => setShowDeleteModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={[appStyles.boldText, appStyles.fs16, {marginBottom: 10, textAlign: 'center'}]}>
                            Confirm Deletion
                        </Text>
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.fs14,
                                {textAlign: 'center', marginBottom: 20, color: colors.greyLight},
                            ]}
                        >
                            Are you sure you want to delete your account? This action cannot be undone.
                        </Text>

                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity
                                style={[styles.modalButton, {backgroundColor: colors.primary, marginRight: 10}]}
                                onPress={handleDeleteAccount}
                                disabled={deleting}
                                activeOpacity={0.8}
                            >
                                <Text style={[appStyles.fs15, {color: 'white'}]}>
                                    {deleting ? 'Deleting...' : 'Delete'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, {backgroundColor: '#e0e0e0'}]}
                                onPress={() => setShowDeleteModal(false)}
                                activeOpacity={0.8}
                            >
                                <Text style={[appStyles.fs15, {color: colors.secondary}]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );

}

const styles = StyleSheet.create({
    sidebarContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 0 : 35,
        right: 0,
        bottom: 0,
        height: Platform.OS === 'ios' ? 'auto' : '100%',
        width: '85%',
        backgroundColor: colors.white,
        zIndex: 1000,
        paddingHorizontal: 30,
        paddingVertical: 10,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        alignItems: 'center',
        borderTopLeftRadius: 30,
        borderBottomLeftRadius: 30,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        paddingVertical: 15,
        gap: 15,
    },
    sidebarItemWithBorder: {
        borderBottomWidth: 1,
        borderColor: colors.lightBlueGrey,
    },
    sidebarIcon: {
        width: 30,
        height: 30,
    },
    overlay: {
        backgroundColor: colors.black,
        position: 'absolute',
        top: 0,
        right: 0,
        left: 0,
        bottom: 0,
        zIndex: 500, // Changed from 1 to 500 (less than sidebar's 999)
        opacity: 0.5,
    },
    badge: {
        backgroundColor: colors.primary,
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 100,
        overflow: 'hidden',
        marginLeft: 'auto',
        textAlign: 'center',
        minWidth: 22,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    modalBox: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 25,
        width: '100%',
        maxWidth: 350,
        alignItems: 'center',
    },
    dangerBtn: {
        backgroundColor: '#d9534f',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalButtonRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        marginTop: 10,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
});

export default Sidebar;
