import React, {useContext, useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import {AuthContext} from '../../context/AuthContext';
import axios from 'axios';
import {BASE_URL} from '../../Config';
import AsyncStorage from '@react-native-async-storage/async-storage';

function Notification({notification, setIsRead}) {
    const {userInfo, fetchVacationApprovalCount} = useContext(AuthContext);
    const [isMarking, setIsMarking] = useState(false);

    const markAsRead = async (id) => {
        try {
            setIsMarking(true); // ⬅️ Start loading for this notification
            const url = `${BASE_URL}/api/dash/notifications/read-notification`;

            const response = await axios.get(url, {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
                params: {
                    id,
                },
            });

            if (response.status === 200) {
                await fetchVacationApprovalCount(userInfo.token);
                console.log(`Notification with ID ${id} marked as read successfully.`);

                const result = response.data;

                setTimeout(() => {
                    setIsRead(true);
                }, 1000);

                setTimeout(() => {
                    setIsRead(false);
                }, 2000);

                console.log(result);
            } else {
                console.error('Failed to mark notification as read:', response.data?.message || 'Unknown error.');
                throw new Error(response.data?.message || 'Failed to mark notification as read.');
            }
        } catch (error) {
            console.error('Error marking notification as read:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'An error occurred while marking the notification as read.');
        } finally {
            setIsMarking(false); // ⬅️ Reset loading for this notification
        }
    };


    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear();

        let hours = date.getHours();
        const minutes = date.getMinutes() < 10 ? `0${date.getMinutes()}` : date.getMinutes();
        const period = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 === 0 ? 12 : hours % 12;

        return `${day}-${month}-${year} ${hours}:${minutes} ${period}`;
    };

    const renderNotificationContent = () => {
        const {type, data} = notification;

        const commonStyles = {
            name: {color: colors.primary},
            action: {color: '#3ec9a7'},
            modal: {color: colors.secondaryDark},
            house: {color: colors.primary},
        };

        const cleanHouseName = data?.house_name?.replace(/House\s*$/i, '').trim();

        const formatWithModal = (nameLabel, actionLabel, modalLabel) => (
            <Text style={styles.message}>
                <Text style={commonStyles.name}>{nameLabel}</Text>
                <Text> </Text>
                <Text style={commonStyles.modal}>{modalLabel}</Text>
                <Text> has been </Text>
                <Text style={commonStyles.action}>{actionLabel}</Text>
                <Text> against </Text>
                <Text style={commonStyles.house}>{cleanHouseName} House</Text>
            </Text>
        );

        const formatSimple = (nameLabel, actionLabel) => (
            <Text style={styles.message}>
                <Text style={commonStyles.name}>{nameLabel}</Text>
                <Text> has been </Text>
                <Text style={commonStyles.action}>{actionLabel}</Text>
                <Text> against </Text>
                <Text style={commonStyles.house}>{cleanHouseName} House</Text>
            </Text>
        );

        const formatVacation = (content) => (
            <Text style={styles.message}>
                <Text>{content} </Text>
                <Text style={commonStyles.name}>{data?.start_date}</Text>
                <Text> to </Text>
                <Text style={commonStyles.name}>{data?.end_date}</Text>
                <Text> against </Text>
                <Text style={commonStyles.house}>{cleanHouseName} House</Text>
            </Text>
        );

        switch (type) {
            case 'App\\Notifications\\ResetPasswordNotification':
                return <Text style={styles.message}>Password has been reset</Text>;

            case 'App\\Notifications\\CalendarEmailNotification':
            case 'App\\Notifications\\RequestToApproveVacationEmailNotification':
            case 'App\\Notifications\\RequestToUseVacationHomeNotification2':
                return formatVacation(data?.content);

            case 'App\\Notifications\\GuestBookNotification':
            case 'App\\Notifications\\FoodItemsNotification':
            case 'App\\Notifications\\ShoppingItemsNotification':
                return formatWithModal(data?.Name, data?.isAction, data?.isModal);

            case 'App\\Notifications\\PhotoAlbumNotification':
                return (
                    <Text style={styles.message}>
                        <Text>Photo has been </Text>
                        <Text style={{color: '#3ec9a7'}}>{data?.isAction}</Text>
                        <Text> against </Text>
                        <Text style={{color: colors.primary}}>{cleanHouseName} House</Text>
                    </Text>
                );

            case 'App\\Notifications\\BlogNotification':
            case 'App\\Notifications\\LocalGuideNotification':
                return formatSimple(data?.Name, data?.isAction);

            default:
                return (
                    <Text style={styles.message}>
                        {data?.Name
                            ? formatWithModal(data?.Name, data?.isAction, data?.isModal)
                            : 'You have a new notification.'}
                    </Text>
                );
        }
    };


    return (
        <View style={{gap: 15}}>
            {/*<Text style={[appStyles.fs12, appStyles.regularText, {color: colors.secondaryDark}]}>Today, December 25*/}
            {/*    2023</Text>*/}

            <View
                style={[styles.pointContainer, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>
                <Image source={require('../../assets/media/icons/calander-circle-primary-fill.png')}
                       style={{width: 37, height: 37}}
                       resizeMode={'contain'}/>
                <View style={[appStyles.flex1, {gap: 8}]}>
                    {renderNotificationContent()}
                    <View
                        style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {gap: 10}]}>
                        <Text
                            style={[appStyles.regularText, appStyles.fs12, {color: colors.greyLight}]}>
                            {formatDate(notification.created_at)}
                        </Text>

                        {/*<TouchableOpacity onPress={() => markAsRead(notification.id)}>*/}
                        {/*    <Text style={[appStyles.boldText, appStyles.fs12, appStyles.capitalize, {*/}
                        {/*        color: colors.primary,*/}
                        {/*        textDecorationLine: 'underline',*/}
                        {/*    }]}>Mark as read</Text>*/}
                        {/*</TouchableOpacity>*/}

                        <TouchableOpacity
                            onPress={() => markAsRead(notification.id)}
                            disabled={isMarking}
                        >
                            <Text style={[
                                appStyles.boldText,
                                appStyles.fs12,
                                appStyles.capitalize,
                                {
                                    color: isMarking ? colors.greyLight : colors.primary, // ⬅️ Grey color when disabled
                                    textDecorationLine: 'underline',
                                }
                            ]}>
                                {isMarking ? 'Marking...' : 'Mark as read'}
                            </Text>
                        </TouchableOpacity>


                    </View>
                </View>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    pointContainer: {
        ...appStyles.dFlexROW,
        ...appStyles.alignItemsCenter,
        gap: 15,
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 12,
        // backgroundColor: 'red',
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.15)',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.7,
        shadowRadius: 15,
        backgroundColor: '#ffffff',
    },
    shadowPropAndroid: {
        elevation: 10,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.2,
        borderRadius: 8,
        backgroundColor: '#ffffff',
    },
    title: {
        fontWeight: 'bold',
    },
    message: {
        color: colors.secondaryDark,
        ...appStyles.semiBoldText,
        ...appStyles.fs13,
        lineHeight: 18,
    },
});

export default Notification;
