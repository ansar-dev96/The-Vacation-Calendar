import React, {useContext, useEffect, useState} from 'react';
import {Image, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import DatePicker from 'react-native-date-picker';
import DropDownPicker from 'react-native-dropdown-picker';
import ToggleSwitch from 'toggle-switch-react-native';
import ButtonStyles from '../../../styles/ButtonStyles';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AuthContext} from '../../../context/AuthContext';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import NavigationService from '../../../navigation/NavigationService';
import DeleteModal from '../../../components/modal/DeleteModal';
import {useToast} from 'react-native-toast-notifications';

const backgroundColors = [
    {label: 'Default', value: '#E8604C'},
    {label: 'Red', value: '#ff0000'},
    {label: 'Orange', value: '#FFA500'},
    {label: 'Yellow', value: '#FFFF00'},
    {label: 'Green', value: '#22bb22'},
    {label: 'Light Blue', value: '#add8e6'},
    {label: 'Dark Blue', value: '#00008b'},
    {label: 'Purple', value: '#6a0dad'},
    {label: 'Pink', value: '#ffc0cb'},
    {label: 'White', value: '#FFFBF0'},
];

const fontColors = [
    {label: 'Default', value: '#FFFFFF'},
    {label: 'White', value: '#FEFCF6'},
    {label: 'Black', value: '#32302B'},
    {label: 'Gray', value: '#94918B'},
];

