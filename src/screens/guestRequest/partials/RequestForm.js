import React, {useContext, useEffect, useState} from 'react';
import {Image, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';
import DatePicker from 'react-native-date-picker';
import {useRoute} from '@react-navigation/native';
import {AuthContext} from '../../../context/AuthContext';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';
import NavigationService from '../../../navigation/NavigationService';
import {useToast} from 'react-native-toast-notifications';

function RequestForm({requestHouse, requestVacation}) {
    const {userInfo, calendarSettings, setErrorMessage} = useContext(AuthContext);
    const route = useRoute();
    const toast = useToast();
    const {vacationData = null, selectedCalendarDate = null} = route.params || {};

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [vacationName, setVacationName] = useState('');

    const [openStart, setOpenStart] = useState(false);
    const [openEnd, setOpenEnd] = useState(false);

    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());

    const [minSelectableDate, setMinSelectableDate] = useState(new Date());
    const [maxSelectableDate, setMaxSelectableDate] = useState(new Date());
    const [loading, setLoading] = useState(false);

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!calendarSettings) {
            return;
        }

        const [startHour, startMin] = calendarSettings?.start_time
            ? calendarSettings.start_time.split(':').map(Number)
            : [9, 0]; // fallback to 9:00

        const [endHour, endMin] = calendarSettings?.end_time
            ? calendarSettings.end_time.split(':').map(Number)
            : [20, 0]; // fallback to 8:00 PM

        const hasStartDate = !!calendarSettings?.start_date;
        const hasEndDate = !!calendarSettings?.end_date;

        const minDate = hasStartDate ? new Date(calendarSettings.start_date) : null;
        const maxDate = hasEndDate ? new Date(calendarSettings.end_date) : null;

        if (requestVacation && vacationData) {
            const vacationStart = new Date(vacationData.start);
            const vacationEnd = new Date(vacationData.end);

            setMinSelectableDate(vacationStart);
            setMaxSelectableDate(vacationEnd);
            setStartDate(vacationStart);
            setEndDate(vacationEnd);
        } else if (requestHouse && selectedCalendarDate) {
            const selectedDate = new Date(selectedCalendarDate);

            const startDate = new Date(selectedDate);
            startDate.setHours(startHour, startMin, 0);

            const endDate = new Date(selectedDate);
            endDate.setHours(endHour, endMin, 0);

            setStartDate(startDate);
            setEndDate(endDate);

            const currentYear = new Date().getFullYear();
            const fallbackStart = new Date(`${currentYear}-01-01T00:00:00`);
            const fallbackEnd = new Date(`${currentYear}-12-31T23:59:59`);

            setMinSelectableDate(minDate || fallbackStart);
            setMaxSelectableDate(maxDate || fallbackEnd);


        }
    }, [selectedCalendarDate, vacationData, requestHouse, requestVacation, calendarSettings]);


    const handleStartDateChange = (date) => {
        const [startHour, startMin] = calendarSettings?.start_time
            ? calendarSettings.start_time.split(':').map(Number)
            : [9, 0]; // default if not available

        const newStartDate = new Date(date);
        newStartDate.setHours(startHour, startMin, 0);
        setStartDate(newStartDate);

        const maxVacationLength = calendarSettings?.vacation_length || 7;
        const calculatedEnd = new Date(newStartDate);
        calculatedEnd.setDate(newStartDate.getDate() + (maxVacationLength - 1));

        const [endHour, endMin] = calendarSettings?.end_time
            ? calendarSettings.end_time.split(':').map(Number)
            : [20, 0]; // default end time

        calculatedEnd.setHours(endHour, endMin, 0);

        const maxDate = calendarSettings?.end_date ? new Date(calendarSettings.end_date) : null;

        setEndDate(maxDate && calculatedEnd > maxDate ? maxDate : calculatedEnd);
    };

    const handleEndDateChange = (date) => {
        const [endHour, endMin] = calendarSettings?.end_time
            ? calendarSettings.end_time.split(':').map(Number)
            : [20, 0];

        const newEndDate = new Date(date);
        newEndDate.setHours(endHour, endMin, 0);

        const maxVacationLength = calendarSettings?.vacation_length || 7;
        const maxAllowedEnd = new Date(startDate);
        maxAllowedEnd.setDate(startDate.getDate() + (maxVacationLength - 1));
        maxAllowedEnd.setHours(endHour, endMin, 0);

        const calendarMax = calendarSettings?.end_date ? new Date(calendarSettings.end_date) : null;
        const finalEnd = calendarMax && maxAllowedEnd > calendarMax ? calendarMax : maxAllowedEnd;

        setEndDate(newEndDate > finalEnd ? finalEnd : newEndDate);
    };


    const formatDateTime = (date) => {
        if (!date) {
            return 'Select Date & Time';
        }
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0'); // Ensure 2-digit minutes
        return `${month}/${day}/${year} ${hours}:00`;  // ⏰ 24-hour format
    };

    const formatForSubmission = (date) => {
        if (!date) {
            return null;
        }
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${month}/${day}/${year} ${hours}:00`;  // ⏰ 24-hour format
    };

    const resetForm = () => {
        setName('');
        setEmail('');
        setVacationName('');

        if (requestVacation && vacationData) {
            // Reset dates to vacation start & end
            setStartDate(new Date(vacationData.start));
            setEndDate(new Date(vacationData.end));
        } else if (requestHouse && selectedCalendarDate) {
            // Reset dates to selected date with default start & end times
            let parsedDate = new Date(selectedCalendarDate);
            const [startHour, startMin] = calendarSettings.start_time.split(':').map(Number);
            const [endHour, endMin] = calendarSettings.end_time.split(':').map(Number);

            parsedDate.setHours(startHour, startMin, 0);
            let maxDate = new Date(parsedDate);
            maxDate.setHours(endHour, endMin, 0);

            setStartDate(parsedDate);
            setEndDate(maxDate);
        }
    };


    const validateFormData = () => {
        const newErrors = {};
        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!email) {
            newErrors.email = 'Email is required.';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Enter a valid email address.';
        }

        // if (!vacationName.trim() && requestHouse) {
        //     newErrors.vacationName = 'Vacation name is required';
        // }

        if (
            requestHouse &&
            calendarSettings &&
            Object.keys(calendarSettings).length > 0 &&
            calendarSettings.allow_guest_vacations === 1 &&
            !vacationName.trim()
        ) {
            newErrors.vacationName = 'Vacation name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRequest = async () => {
        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();


        if (startDate && endDate) {
            if (startDate >= endDate) {
                setErrorMessage('End date or time must be later than the start date and time');
                return;
            } else {

                const formattedStartDate = formatForSubmission(startDate);
                const formattedEndDate = formatForSubmission(endDate);

                formData.append('start_datetime', formattedStartDate);
                formData.append('end_datetime', formattedEndDate);
            }
        }

        if (requestVacation) {
            formData.append('VacationId', vacationData.id);
        }
        if (requestHouse) {
            formData.append('vacation_name', vacationName);
        }

        formData.append('name', name);
        formData.append('email', email);


        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: requestHouse ? 'dash/vacation/request-to-use-house' : 'dash/vacation/request-to-join',
                formData,
                token: userInfo.token,
            });

            if (response?.success) {
                resetForm();

                toast.show(response?.message, {
                    type: 'success',
                });

                setLoading(false);

                setTimeout(() => {
                    NavigationService.navigate('Calendar');
                }, 1000);
                console.log('Request sent successfully.');
            } else {
                setLoading(false);

                console.log('An error occurred while processing.');
            }
        } catch (error) {
            setLoading(false);
            if (error.response && error.response.data) {
                const errorMessage = error.response.data?.data?.start_datetime?.[0] || 'An unexpected error occurred.';
                setErrorMessage(errorMessage);
                // console.error('Validation error:', errorMessage);
            } else {
                setErrorMessage('An unexpected error occurred. Please try again.');
                // console.error('An unexpected error occurred:', error);
            }
        }

    };

    return (
        <View style={[appStyles.flex1, {marginTop: 30}]}>
            <View style={[{gap: 30}]}>
                {/* Name Input */}
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Name</Text>
                        <TextInput
                            placeholder="Enter Name"
                            placeholderTextColor={colors.greyLighter}
                            value={name}
                            onChangeText={setName}
                            style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}
                        />
                    </View>
                    {errors.name && <Text style={appStyles.inputError}>{errors.name}</Text>}
                </View>

                {/* Email Input */}
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Email</Text>
                        <TextInput
                            placeholder="Enter Email"
                            placeholderTextColor={colors.greyLighter}
                            value={email}
                            onChangeText={setEmail}
                            style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}
                        />
                    </View>
                    {errors.email && <Text style={appStyles.inputError}>{errors.email}</Text>}
                </View>


                {/* Vacation Name Input (Only for Request House) */}
                {/*{requestHouse && calendarSettings?.allow_guest_vacations === 1 && (*/}
                {/*    <View>*/}
                {/*        <View style={[appStyles.inputFieldContainer]}>*/}
                {/*            <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Vacation Name</Text>*/}
                {/*            <TextInput*/}
                {/*                placeholder="Enter Vacation Name"*/}
                {/*                placeholderTextColor={colors.greyLighter}*/}
                {/*                value={vacationName}*/}
                {/*                onChangeText={setVacationName}*/}
                {/*                style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}*/}
                {/*            />*/}
                {/*        </View>*/}
                {/*        {errors.vacationName && <Text style={appStyles.inputError}>{errors.vacationName}</Text>}*/}
                {/*    </View>*/}
                {/*)}*/}

                {requestHouse &&
                    calendarSettings &&
                    Object.keys(calendarSettings).length > 0 &&
                    calendarSettings.allow_guest_vacations === 1 && (
                        <View>
                            <View style={[appStyles.inputFieldContainer]}>
                                <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                                    Vacation Name
                                </Text>
                                <TextInput
                                    placeholder="Enter Vacation Name"
                                    placeholderTextColor={colors.greyLighter}
                                    value={vacationName}
                                    onChangeText={setVacationName}
                                    style={[
                                        appStyles.inputField,
                                        appStyles.regularText,
                                        {color: colors.black},
                                    ]}
                                />
                            </View>
                            {errors.vacationName && (
                                <Text style={appStyles.inputError}>{errors.vacationName}</Text>
                            )}
                        </View>
                    )}


                {/* Start Date & Time */}
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Start Date & Time</Text>
                        <TouchableOpacity onPress={() => setOpenStart(true)}
                                          style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.flex1, {paddingVertical: 10}]}>
                            <Text
                                style={[appStyles.regularText, {color: startDate ? colors.secondary : colors.greyLighter}]}>
                                {formatDateTime(startDate)}
                            </Text>
                            <Image source={require('../../../assets/media/icons/date-picker-calendar.png')}
                                   style={{width: 20, height: 20}}/>
                        </TouchableOpacity>
                        {/*<DatePicker*/}
                        {/*    modal*/}
                        {/*    mode="datetime"*/}
                        {/*    open={openStart}*/}
                        {/*    date={startDate}*/}
                        {/*    minimumDate={minSelectableDate}*/}
                        {/*    maximumDate={maxSelectableDate}*/}
                        {/*    is24hour={true}  // ✅ Ensures 24-hour format*/}
                        {/*    onConfirm={(date) => {*/}
                        {/*        setOpenStart(false);*/}
                        {/*        setStartDate(date);*/}
                        {/*    }}*/}
                        {/*    onCancel={() => setOpenStart(false)}*/}
                        {/*/>*/}

                        <DatePicker modal mode="datetime" open={openStart} date={startDate}
                                    minimumDate={minSelectableDate} maximumDate={maxSelectableDate}
                                    onConfirm={(date) => {
                                        setOpenStart(false);
                                        handleStartDateChange(date);
                                    }} onCancel={() => setOpenStart(false)}/>

                    </View>
                </View>

                {/* End Date & Time */}
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>End Date & Time</Text>
                        <TouchableOpacity onPress={() => setOpenEnd(true)}
                                          style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.flex1, {paddingVertical: 10}]}>
                            <Text
                                style={[appStyles.regularText, {color: endDate ? colors.secondary : colors.greyLighter}]}>
                                {formatDateTime(endDate)}
                            </Text>
                            <Image source={require('../../../assets/media/icons/date-picker-calendar.png')}
                                   style={{width: 20, height: 20}}/>
                        </TouchableOpacity>
                        {/*<DatePicker*/}
                        {/*    modal*/}
                        {/*    mode="datetime"*/}
                        {/*    open={openEnd}*/}
                        {/*    date={endDate}*/}
                        {/*    minimumDate={startDate}*/}
                        {/*    maximumDate={maxSelectableDate}*/}
                        {/*    is24hour={true}  // ✅ Ensures 24-hour format*/}
                        {/*    onConfirm={(date) => {*/}
                        {/*        setOpenEnd(false);*/}
                        {/*        setEndDate(date);*/}
                        {/*    }}*/}
                        {/*    onCancel={() => setOpenEnd(false)}*/}
                        {/*/>*/}


                        <DatePicker modal mode="datetime" open={openEnd} date={endDate} minimumDate={startDate}
                                    maximumDate={maxSelectableDate} onConfirm={(date) => {
                            setOpenEnd(false);
                            handleEndDateChange(date);
                        }} onCancel={() => setOpenEnd(false)}/>

                    </View>
                </View>
            </View>

            {/* Submit Button */}
            <View style={{marginTop: 30}}>
                <TouchableOpacity style={[loading ? ButtonStyles.grayBtn : ButtonStyles.secondaryBtn]}

                                  disabled={loading}
                                  onPress={handleRequest}>
                    <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                        {requestHouse ? 'Request to use the House' : 'Request to Join'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

export default RequestForm;
