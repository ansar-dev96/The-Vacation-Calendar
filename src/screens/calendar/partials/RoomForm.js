import React, {useContext, useEffect, useState} from 'react';
import {
    ActivityIndicator, Image,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import DropDownPicker from 'react-native-dropdown-picker';
import CalendarPicker from 'react-native-calendar-picker';
import moment from 'moment';
import ButtonStyles from '../../../styles/ButtonStyles';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import NavigationService from '../../../navigation/NavigationService';
import {formatDateWithSlashYear} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';
import {AuthContext} from '../../../context/AuthContext';
import DeleteModal from '../../../components/modal/DeleteModal';
import RadioGroup from 'react-native-radio-buttons-group';
import {useToast} from 'react-native-toast-notifications';

function RoomForm({addRoom, vacationData, roomData}) {
    const {userInfo, setErrorMessage} = useContext(AuthContext);
    const toast = useToast();

    const [roomDateRange, setRoomDateRange] = useState('');
    const [occupantName, setOccupantName] = useState('');

    const [vacations, setVacations] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(false);


    const [vacationStart, setVacationStart] = useState(null);
    const [vacationEnd, setVacationEnd] = useState(null);
    const [vacationStartText, setVacationStartText] = useState('');
    const [vacationEndText, setVacationEndText] = useState('');


    const [vacation, setVacation] = useState([]);
    const [vacationValue, setVacationValue] = useState(null);
    const [openVacation, setOpenVacation] = useState(false);

    const [roomOptions, setRoomOptions] = useState([]);
    const [roomValue, setRoomValue] = useState(null);
    const [openRoom, setOpenRoom] = useState(false);

    const [selectedStartDate, setSelectedStartDate] = useState(null);
    const [selectedEndDate, setSelectedEndDate] = useState(null);

    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [errors, setErrors] = useState({});

    // const startDate = vacationData ? moment(vacationData.start, 'YYYY-MM-DDTHH:mm:ss').startOf('day') : null;
    // const endDate = vacationData ? moment(vacationData.end, 'YYYY-MM-DDTHH:mm:ss').endOf('day') : null;
    // const showStartDate = vacationData ? moment(vacationData.start, 'YYYY-MM-DDTHH:mm:ss').format('MM/DD/YYYY') : null;
    // const showEndDate = vacationData ? moment(vacationData.end, 'YYYY-MM-DDTHH:mm:ss').format('MM/DD/YYYY') : null;

    const roomStartDate = roomData ? moment(roomData.start, 'YYYY-MM-DDTHH:mm:ss').startOf('day') : null;
    const roomEndDate = roomData ? moment(roomData.end, 'YYYY-MM-DDTHH:mm:ss').endOf('day') : null;

    const defaultStartDate = roomStartDate || moment().startOf('day');
    const defaultEndDate = roomEndDate || moment().endOf('day');

    const [selectionMode, setSelectionMode] = useState('single');
    const [allowRangeSelection, setAllowRangeSelection] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const radioButtons = [
        {
            id: 'single',
            label: 'Single Day Room',
            value: 'single',
            color: '#E85F4C',
            labelStyle: {color: '#696565', fontSize: 12, fontWeight: '400'},
            size: 20,
            selected: selectionMode === 'single',
        },
        {
            id: 'multiple',
            label: 'Multiple Days Room',
            value: 'multiple',
            color: '#E85F4C',
            labelStyle: {color: '#696565', fontSize: 12, fontWeight: '400'},
            size: 20,
            selected: selectionMode === 'multiple',
        },
    ];

    const roomRangeDates = Array.from(
        {length: defaultEndDate.diff(defaultStartDate, 'days') + 1},
        (_, i) => moment(defaultStartDate).add(i, 'days').toDate(),
    );

    useEffect(() => {
        if (vacationData) {
            const start = moment(vacationData.start).startOf('day');
            const end = moment(vacationData.end).endOf('day');
            setVacationStart(start);
            setVacationEnd(end);
            setVacationStartText(start.format('MM/DD/YYYY'));
            setVacationEndText(end.format('MM/DD/YYYY'));
        }
    }, [vacationData]);


    useEffect(() => {
        const fetchVacationsAndRooms = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${BASE_URL}/api/dash/vacation-room/vacations-and-rooms-list`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'application/json',
                        },
                    },
                );

                if (!response.ok) {
                    throw new Error(`Failed to fetch data: ${await response.text()}`);
                }

                const result = await response.json();
                console.log('Fetched Data:', result.data.vacations);

                if (result.success) {
                    const vacationList = result.data.vacations;
                    const roomList = result.data.rooms;

                    setVacations(vacationList);
                    setRooms(roomList);

                    // Set Vacation Options
                    // const vacationOptions = vacationList.map((v) => {
                    //     if (!v.VacationID) {
                    //         console.warn('VacationID is missing for vacation:', v);
                    //         return null;
                    //     }
                    //     return {
                    //         value: v.VacationID,
                    //         label: v.VacationName,
                    //         key: v.VacationID.toString(),
                    //     };
                    // }).filter(item => item !== null);

                    const vacationOptions = vacationList
                        .filter(v => v.VacationID && !v.is_room) // Exclude room-based entries
                        .map((v) => ({
                            value: v.VacationID,
                            label: v.VacationName,
                            key: v.VacationID.toString(),
                        }));


                    setVacation(vacationOptions);

                    if (vacationData?.id) {
                        const defaultVacation = vacationOptions.find((v) => v.value === vacationData.id);
                        if (defaultVacation) {
                            setVacationValue(defaultVacation.value);
                        }
                    }

                    // Set Room Options

                    const roomOptions = roomList.map((r) => {
                        if (!r.RoomID) {
                            console.warn('RoomID is missing for room:', r);
                            return null;
                        }
                        return {
                            value: r.RoomID,
                            label: r.RoomName,
                            key: r.RoomID.toString(),
                        };
                    }).filter(item => item !== null);

                    setRoomOptions(roomOptions);

                    if (roomData) {
                        // Set default Room selection
                        if (roomData?.room_id) {
                            const defaultRoom = roomOptions.find((r) => r.value === roomData.room_id);
                            if (defaultRoom) {
                                setRoomValue(defaultRoom.value);
                            }
                        }
                    }

                }
            } catch (error) {
                console.error('Error fetching vacations and rooms:', error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchVacationsAndRooms();
    }, [vacationData, roomData]);

    // const isDateEnabled = (date) => moment(date).isBetween(startDate, endDate, 'day', '[]'); // Inclusive
    const isDateEnabled = (date) => moment(date).isBetween(vacationStart, vacationEnd, 'day', '[]');


    const handleSelectionModeChange = (value) => {
        setSelectionMode(value);
        setAllowRangeSelection(value === 'multiple');

        setSelectedStartDate(null);
        setSelectedEndDate(null);
        setRoomDateRange('');
    };

    const onDateChange = (date, type) => {
        console.log('Type:', type, 'Date:', date);

        if (selectionMode === 'single') {
            // Single-day booking: Set both start and end date to the same day
            setSelectedStartDate(date);
            setSelectedEndDate(date);
            setRoomDateRange(`${formatDateWithSlashYear(date)} - ${formatDateWithSlashYear(date)}`);
            setIsCalendarVisible(false); // Close calendar after selection
        } else {
            // Multi-day booking
            if (type === 'END_DATE') {
                setSelectedEndDate(date);
                setRoomDateRange(`${formatDateWithSlashYear(selectedStartDate)} - ${formatDateWithSlashYear(date)}`);
                setIsCalendarVisible(false);
            } else {
                setSelectedStartDate(date);
                setSelectedEndDate(null);
                setRoomDateRange(`${formatDateWithSlashYear(date)}`);
            }
        }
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

    useEffect(() => {
        console.log('roomData:', roomData); // Debugging step

        if (roomData) {
            setOccupantName(roomData.occupant_name);
            if (roomData.start && roomData.end) {
                setRoomDateRange(
                    `${formatDateWithSlashYear(roomData.start)} - ${formatDateWithSlashYear(roomData.end)}`,
                );
            }

            const startDate = roomData.start ? moment(roomData.start, 'YYYY-MM-DDTHH:mm:ss', true).toDate() : null;
            const endDate = roomData.end ? moment(roomData.end, 'YYYY-MM-DDTHH:mm:ss', true).toDate() : null;

            console.log('Parsed Start Date:', startDate); // Debugging
            console.log('Parsed End Date:', endDate); // Debugging

            if (startDate instanceof Date && !isNaN(startDate.getTime())) {
                setSelectedStartDate(startDate);
            } else {
                console.warn('Invalid Start Date:', roomData.start);
            }

            if (endDate instanceof Date && !isNaN(endDate.getTime())) {
                setSelectedEndDate(endDate);
            } else {
                console.warn('Invalid End Date:', roomData.end);
            }

            if (startDate && endDate && moment(startDate).isSame(endDate, 'day')) {
                setSelectionMode('single');
                setAllowRangeSelection(false);
            } else {
                setSelectionMode('multiple');
                setAllowRangeSelection(true);
            }

            if (startDate && endDate) {
                setRoomDateRange(`${formatDateWithSlashYear(startDate)} - ${formatDateWithSlashYear(endDate)}`);
            }

        }
    }, [roomData]);

    const validateFormData = () => {
        const newErrors = {};

        if (!roomValue) {
            newErrors.roomValue = 'Please select a room';
        }

        if (!occupantName.trim()) {
            newErrors.occupantName = 'Occupant name is required';
        }

        if (!selectedStartDate) {
            newErrors.selectedStartDate = 'Start & end date is required';
        }

        if (selectedStartDate && !selectedEndDate) {
            newErrors.selectedEndDate = 'End date is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAddAndEditRoom = async () => {

        if (!validateFormData()) {
            return;
        }

        const formattedStartDate = formatDateTime(selectedStartDate);
        const formattedEndDate = formatDateTime(selectedEndDate);

        const formData = new FormData();
        formData.append('room_id', roomValue);
        formData.append('vacation_id', vacationValue);
        formData.append('start_date', formattedStartDate);
        formData.append('end_date', formattedEndDate);
        formData.append('occupant_name', occupantName);

        if (roomData) {
            formData.append('vacationRoomId', roomData.vacation_room_id);
        }

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'dash/vacation-room/create',
                formData,
                token: userInfo.token,
            });

            console.log(response);
            if (response?.success) {
                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('Calendar');
                }, 1000);

                console.log('Room added successfully.');
            } else {
                setErrorMessage(response?.message);
                console.log(response?.message);
                setLoading(false);
                console.log('An error occurred while processing the Room.');
            }
        } catch (error) {
            setLoading(false);
            setErrorMessage(error?.message);
            console.error(error.message);
        }
    };

    const handleDeleteAction = async () => {
        try {
            const response = await performDeleteRequest({
                url: 'dash/vacation-room/delete',
                id: roomData.vacation_room_id,
                token: userInfo.token,
            });

            console.log(response);


            if (response?.success) {
                console.log('Room deleted successfully');
                setShowDeleteModal(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('Calendar');
                }, 1000);

            } else {
                console.log('Failed to delete');
                toast.show('Failed to delete', {
                    type: 'danger',
                });
            }
        } catch (error) {
            // console.error('Error while deleting:', error.message);
            toast.show(error?.message, {
                type: 'danger',
            });
        }
    };

    return (
        <>
            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (
                <View style={{gap: 30, marginTop: 25, paddingBottom: 35}}>

                    <View style={appStyles.relative}>
                        <Text
                            style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 9001}]}>
                            Select Room
                        </Text>
                        <DropDownPicker
                            open={openRoom}
                            value={roomValue}
                            items={roomOptions}
                            setOpen={setOpenRoom}
                            setValue={setRoomValue}
                            searchable={true}
                            searchPlaceholder="Search Room"
                            placeholder="Select Room"
                            listMode="SCROLLVIEW"
                            multiple={false}
                            mode="BADGE"
                            onChangeValue={(selectedRoomId) => {
                                console.log('Selected Room ID:', selectedRoomId);
                                const selectedRoomData = rooms.find(room => room.RoomID === selectedRoomId);
                                console.log('Selected Room Data:', selectedRoomData);
                            }}

                            listParentLabelStyle={{
                                ...appStyles.regularText,
                            }}
                            placeholderStyle={{
                                color: colors.greyLighter,
                                ...appStyles.regularText,
                            }}
                            zIndex={9000}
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
                                fontSize: 16,
                                color: colors.secondary,
                            }}
                            dropDownContainerStyle={{
                                borderColor: '#D9D9D9',
                            }}
                            searchContainerStyle={{
                                borderBottomColor: '#D9D9D9',
                                borderBottomWidth: 1,
                            }}
                            searchTextInputStyle={{
                                height: 45,
                                paddingHorizontal: 10,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: 'rgba(51,51,51,0.33)',
                                backgroundColor: '#FFFFFF',
                                color: '#333333',
                                fontSize: 13,
                            }}
                            keyExtractor={(item) => item.key}  // This is important for ensuring the key is passed properly
                        />


                        {errors.roomValue && <Text style={appStyles.inputError}>{errors.roomValue}</Text>}
                    </View>


                    <View style={[appStyles.relative]}>
                        <Text
                            style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 6001}]}>
                            Select Vacation
                        </Text>
                        <DropDownPicker
                            open={openVacation}
                            value={vacationValue}
                            items={vacation}
                            setOpen={setOpenVacation}
                            setValue={setVacationValue}
                            searchable={true}
                            placeholder="Select Vacation"
                            searchPlaceholder="Search Vacation"
                            onChangeValue={(selectedVacationId) => {
                                if (!selectedVacationId || roomData) {
                                    return;
                                }

                                setLoading(true);
                                const selectedVacation = vacations.find(
                                    (v) => v.VacationID === selectedVacationId && !v.is_room,
                                );

                                setTimeout(() => {

                                    setLoading(false);

                                    if (selectedVacation) {
                                        const start = moment(selectedVacation.start_date).startOf('day');
                                        const end = moment(selectedVacation.end_date).endOf('day');

                                        setVacationStart(start);
                                        setVacationEnd(end);
                                        setVacationStartText(start.format('MM/DD/YYYY'));
                                        setVacationEndText(end.format('MM/DD/YYYY'));

                                        setSelectedStartDate(null);
                                        setSelectedEndDate(null);
                                        setRoomDateRange('');
                                    } else {
                                        setLoading(false);
                                        console.warn('Selected vacation not found in local list.');
                                    }
                                    setLoading(false);


                                }, 500);


                            }}


                            listMode="SCROLLVIEW"
                            multiple={false}
                            disabled={!!roomData}
                            mode="BADGE"
                            listParentLabelStyle={{
                                ...appStyles.regularText,
                            }}
                            placeholderStyle={{
                                color: colors.greyLighter,
                                ...appStyles.regularText,
                            }}
                            zIndex={5000}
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
                                fontSize: 16,
                                color: colors.secondary,
                            }}
                            dropDownContainerStyle={{
                                borderColor: '#D9D9D9',
                            }}
                            searchContainerStyle={{
                                borderBottomColor: '#D9D9D9',
                                borderBottomWidth: 1,
                            }}
                            searchTextInputStyle={{
                                height: 45,
                                paddingHorizontal: 10,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: 'rgba(51,51,51,0.33)',
                                backgroundColor: '#FFFFFF',
                                color: '#333333',
                                fontSize: 13,
                            }}
                        />

                        <View>
                            {errors.selectVacation && (
                                <Text style={appStyles.inputError}>{errors.selectVacation}</Text>
                            )}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text
                                style={[
                                    appStyles.inputLabel,
                                    appStyles.mediumText,
                                    {zIndex: 4000},
                                ]}>
                                Occupant Name
                            </Text>
                            <TextInput
                                placeholder={'Occupant Name'}
                                placeholderTextColor={colors.greyLighter}
                                style={[
                                    appStyles.inputField,
                                    appStyles.regularText,
                                    {color: colors.black},
                                ]}
                                value={occupantName}
                                onChangeText={setOccupantName}
                            />
                        </View>
                        <View>
                            {errors.occupantName && (
                                <Text style={appStyles.inputError}>{errors.occupantName}</Text>
                            )}
                        </View>
                    </View>


                    <View style={{marginTop: -10}}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs15, {
                            color: colors.secondary,
                            marginBottom: 10,
                        }]}>Select Booking Type:</Text>
                        <RadioGroup
                            radioButtons={radioButtons}
                            onPress={(value) => handleSelectionModeChange(value)}
                            selectedId={selectionMode}
                            layout="row"
                        />
                    </View>


                    <View style={{marginTop: -10}}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.fs12, {marginBottom: 15, color: colors.primary}]}>
                            {/*{*/}
                            {/*    showStartDate && showEndDate*/}
                            {/*        ? `Select a room between ${showStartDate} and ${showEndDate}.`*/}
                            {/*        : 'Select a room and specify a date range to proceed.'*/}
                            {/*}*/}

                            {
                                vacationStartText && vacationEndText
                                    ? `Select a room between ${vacationStartText} and ${vacationEndText}.`
                                    : 'Select a room and specify a date range to proceed.'
                            }


                        </Text>
                        <TouchableOpacity
                            style={[appStyles.inputFieldContainer, {zIndex: 3}]}
                            activeOpacity={1}
                            onPress={() => setIsCalendarVisible(!isCalendarVisible)}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                                Start & End Datetime
                            </Text>
                            <TextInput
                                placeholder={'Start & End Datetime'}
                                placeholderTextColor={colors.greyLighter}
                                style={[
                                    appStyles.inputField,
                                    appStyles.regularText,
                                    {color: colors.black, zIndex: -1},
                                ]}
                                value={roomDateRange}
                                editable={false}
                                pointerEvents="none"
                            />
                        </TouchableOpacity>
                        <View>
                            {(errors.selectedStartDate || errors.selectedEndDate) && (
                                <Text
                                    style={appStyles.inputError}>{errors.selectedStartDate} {errors.selectedEndDate}</Text>
                            )}
                        </View>
                        {isCalendarVisible && (
                            <View style={{
                                marginTop: -2,
                                borderTopWidth: 1,
                                paddingVertical: 10,
                                borderColor: colors.darkWhite,
                                zIndex: 99999,
                                borderRadius: 12,

                                shadowColor: 'rgba(57,55,55,0.18)',
                                shadowOffset: {width: 0, height: 5},
                                shadowOpacity: 0.9,
                                shadowRadius: 20,
                                backgroundColor: '#ffffff',
                                elevation: 10,

                            }}>

                                <CalendarPicker
                                    startFromMonday={false}
                                    allowRangeSelection={allowRangeSelection}
                                    todayBackgroundColor={colors.white}
                                    selectedDayColor={colors.primary}
                                    selectedDayTextColor="#FFFFFF"
                                    selectedRangeStartStyle={{
                                        backgroundColor: colors.primary,
                                        borderRadius: selectedStartDate && selectedEndDate && moment(selectedStartDate).isSame(selectedEndDate, 'day') ? 20 : 0,
                                    }}
                                    selectedRangeEndStyle={{
                                        backgroundColor: colors.primary,
                                        borderRadius: selectedStartDate && selectedEndDate && moment(selectedStartDate).isSame(selectedEndDate, 'day') ? 20 : 0,
                                    }}
                                    selectedRangeStyle={{
                                        backgroundColor: colors.primary,
                                    }}
                                    todayTextStyle={{
                                        color: colors.black,
                                    }}
                                    textStyle={{
                                        ...appStyles.regularText,
                                    }}
                                    customDatesStyles={roomRangeDates.map((roomDate) => ({
                                        date: roomDate,
                                        style: {backgroundColor: colors.primary},
                                        textStyle: {color: colors.white, fontWeight: '600'},
                                    }))}

                                    monthTitleStyle={{
                                        color: colors.primary,
                                        fontSize: 16,
                                        fontWeight: 'bold',
                                    }}
                                    yearTitleStyle={{
                                        color: colors.primary,
                                        fontSize: 16,
                                        fontWeight: 'bold',
                                    }}

                                    // minDate={startDate ? startDate.toDate() : null}
                                    // maxDate={endDate ? endDate.toDate() : null}
                                    disabledDates={(date) => !isDateEnabled(date)}
                                    // initialDate={startDate ? startDate.toDate() : new Date()}

                                    minDate={vacationStart ? vacationStart.toDate() : null}
                                    maxDate={vacationEnd ? vacationEnd.toDate() : null}
                                    initialDate={vacationStart ? vacationStart.toDate() : new Date()}


                                    onDateChange={onDateChange} // Handle date selection
                                    previousButton={null}
                                    nextButton={null}
                                    previousTitle={
                                        <View style={{paddingLeft: 5}}>
                                            <Image source={require('../../../assets/media/icons/left-arrow-icon.png')}
                                                   style={{width: 21, height: 21}} resizeMode={'cover'}/>
                                        </View>
                                    }
                                    nextTitle={
                                        <View style={{paddingRight: 5}}>
                                            <Image source={require('../../../assets/media/icons/right-arrow-icon.png')}
                                                   style={{width: 21, height: 21}} resizeMode={'cover'}/>
                                        </View>
                                    }
                                />

                            </View>
                        )}
                    </View>

                    <View>
                        <TouchableOpacity style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}
                                          onPress={handleAddAndEditRoom}
                        >
                            <Text
                                style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                                {!roomData ? 'Add Room' : 'Update Room'}
                            </Text>
                        </TouchableOpacity>
                        {roomData && (
                            <>
                                <TouchableOpacity
                                    onPress={() => setShowDeleteModal(true)}
                                    style={[ButtonStyles.primaryOutlineBtn, {marginTop: 10, marginBottom: 15}]}>
                                    <Text
                                        style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>


                    {showDeleteModal && (
                        <DeleteModal
                            onPress={handleDeleteAction}
                            showDeleteModal={showDeleteModal}
                            setShowDeleteModal={setShowDeleteModal}
                        />
                    )}
                </View>

            )}
        </>
    );
}

export default RoomForm;