function ScheduleForm({schedule}) {
    const {userInfo, setErrorMessage, calendarSettings, userProfile} = useContext(AuthContext);
    const navigation = useNavigation();
    const toast = useToast();

    // console.log("calendarSettings");
    // console.log(calendarSettings);
    const defaultStartTime = {hours: 1, minutes: 0};
    const defaultEndTime = {hours: 23, minutes: 0};
    const defaultVacationLength = 7; // only used if calendarSettings is defined

    const route = useRoute();
    const {vacation, type, selectedCalendarDate = null} = route.params || {};

    const parseSelectedDate = (dateString) => {
        if (!dateString) {
            return new Date();
        }

        if (dateString instanceof Date) {
            return dateString;
        }

        try {
            const [year, month, day] = dateString.split('-').map(Number);
            return new Date(year, month - 1, day, 12, 0, 0);
        } catch (error) {
            console.error('Invalid date format received:', dateString);
            return new Date();
        }
    };

    let initialRepeatValue = [
        {label: 'Once', value: 'once'},
        {
            label: `${schedule === 'vacation' ? 'Monthly' : 'Weekly'}`,
            value: `${schedule === 'vacation' ? 'monthly' : 'weekly'}`,
        },
        {label: 'Yearly', value: 'yearly'},
    ];

    const [name, setName] = useState('');
    const [repeatInterval, setRepeatInterval] = useState('0');
    const [openStart, setOpenStart] = useState(false);
    const [openEnd, setOpenEnd] = useState(false);

    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [endDateManuallySet, setEndDateManuallySet] = useState(false);


    const [repeat, setRepeat] = useState(initialRepeatValue);
    const [repeatValue, setRepeatValue] = useState(initialRepeatValue[0].value);
    const [openRepeat, setOpenRepeat] = useState(false);

    const [backgroundColor, setBackgroundColor] = useState(backgroundColors);
    const [backgroundColorValue, setBackgroundColorValue] = useState('#E8604C');
    const [openBackgroundColor, setOpenBackgroundColor] = useState(false);

    const [fontColor, setFontColor] = useState(fontColors);
    const [fontColorValue, setFontColorValue] = useState('#FFFFFF');
    const [openFontColor, setOpenFontColor] = useState(false);

    const [isRoom, setIsRoom] = useState(false);
    const [errors, setErrors] = useState({});

    const [addLoading, setAddLoading] = useState(false);
    const [roomLoading, setRoomLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        if (schedule === 'vacation') {
            const parsedDate = selectedCalendarDate ? new Date(selectedCalendarDate) : new Date();

            if (calendarSettings) {
                const maxVacationLength = calendarSettings?.vacation_length || defaultVacationLength;
                // const minDate = new Date(calendarSettings.start_date);
                // const maxDate = new Date(calendarSettings.end_date);

                const minDate = calendarSettings?.start_date ? new Date(calendarSettings.start_date) : null;
                const maxDate = calendarSettings?.end_date ? new Date(calendarSettings.end_date) : null;


                const [startHour, startMin] = calendarSettings.start_time.split(':').map(Number);
                const [endHour, endMin] = calendarSettings.end_time.split(':').map(Number);

                if (minDate && parsedDate < minDate) {
                    parsedDate.setTime(minDate.getTime());
                }
                if (maxDate && parsedDate > maxDate) {
                    parsedDate.setTime(maxDate.getTime());
                }


                parsedDate.setHours(startHour, startMin, 0);

                const maxAllowedEndDate = new Date(parsedDate);
                maxAllowedEndDate.setDate(parsedDate.getDate() + maxVacationLength - 1);
                maxAllowedEndDate.setHours(endHour, endMin, 0);

                setStartDate(new Date(parsedDate));
                setEndDate(new Date(maxAllowedEndDate));
            } else {
                parsedDate.setHours(defaultStartTime.hours, defaultStartTime.minutes, 0);
                const defaultEnd = new Date(parsedDate);
                defaultEnd.setHours(defaultEndTime.hours, defaultEndTime.minutes, 0);

                setStartDate(parsedDate);
                setEndDate(defaultEnd);
            }
        } else {
            const now = new Date();
            const later = new Date(now);
            later.setHours(now.getHours() + 1);

            setStartDate(now);
            setEndDate(later);
        }
    }, [selectedCalendarDate, calendarSettings, schedule]);

    const handleStartDateChange = (date) => {
        const newStartDate = new Date(date);
        const [startHour, startMin] = calendarSettings?.start_time
            ? calendarSettings.start_time.split(':').map(Number)
            : [defaultStartTime.hours, defaultStartTime.minutes];

        newStartDate.setHours(startHour, startMin, 0);
        setStartDate(newStartDate);

        if (schedule === 'vacation' && calendarSettings && !endDateManuallySet) {
            const maxLength = calendarSettings.vacation_length || defaultVacationLength;
            const calculatedEnd = new Date(newStartDate);
            calculatedEnd.setDate(newStartDate.getDate() + (maxLength - 1));

            const [endHour, endMin] = calendarSettings?.end_time
                ? calendarSettings.end_time.split(':').map(Number)
                : [defaultEndTime.hours, defaultEndTime.minutes];

            calculatedEnd.setHours(endHour, endMin, 0);

            if (calendarSettings?.end_date) {
                const maxCalendarEnd = new Date(calendarSettings.end_date);
                if (calculatedEnd > maxCalendarEnd) {
                    calculatedEnd.setTime(maxCalendarEnd.getTime());
                }
            }

            setEndDate(calculatedEnd);
        }
    };


    const handleEndDateChange = (date) => {
        const newEndDate = new Date(date);
        const [endHour, endMin] = calendarSettings
            ? calendarSettings.end_time.split(':').map(Number)
            : [defaultEndTime.hours, defaultEndTime.minutes];

        newEndDate.setHours(endHour, endMin, 0);

        if (schedule === 'vacation' && calendarSettings?.vacation_length) {
            const maxEnd = new Date(startDate);
            maxEnd.setDate(startDate.getDate() + (calendarSettings.vacation_length - 1));
            if (newEndDate > maxEnd) {
                newEndDate.setTime(maxEnd.getTime());
            }
        }

        setEndDate(newEndDate);
        setEndDateManuallySet(true); // now we stop auto-updating from start date
    };


    const formatDateTime = (date) => {
        if (!date) {
            return 'Select Date & Time';
        }
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${month}/${day}/${year} ${hours}:00`;
    };

    const validateFormData = () => {
        const newErrors = {};

        if (schedule === 'vacation') {
            if (!name.trim()) {
                newErrors.name = 'Vacation name is required';
            }
        } else {
            if (!name.trim()) {
                newErrors.name = 'Task title is required';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAddAndEditSchedule = async (isRoomManagement = false) => {

        if (isRoomManagement) {
            setRoomLoading(true);
        } else {
            setAddLoading(true);
        }

        if (!validateFormData()) {
            setAddLoading(false);
            setRoomLoading(false);
            return;
        }

        const formData = new FormData();

        if (startDate && endDate) {
            if (schedule === 'vacation') {
                if (startDate >= endDate) {
                    setErrorMessage('End date or time must be later than the start date and time');
                    setAddLoading(false);
                    setRoomLoading(false);
                    return;
                }

                if (calendarSettings?.vacation_length) {
                    const dayDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
                    if (dayDiff > calendarSettings.vacation_length) {
                        setErrorMessage(`Vacation cannot exceed ${calendarSettings.vacation_length} days`);
                        setAddLoading(false);
                        setRoomLoading(false);
                        return;
                    }
                }
            }

            const formattedStartDate = formatDateTime(startDate);
            const formattedEndDate = formatDateTime(endDate);
            formData.append('start_datetime', formattedStartDate);
            formData.append('end_datetime', formattedEndDate);
        }


        if (schedule === 'vacation') {
            formData.append('vacation_name', name);
            formData.append('background_color', backgroundColorValue);
            formData.append('font_color', fontColorValue);
            formData.append('book_rooms', isRoom ? 1 : 0);
        } else {
            formData.append('task_title', name);
        }

        if (vacation) {
            formData.append('VacationId', vacation.id);
        }

        formData.append('recurrence', repeatValue);
        formData.append('repeat_interval', parseInt(repeatInterval));

        try {

            const url = schedule === 'vacation'
                ? 'dash/calendar/create-vacation'
                : 'dash/task/create-task';


            const response = await performAddOrUpdateRequest({
                url,
                formData,
                token: userInfo.token,
            });

            if (response?.success) {

                toast.show(response?.message, {
                    type: 'success',
                });

                const isVacation = schedule === 'vacation';
                setAddLoading(false);
                setRoomLoading(false);

                if ((isRoom && isRoomManagement) || (isRoom && isVacation && !vacation)) {
                    // Navigate to AddRoom in both valid room cases
                    setTimeout(() => {
                        NavigationService.navigate('AddRoom', {
                            vacationData: response.data.vacation,
                            roomData: null,
                        });
                    }, 1000);
                } else {
                    // Navigate to Calendar for all other cases
                    setTimeout(() => {
                        NavigationService.navigate('Calendar');
                    }, 1000);
                }

                console.log(isVacation ? 'Vacation added successfully.' : 'Task updated successfully.');

            } else {
                setAddLoading(false);
                setRoomLoading(false);
                // console.log('An error occurred while processing.');
                toast.show('An error occurred while processing.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            setAddLoading(false);
            setRoomLoading(false);

            if (error.response && error.response.data) {
                const errorMessage = error.response.data?.data?.start_datetime?.[0] || 'An unexpected error occurred.';
                setErrorMessage(errorMessage);
            } else {
                setErrorMessage('An unexpected error occurred. Please try again.');
            }

        }
    };

    useEffect(() => {
        if (selectedCalendarDate && !vacation) {
            const parsedDate = parseSelectedDate(selectedCalendarDate);
            const startHour = calendarSettings
                ? parseInt(calendarSettings.start_time.split(':')[0], 10)
                : defaultStartTime.hours;
            const startMin = calendarSettings
                ? parseInt(calendarSettings.start_time.split(':')[1], 10)
                : defaultStartTime.minutes;

            parsedDate.setHours(startHour, startMin, 0);

            const endDate = new Date(parsedDate);
            const endHour = calendarSettings
                ? parseInt(calendarSettings.end_time.split(':')[0], 10)
                : defaultEndTime.hours;
            const endMin = calendarSettings
                ? parseInt(calendarSettings.end_time.split(':')[1], 10)
                : defaultEndTime.minutes;

            endDate.setHours(endHour, endMin, 0);

            setStartDate(parsedDate);
            setEndDate(endDate);
        }
    }, [selectedCalendarDate, calendarSettings]);


    useEffect(() => {
        if (vacation) {
            const upDateStartDate = new Date(vacation.start);
            const upDateEndDate = new Date(vacation.end);
            setName(vacation.title);
            setStartDate(upDateStartDate);
            setEndDate(upDateEndDate);
            // setRepeatValue(vacation.recurrence);

            const recurrenceValue = vacation.recurrence ? vacation.recurrence : 'once';
            setRepeatValue(recurrenceValue);

            setRepeatInterval(String(vacation.repeat_interval));
            if (schedule === 'vacation') {
                setBackgroundColorValue(vacation.backgroundColor);
                setFontColorValue(vacation.textColor);
                setIsRoom(vacation.book_rooms);
            }
        }
    }, [vacation]);

    const handleDeleteAction = async () => {
        try {
            const response = await performDeleteRequest({
                url: schedule === 'vacation' ? 'dash/calendar/delete-event' : 'dash/task/delete-task',
                id: vacation.id,
                token: userInfo.token,
            });

            if (response?.success) {
                console.log('Vacation deleted successfully');
                setShowDeleteModal(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('Calendar');
                }, 1000);

            } else {
                console.log('Failed to delete vacation');
                toast.show('Failed to delete vacation', {
                    type: 'danger',
                });
            }
        } catch (error) {
            console.error('Error while deleting vacation:', error.message);
            toast.show(error?.message, {
                type: 'danger',
            });
        }
    };

    return (
        <View style={{gap: 30, marginTop: 25, paddingBottom: 30}}>
            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                        {schedule === 'vacation' ? 'Vacation Name' : 'Title'}
                    </Text>
                    <TextInput
                        placeholder={
                            schedule === 'vacation' ? 'Vacation Name' : 'Task Title'
                        }
                        placeholderTextColor={colors.greyLighter}
                        style={[
                            appStyles.inputField,
                            appStyles.regularText,
                            {color: colors.black},
                        ]}
                        value={name}
                        onChangeText={setName}
                    />

                </View>
                <View>
                    {errors.name && (
                        <Text style={appStyles.inputError}>{errors.name}</Text>
                    )}
                </View>
            </View>

            {/* Start Date & Time */}
            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                        Start Date & Time
                    </Text>
                    <TouchableOpacity
                        onPress={() => setOpenStart(true)}
                        style={[
                            appStyles.dFlexROW,
                            appStyles.JustifyContentBetween,
                            appStyles.alignItemsCenter,
                        ]}>
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.flex1,
                                {
                                    color: startDate ? colors.secondary : colors.greyLighter,
                                    paddingVertical: 10,
                                },
                            ]}>
                            {formatDateTime(startDate)}
                        </Text>
                        <Image
                            source={require('../../../assets/media/icons/date-picker-calendar.png')}
                            style={{width: 20, height: 20}}
                            resizeMode={'cover'}
                        />
                    </TouchableOpacity>

                    <DatePicker
                        modal
                        mode="datetime"
                        open={openStart}
                        locale="en"
                        date={startDate}

                        minimumDate={
                            schedule === 'vacation' &&
                            calendarSettings?.enable_schedule_window === 1 &&
                            calendarSettings?.start_date
                                ? new Date(calendarSettings.start_date)
                                : undefined
                        }
                        maximumDate={
                            schedule === 'vacation' &&
                            calendarSettings?.enable_schedule_window === 1 &&
                            calendarSettings?.end_date
                                ? new Date(calendarSettings.end_date)
                                : undefined
                        }


                        is24hour={true}
                        onConfirm={(date) => {
                            setOpenStart(false);
                            handleStartDateChange(date); // will auto-adjust endDate only if not manually set
                        }}
                        onCancel={() => setOpenStart(false)}
                    />


                </View>
                <View>
                    {errors?.startDate && (
                        <Text style={appStyles.inputError}>{errors.startDate}</Text>
                    )}
                </View>
            </View>

            {/* End Date & Time */}
            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                        End Date & Time
                    </Text>
                    <TouchableOpacity
                        onPress={() => setOpenEnd(true)}
                        style={[
                            appStyles.dFlexROW,
                            appStyles.JustifyContentBetween,
                            appStyles.alignItemsCenter,
                        ]}>
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.flex1,
                                {
                                    color: endDate ? colors.secondary : colors.greyLighter,
                                    paddingVertical: 10,
                                },
                            ]}>
                            {formatDateTime(endDate)}
                        </Text>
                        <Image
                            source={require('../../../assets/media/icons/date-picker-calendar.png')}
                            style={{width: 20, height: 20}}
                            resizeMode={'cover'}
                        />
                    </TouchableOpacity>

                    <DatePicker
                        modal
                        mode="datetime"
                        open={openEnd}
                        date={endDate}
                        minimumDate={startDate}
                        maximumDate={
                            schedule === 'vacation' && calendarSettings?.vacation_length
                                ? (() => {
                                    const maxByLength = new Date(startDate);
                                    maxByLength.setDate(maxByLength.getDate() + (calendarSettings.vacation_length - 1));
                                    const calendarEnd = calendarSettings?.end_date ? new Date(calendarSettings.end_date) : null;
                                    return calendarEnd && maxByLength > calendarEnd ? calendarEnd : maxByLength;
                                })()
                                : calendarSettings?.end_date
                                    ? new Date(calendarSettings.end_date)
                                    : undefined
                        }
                        is24hour={true}
                        onConfirm={(date) => {
                            setOpenEnd(false);
                            handleEndDateChange(date);
                        }}
                        onCancel={() => setOpenEnd(false)}
                    />

                </View>
                <View>
                    {errors?.endDate && (
                        <Text style={appStyles.inputError}>{errors.endDate}</Text>
                    )}
                </View>
            </View>

            <View style={[appStyles.relative]}>
                <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 60001}]}>Repeat</Text>
                <DropDownPicker
                    open={openRepeat}
                    value={repeatValue}
                    items={repeat}
                    setOpen={setOpenRepeat}
                    setValue={setRepeatValue}
                    searchable={false}
                    placeholder="Select Repeat"
                    searchPlaceholder="Search Repeat"
                    listMode="SCROLLVIEW"
                    multiple={false}
                    mode="BADGE"
                    listParentLabelStyle={{
                        ...appStyles.regularText,
                    }}
                    badgeColors={colors.white}
                    badgeStyle={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderWidth: 1,
                        borderColor: colors.primary,
                        borderRadius: 5,
                    }}
                    badgeTextStyle={{
                        ...appStyles.regularText,
                        ...appStyles.fs12,
                        color: colors.primary,
                    }}
                    placeholderStyle={{
                        color: colors.greyLighter,
                        ...appStyles.regularText,
                    }}
                    zIndex={6000}
                    style={{
                        borderWidth: 1,
                        borderColor: '#D9D9D9',
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        height: 60,
                        borderRadius: 12,
                    }}
                    textStyle={{
                        ...appStyles.regularText,
                        fontSize: 14,
                        color: colors.secondary,
                    }}
                    dropDownContainerStyle={{
                        borderColor: '#D9D9D9',
                    }}
                />
                <View>
                    {errors.repeat && (
                        <Text style={appStyles.inputError}>{errors.repeat}</Text>
                    )}
                </View>
            </View>

            {repeatValue !== 'once' && (
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text
                            style={[
                                appStyles.inputLabel,
                                appStyles.mediumText,
                                {zIndex: 4000},
                            ]}>
                            Repeat Interval
                        </Text>
                        <TextInput
                            placeholder={`${
                                schedule === 'vacation' ? 'Vacation' : 'Task'
                            } Repeat Interval`}


                            placeholderTextColor={colors.greyLighter}
                            style={[
                                appStyles.inputField,
                                appStyles.regularText,
                                {color: colors.black},
                            ]}
                            value={repeatInterval}
                            onChangeText={setRepeatInterval}

                            // keyboardType="numeric"
                        />
                    </View>
                    <View>
                        {errors.repeatInterval && (
                            <Text style={appStyles.inputError}>{errors.repeatInterval}</Text>
                        )}
                    </View>
                </View>
            )}

            {schedule === 'vacation' && (
                <View>
                    <View
                        style={[
                            appStyles.dFlexROW,
                            appStyles.JustifyContentBetween,
                            appStyles.alignItemsCenter,
                            {gap: 10},
                        ]}>
                        <View style={[appStyles.relative, {width: '80%'}]}>
                            <Text
                                style={[
                                    appStyles.inputLabel,
                                    appStyles.mediumText,
                                    {borderRadius: 10},
                                ]}>
                                Background Color
                            </Text>
                            <DropDownPicker
                                open={openBackgroundColor}
                                value={backgroundColorValue}
                                items={backgroundColor}
                                setOpen={setOpenBackgroundColor}
                                setValue={setBackgroundColorValue}
                                searchable={false}
                                placeholder="Select Background Color"
                                searchPlaceholder="Search Background Color"
                                onChangeValue={val =>
                                    console.log('Selected Background value:', val)
                                }
                                listMode="SCROLLVIEW"
                                multiple={false}
                                mode="BADGE"
                                listParentLabelStyle={{
                                    ...appStyles.regularText,
                                }}
                                zIndex={5000}
                                badgeColors={colors.white}
                                badgeStyle={{
                                    paddingHorizontal: 10,
                                    paddingVertical: 5,
                                    borderWidth: 1,
                                    borderColor: colors.primary,
                                    borderRadius: 5,
                                }}
                                badgeTextStyle={{
                                    ...appStyles.regularText,
                                    ...appStyles.fs12,
                                    color: colors.primary,
                                }}
                                placeholderStyle={{
                                    color: colors.greyLighter,
                                    ...appStyles.regularText,
                                }}
                                style={{
                                    borderWidth: 1,
                                    borderColor: '#D9D9D9',
                                    paddingHorizontal: 20,
                                    paddingVertical: 10,
                                    height: 60,
                                    borderRadius: 12,
                                    zIndex: 5000,
                                }}
                                textStyle={{
                                    ...appStyles.regularText,
                                    fontSize: 14,
                                    color: colors.secondary,
                                }}
                                dropDownContainerStyle={{
                                    borderColor: '#D9D9D9',
                                    zIndex: 5000,
                                }}
                            />
                        </View>

                        <TouchableOpacity onPress={() => setOpenBackgroundColor(toggle => !toggle)}
                                          style={[appStyles.flex1]}>
                            <View style={[appStyles.flex1, {
                                backgroundColor: `${backgroundColorValue}`, height: 58, borderRadius: 10,
                                borderWidth: 1,
                                borderColor: backgroundColorValue === '#FFFBF0' ? colors.darkWhite : `${backgroundColorValue}`,
                            }]}></View>
                        </TouchableOpacity>
                    </View>
                    <View>
                        {errors.backgorundColor && (
                            <Text style={appStyles.inputError}>{errors.backgorundColor}</Text>
                        )}
                    </View>
                </View>
            )}

            {schedule === 'vacation' && (
                <View>
                    <View
                        style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {gap: 10}]}>
                        <View style={[appStyles.relative, {zIndex: 4000, width: '80%'}]}>
                            <Text
                                style={[
                                    appStyles.inputLabel,
                                    appStyles.mediumText,
                                    {borderRadius: 10},
                                ]}>
                                Font Color
                            </Text>
                            <DropDownPicker
                                open={openFontColor}
                                value={fontColorValue}
                                items={fontColor}
                                setOpen={setOpenFontColor}
                                setValue={setFontColorValue}
                                searchable={false}
                                placeholder="Select Font Color"
                                searchPlaceholder="Search Font Color"
                                listMode="SCROLLVIEW"
                                multiple={false}
                                mode="BADGE"
                                zIndex={1000}
                                listParentLabelStyle={{
                                    ...appStyles.regularText,
                                }}
                                badgeColors={colors.white}
                                badgeStyle={{
                                    paddingHorizontal: 10,
                                    paddingVertical: 5,
                                    borderWidth: 1,
                                    borderColor: colors.primary,
                                    borderRadius: 5,
                                }}
                                badgeTextStyle={{
                                    ...appStyles.regularText,
                                    ...appStyles.fs12,
                                    color: colors.primary,
                                }}
                                placeholderStyle={{
                                    color: colors.greyLighter,
                                    ...appStyles.regularText,
                                }}
                                style={{
                                    borderWidth: 1,
                                    borderColor: '#D9D9D9',
                                    paddingHorizontal: 20,
                                    paddingVertical: 10,
                                    height: 60,
                                    borderRadius: 12,
                                }}
                                textStyle={{
                                    ...appStyles.regularText,
                                    fontSize: 14,
                                    color: colors.secondary,
                                }}
                                dropDownContainerStyle={{
                                    borderColor: '#D9D9D9',
                                }}
                                listItemLabelStyle={{
                                    color: colors.secondary,
                                }}
                            />
                        </View>

                        <TouchableOpacity onPress={() => setOpenFontColor(toggle => !toggle)}
                                          style={[appStyles.flex1]}>
                            <View style={[appStyles.flex1, {
                                backgroundColor: `${fontColorValue}`, height: 58, borderRadius: 10,
                                borderWidth: 1,
                                borderColor: colors.darkWhite,
                            }]}></View>
                        </TouchableOpacity>
                    </View>
                    <View>
                        {errors.fontColor && (
                            <Text style={appStyles.inputError}>{errors.fontColor}</Text>
                        )}
                    </View>
                </View>
            )}

            {schedule === 'vacation' &&
                (
                    userInfo.user.role === 'Administrator'
                        ? userProfile?.enable_rooms === 1
                        : userProfile?.primary_user?.enable_rooms === 1
                ) && (
                    <View
                        style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter, {gap: 10}]}>
                        <Text style={[appStyles.boldText, appStyles.flex1, appStyles.fs16, {color: colors.primary}]}>
                            Book Rooms
                        </Text>
                        <ToggleSwitch
                            isOn={isRoom}
                            size="small"
                            onToggle={isOn => setIsRoom(isOn)}
                            thumbOffStyle={{
                                backgroundColor: colors.lightGray2,
                            }}
                            trackOffStyle={{
                                backgroundColor: colors.lightGray,
                                padding: 10,
                            }}
                            trackOnStyle={{
                                backgroundColor: colors.primary,
                            }}
                        />
                    </View>
                )
            }


            {/*buttons*/}
            <View>
                <View style={[
                    appStyles.dFlexROW,
                    appStyles.alignItemsCenter,
                    appStyles.JustifyContentBetween,
                    {gap: 10, flex: 1},
                ]}>
                    <TouchableOpacity
                        onPress={() => handleAddAndEditSchedule(false)} // Fixed here
                        disabled={addLoading}
                        // style={[addLoading ? ButtonStyles.grayBtn : ButtonStyles.secondaryBtn,
                        //     {flex: isRoom && vacation ? 0.5 : 1}
                        // ]}

                        style={[
                            addLoading ? ButtonStyles.grayBtn : ButtonStyles.secondaryBtn,
                            {
                                flex:
                                    (
                                        userInfo.user.role === 'Administrator'
                                            ? userProfile?.enable_rooms === 1
                                            : userProfile?.primary_user?.enable_rooms === 1
                                    ) && isRoom && vacation
                                        ? 0.5
                                        : 1,
                            },
                        ]}


                    >
                        <Text
                            style={[
                                appStyles.semiBoldText,
                                appStyles.textCenter,
                                {color: colors.white, fontSize: isRoom && vacation ? 16 : 16},
                            ]}
                        >
                            {addLoading ? (
                                `${!vacation ? 'Adding' : 'Updating'} ${schedule === 'vacation' ? 'Vacation' : 'Task'}`
                            ) : (
                                `${!vacation ? 'Add' : 'Update'} ${schedule === 'vacation' ? 'Vacation' : 'Task'}`
                            )}
                        </Text>
                    </TouchableOpacity>

                    {
                        (
                            userInfo.user.role === 'Administrator'
                                ? userProfile?.enable_rooms === 1
                                : userProfile?.primary_user?.enable_rooms === 1
                        ) &&
                        isRoom && vacation && (
                            <TouchableOpacity
                                onPress={() => handleAddAndEditSchedule(true)}
                                disabled={roomLoading}
                                style={[roomLoading ? ButtonStyles.grayBtn : ButtonStyles.primaryBtn, {flex: 0.5}]}
                            >
                                <Text
                                    style={[
                                        appStyles.semiBoldText,
                                        appStyles.textCenter,
                                        appStyles.fs16,
                                        {color: colors.white},
                                    ]}
                                >
                                    {roomLoading ? 'Managing Room...' : 'Manage Room'}
                                </Text>
                            </TouchableOpacity>
                        )
                    }


                    {/*{isRoom && vacation && (*/}
                    {/*    <TouchableOpacity*/}
                    {/*        onPress={() => handleAddAndEditSchedule(true)} // Fixed here*/}
                    {/*        disabled={roomLoading}*/}
                    {/*        style={[roomLoading ? ButtonStyles.grayBtn : ButtonStyles.primaryBtn, {flex: 0.5}]}*/}
                    {/*    >*/}
                    {/*        <Text*/}
                    {/*            style={[*/}
                    {/*                appStyles.semiBoldText,*/}
                    {/*                appStyles.textCenter,*/}
                    {/*                appStyles.fs16,*/}
                    {/*                {color: colors.white},*/}
                    {/*            ]}*/}
                    {/*        >*/}
                    {/*            {roomLoading ? 'Managing Room...' : 'Manage Room'}*/}
                    {/*        </Text>*/}
                    {/*    </TouchableOpacity>*/}
                    {/*)}*/}
                </View>

                {vacation && (
                    <TouchableOpacity onPress={() => setShowDeleteModal(true)}
                                      style={[ButtonStyles.primaryOutlineBtn, {marginTop: 10}]}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                    </TouchableOpacity>
                )}

                {showDeleteModal && (
                    <DeleteModal
                        onPress={handleDeleteAction}
                        showDeleteModal={showDeleteModal}
                        setShowDeleteModal={setShowDeleteModal}
                    />
                )}
            </View>

        </View>
    );
}

export default ScheduleForm;
