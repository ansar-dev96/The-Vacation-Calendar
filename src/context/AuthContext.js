import React, {createContext, useEffect, useState} from 'react';
import {BASE_URL} from '../Config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export const AuthContext = createContext();
export const AuthProvider = ({children}) => {
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [lastLoginHouse, setLastLoginHouse] = useState(null);
    const [userInfo, setUserInfo] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [activeAccount, setActiveAccount] = useState(null);
    const [activeUserData, setActiveUserData] = useState(null);
    const [calendarSettings, setCalendarSettings] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState(null);
    const [refreshSetting, setRefreshSetting] = useState(false);
    const [vacationApprovalCount, setVacationApprovalCount] = useState(0);
    const [notificationsCount, setNotificationsCount] = useState(0);

    useEffect(() => {
        const loadActiveAccountData = async () => {
            try {
                const storedAccountData = await AsyncStorage.getItem('activeAccountData');
                if (storedAccountData) {
                    setActiveUserData(JSON.parse(storedAccountData));
                }
            } catch (error) {
                console.error(' Error loading:', error);
            } finally {
            }
        };

        loadActiveAccountData();
    }, []);

    useEffect(() => {
        const loadUserData = async () => {
            try {
                const storedUser = await AsyncStorage.getItem('userInfo');
                const storedProfile = await AsyncStorage.getItem('userProfile');
                const storedAccountData = await AsyncStorage.getItem('activeAccountData');
                const storedCalendarSettings = await AsyncStorage.getItem('calendarSettings');
                const lastLoggedInHouse = await AsyncStorage.getItem('lastLoggedInHouse');
                const storedVacationCount = await AsyncStorage.getItem('vacationApprovalCount');
                const storedNotificationsCount = await AsyncStorage.getItem('notificationsCount');

                let parsedUser = null;

                if (storedUser && storedProfile) {
                    parsedUser = JSON.parse(storedUser);
                    const parsedProfile = JSON.parse(storedProfile);

                    setUserInfo(parsedUser);
                    setUserProfile(parsedProfile);
                    setCalendarSettings(storedCalendarSettings ? JSON.parse(storedCalendarSettings) : null);

                    if (parsedUser?.token) {

                        if (parsedUser?.user?.role === 'Administrator') {
                            await fetchVacationApprovalCount(parsedUser.token);
                        }

                        await fetchCalendarAndUserSettings(parsedUser.token);
                    }
                }

                if (lastLoggedInHouse) {
                    setLastLoginHouse(JSON.parse(lastLoggedInHouse));
                }

                if (storedAccountData) {
                    setActiveAccount(JSON.parse(storedAccountData));
                }

                if (storedVacationCount) {
                    setVacationApprovalCount(JSON.parse(storedVacationCount));
                }
                if (storedNotificationsCount) {
                    setNotificationsCount(JSON.parse(storedNotificationsCount));
                }

                if (parsedUser?.user?.role === 'Administrator') {
                    await updateAccount();
                }


            } catch (error) {
                console.error('❌ Error loading user data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadUserData();
    }, [refreshSetting]);


    useEffect(() => {
        if (userInfo?.token && userInfo?.user?.role !== 'Administrator') {
            updateAccount();
        }
    }, [userInfo]);


    const updateUserProfile = async (updatedProfile) => {
        await AsyncStorage.removeItem('userProfile');
        setUserProfile(updatedProfile);
        await AsyncStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    };


    const fetchVacationApprovalCount = async (token) => {
        try {
            const response = await fetch(`${BASE_URL}/api/dash/vacation-approval/get-approval-vacations-count`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            if (data?.data?.count !== undefined) {
                const count = data.data.count;
                const notificationsCount = data.data.notificationsCount;

                setNotificationsCount(notificationsCount);
                setVacationApprovalCount(count);
                await AsyncStorage.setItem('vacationApprovalCount', JSON.stringify(count));
                await AsyncStorage.setItem('notificationsCount', JSON.stringify(notificationsCount));
            }

        } catch (error) {
            console.error('Failed to fetch vacation approval count:', error);
            setVacationApprovalCount(0);
            await AsyncStorage.removeItem('vacationApprovalCount');
        }
    };


    const fetchCalendarAndUserSettings = async (token) => {
        try {
            const response = await fetch(`${BASE_URL}/api/guest/calendar-settings/get-calendar-and-user-settings`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });

            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = JSON.parse(responseText);

            if (data.success) {
                const settings = data.data.CalendarSetting;
                const authUser = data.data.authUser.user;
                setCalendarSettings(settings);
                updateUserProfile(authUser);

                await AsyncStorage.setItem('calendarSettings', JSON.stringify(settings));
                await AsyncStorage.setItem('userProfile', JSON.stringify(authUser));
                setUserProfile(authUser);
            }
        } catch (error) {
            console.error('Error fetching calendar settings:', error.message);
        }
    };

    const updateAccount = async () => {
        try {
            if (!userInfo?.token) {
                console.warn('⚠ No user token found. Skipping Account update.');
                return;
            }

            const response = await fetch(`${BASE_URL}/api/dash/paypal/plans-and-pricing`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    Accept: 'application/json',
                },
            });

            const data = await response.json();
            if (data.success && data.data?.subscription) {
                const newAccountData = data.data.subscription;

                if (!activeAccount || JSON.stringify(activeAccount) !== JSON.stringify(newAccountData)) {
                    setActiveAccount(newAccountData);
                    await AsyncStorage.setItem('activeAccountData', JSON.stringify(newAccountData));
                } else {
                    console.log('ℹ️ Account unchanged.');
                }

                if (
                    (newAccountData.status !== 'ACTIVE' || newAccountData.status === 'IN_PROCESS') &&
                    userInfo?.user?.role === 'Administrator'
                ) {
                    // NavigationService.navigate('PlanAndPrice');
                }
            } else {
                console.log('⚠ No active Account found. Clearing state and storage.');

                if (userInfo?.user?.role === 'Administrator') {
                    setActiveAccount(null);
                    await AsyncStorage.removeItem('activeAccountData');
                    // NavigationService.navigate('PlanAndPrice');
                }
            }

        } catch (error) {
            console.error('Error fetching account data:', error);
        }
    };

    const login = async (email, password, type, setInValidCredentials) => {
        if (!selectedHouse) {
            setErrorMessage('Please select a house.');
            return false;
        }

        try {
            const URL = type === 'guest' ? 'guest-login' : 'login';
            const requestBody = {
                password,
                houseId: selectedHouse,
            };

            if (type !== 'guest') {
                requestBody.email = email;
            }

            const response = await fetch(`${BASE_URL}/api/${URL}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const responseText = await response.text();
            const data = JSON.parse(responseText);
            if (!response.ok || !data.success) {
                setErrorMessage('Invalid Credentials.');
                return false;
            }

            if (data.data && data.data.user) {
                const userData = data.data;
                const userProfile = userData.user;


                await AsyncStorage.setItem('userInfo', JSON.stringify(userData));
                await AsyncStorage.setItem('userProfile', JSON.stringify(userProfile));
                await AsyncStorage.setItem('lastLoggedInHouse', JSON.stringify(userProfile));
                setUserInfo(userData);
                setUserProfile(userProfile);
                setLastLoginHouse(userProfile);

                await updateAccount();
                await fetchCalendarAndUserSettings(userData.token);
                return true;
            }

            setErrorMessage('Unexpected response from server. Please try again.');
            return false;
        } catch (error) {
            console.error('Login Error:', error);
            setErrorMessage('Something went wrong. Please try again.');
            return false;
        }
    };

    const resetPassword = async (email) => {
        if (!selectedHouse) {
            return {success: false, message: 'Please select a house.'};
        }

        try {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('HouseId', selectedHouse);

            const response = await fetch(`${BASE_URL}/api/forgot-password`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                body: formData,
            });

            const contentType = response.headers.get('content-type');
            const responseText = await response.text();

            if (contentType && contentType.includes('application/json')) {
                const data = JSON.parse(responseText);

                if (response.ok) {
                    return {success: true, message: data?.message};
                } else {
                    return {success: false, message: data?.message || 'Reset failed.'};
                }
            } else {
                return {success: false, message: 'Unexpected response from server.'};
            }
        } catch (error) {
            console.error('Reset Password Error:', error);
            return {success: false, message: 'Something went wrong. Please try again.'};
        }
    };


    const register = async (formData) => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${BASE_URL}/api/register`, formData);

            if (response.data.success) {
                let userResult = response.data.data;
                const userProfile = response.data.data.user;
                await AsyncStorage.setItem('userInfo', JSON.stringify(userResult));
                await AsyncStorage.setItem('userProfile', JSON.stringify(userResult.user));
                await AsyncStorage.setItem('lastLoggedInHouse', JSON.stringify(userResult.user));

                setUserInfo(userResult);
                setUserProfile(userProfile);
                setLastLoginHouse(userProfile);

                await updateAccount();
                await fetchCalendarAndUserSettings(userResult.token);
            } else {
                const errorMessages = handleValidationErrors(response.data);
                setErrorMessage(errorMessages.join('\n'));
                setIsLoading(false);
            }
        } catch (error) {
            if (error.response) {
                setErrorMessage(error.response.data.message || 'Something went wrong. Please try again.');
            } else {
                setErrorMessage('Something went wrong. Please try again.');
            }
            setIsLoading(false);
        }
    };

    const handleValidationErrors = (errorData) => {
        const errors = [];

        if (errorData.data) {
            Object.keys(errorData.data).forEach(field => {
                errors.push(`${field}: ${errorData.data[field].join(', ')}`);
            });
        }

        return errors;
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('userInfo');
            await AsyncStorage.removeItem('userProfile');
            await AsyncStorage.removeItem('calendarSettings');
            await AsyncStorage.removeItem('activeAccountData');
            await AsyncStorage.removeItem('vacationApprovalCount');
            await AsyncStorage.removeItem('notificationsCount');

            setUserInfo(null);
            setUserProfile(null);
            setActiveAccount(null);

        } catch (error) {
            console.error('Failed to logout:', error);
        }
    };


    const contextValues = {
        selectedHouse,
        setSelectedHouse,
        userInfo,
        userProfile,
        isLoading,
        lastLoginHouse,
        setLastLoginHouse,
        calendarSettings,
        setCalendarSettings,
        fetchCalendarAndUserSettings,
        updateUserProfile,
        login,
        resetPassword,
        logout,
        register,
        activeAccount,
        setActiveAccount,
        activeUserData,
        refreshSetting,
        setRefreshSetting,
        errorMessage,
        setErrorMessage,
        updateAccount,
        vacationApprovalCount,
        setVacationApprovalCount,
        fetchVacationApprovalCount,
        notificationsCount,
        setNotificationsCount,

    };

    return (
        <AuthContext.Provider value={contextValues}>
            {children}
        </AuthContext.Provider>
    );
};
