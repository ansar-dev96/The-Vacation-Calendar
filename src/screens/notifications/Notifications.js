import React, {useContext, useEffect, useState} from 'react';
import {ActivityIndicator, ScrollView, Text, TouchableOpacity, View} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import Notification from './Notification';
import {AuthContext} from '../../context/AuthContext';
import {performGetRequest} from '../../api/services/AppService';
import {BASE_URL} from '../../Config';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

function Notifications({navigation}) {
    const {userInfo, fetchVacationApprovalCount} = useContext(AuthContext);

    const [notifications, setNotifications] = useState([]);
    const [isRead, setIsRead] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 50;

    const fetchData = async () => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'dash/notifications/notifications-list';
            const response = await performGetRequest(url, userInfo.token, limit, offset);

            if (response.success) {
                const newData = response.data.notifications;

                if (offset === 0) {
                    setNotifications(newData);
                } else {
                    setNotifications(prevData => [...prevData, ...newData]);
                }

                setHasMore(newData.length > 0);
            } else {
                console.error('Failed to fetch data:', response.message);
            }
        } catch (error) {
            console.error('Error fetching blogs:', error.message);
        } finally {
            if (offset === 0) {
                setLoading(false);
            } else {
                setLoadingLoadMore(false);
            }
        }
    };

    useEffect(() => {
        fetchData();
    }, [userInfo, offset, isRead]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    const markAllAsRead = async () => {
        try {
            const url = `${BASE_URL}/api/dash/notifications/read-all-notifications`;

            const response = await axios.get(url, {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            });

            if (response.status === 200) {
                console.log(`Marked as All read successfully.`);

                const result = response.data;

                setIsRead(true);

                await fetchVacationApprovalCount(userInfo.token);

                setTimeout(() => {
                    setIsRead(false);
                }, 1000);

                // console.log(result);
            } else {
                console.error('Failed to mark notification as read:', response.data?.message || 'Unknown error.');
                throw new Error(response.data?.message || 'Failed to mark notification as read.');
            }
        } catch (error) {
            console.error(
                'Error marking notification as read:',
                error.response?.data || error.message,
            );
            throw new Error(error.response?.data?.message || 'An error occurred while marking the notification as read.');
        }
    };

    return (
        <AppLayout title={'Notifications'}>
            {!loading && (
                <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Recent</Text>
                    <TouchableOpacity onPress={markAllAsRead}
                                      style={[ButtonStyles.secondaryBtn, {paddingHorizontal: 22, paddingVertical: 11}]}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, appStyles.capitalize, {color: colors.white}]}>Mark
                            as read all</Text>
                    </TouchableOpacity>
                </View>
            )}
            <View style={[appStyles.flex1, {marginTop: 15}]}>
                <ScrollView nestedScrollEnabled={true} showsVerticalScrollIndicator={false} style={{height: '0'}}>
                    <View style={[{gap: 30, marginBottom: 30}]}>

                        {loading ? (
                            <View style={[appStyles.loaderContainer, {paddingTop: '75%'}]}>
                                <ActivityIndicator size="large" color={colors.primary}/>
                            </View>
                        ) : notifications.length > 0 ? (
                            notifications.map((data, index) => (
                                <Notification
                                    key={index}
                                    notification={data}
                                    setIsRead={setIsRead}
                                />
                            ))
                        ) : (
                            <View
                                style={[appStyles.flex1, appStyles.JustifyContentEnd, appStyles.alignItemsCenter, {height: 300}]}>
                                <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                                    color: colors.lightGray2,
                                    textAlign: 'center',
                                }]}>
                                    No Notification available
                                </Text>
                            </View>
                        )}

                        {hasMore && !loading && !loadingLoadMore && (
                            <TouchableOpacity onPress={handleLoadMore}
                                              style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}>
                                <Text
                                    style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, {color: colors.white}]}>
                                    Load More
                                </Text>
                            </TouchableOpacity>
                        )}

                        {loadingLoadMore && hasMore && (
                            <ActivityIndicator size="large" color={colors.primary} style={{marginTop: 20}}/>
                        )}

                    </View>
                </ScrollView>
            </View>
        </AppLayout>
    );
}

export default Notifications;
