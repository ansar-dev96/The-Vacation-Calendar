import React, {useState, useContext, useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Linking} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import {Calendar} from 'react-native-calendars';
import {AuthContext} from '../../context/AuthContext';
import {BASE_URL} from '../../Config';
import appStyles from '../../styles/StyleSheet';
import ButtonStyles from '../../styles/ButtonStyles';
import NavigationService from '../../navigation/NavigationService';
import {colors} from '../../styles/Colors';
import DropDownPicker from 'react-native-dropdown-picker';
import GuestVacationModal from '../../components/modal/GuestVacationModal';
import RangeLimitModal from '../../components/modal/RangeLimitModal';

const PRIMARY_COLOR = '#E85F4C';

function CalendarScreen({navigation}) {
    const {userInfo, calendarSettings, userProfile, setRefreshSetting, activeAccount} = useContext(AuthContext);

    const userRole = userInfo?.user?.role;
    const isAdmin = userRole === 'Administrator';
    const isActive = activeAccount?.status === 'ACTIVE';

    const [markedDates, setMarkedDates] = useState({});
    const [groupedEvents, setGroupedEvents] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [eventsForDate, setEventsForDate] = useState([]);
    const [viewType, setViewType] = useState('calendar');
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [houses, setHouses] = useState([]);
    const [users, setUsers] = useState([]);
    const [houseValue, setHouseValue] = useState([]);
    const [userValue, setUserValue] = useState(null);
    const [openPropertyDropdown, setOpenPropertyDropdown] = useState(false);
    const [openSchedulerDropdown, setOpenSchedulerDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isChangingMonth, setIsChangingMonth] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [rangeModalVisible, setRangeModalVisible] = useState(false);
    const [rangeStart, setRangeStart] = useState('');
    const [rangeEnd, setRangeEnd] = useState('');
    const [selectedGuestVacation, setSelectedGuestVacation] = useState(null);

    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        fetchEvents();
    }, [houseValue, userValue]);

    // useEffect(() => {
    //     setRefreshSetting(true);
    //     setTimeout(() => {
    //         setRefreshSetting(false);
    //     }, 2000);
    //
    // }, []);

    useEffect(() => {
        setRefreshSetting(true);

        const timeout = setTimeout(() => {
            setRefreshSetting(false);
        }, 1000); // or 1500ms based on your needs

        return () => clearTimeout(timeout);
    }, []);


    useEffect(() => {
        const fetchData = async () => {
            if (userInfo?.user?.role === 'Guest' || userInfo?.user?.role === 'Owner') {
                return;
            }

            try {
                const response = await fetch(`${BASE_URL}/api/dash/calendar/house-properties`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                });

                const data = await response.json();

                if (data.success) {
                    const houseItems = data.data.houses.map(house => ({
                        label: house.HouseName,
                        value: house.HouseID,
                        key: house.HouseID.toString(),
                    }));
                    setHouses(houseItems);

                    const userItems = data.data.users.map(user => ({
                        label: `${user.first_name} ${user.last_name}`,
                        value: user.user_id,
                        key: user.user_id.toString(),
                    }));

                    userItems.unshift({
                        label: 'Scheduler: You',
                        value: userInfo.user.user_id,
                        key: userInfo.user.user_id.toString(),
                    });

                    setUsers(userItems);
                    setUserValue(userInfo.user.user_id);
                } else {
                    console.error('Failed to fetch data:', data.message);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [userInfo.token]);


    useEffect(() => {
        if (users.length > 0) {
            const defaultUser = users.find(user => user.value === userInfo.user.user_id);
            setUserValue(defaultUser ? defaultUser.value : null);
        }
    }, [users]);

    const openGuestVacationModal = (vacation) => {
        setSelectedGuestVacation(vacation);
        setModalVisible(true);
    };

    const fetchEvents = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${BASE_URL}/api/dash/calendar/events`, {
                method: 'POST',  // Change method to POST
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
                body: JSON.stringify({
                    owner: userValue,
                    properties: houseValue,
                }),
            });

            const data = await response.json();
            if (data.success && data.data.events) {
                const transformedData = transformEventsToMarkedDates(data.data.events);
                const groupedData = groupVacationsAndRooms(data.data.events);

                setMarkedDates(transformedData);
                setGroupedEvents(groupedData);

                // Filtering events for the current month
                const filteredEvents = groupedData.filter((group) => {
                    const eventStart = new Date(group.vacation.start);
                    const eventEnd = new Date(group.vacation.end);

                    return (
                        (eventStart.getMonth() === currentMonth && eventStart.getFullYear() === currentYear) ||
                        (eventEnd.getMonth() === currentMonth && eventEnd.getFullYear() === currentYear) ||
                        (eventStart < new Date(currentYear, currentMonth + 1, 0) && eventEnd > new Date(currentYear, currentMonth, 1))
                    );
                });

                setEventsForDate(filteredEvents);
                setLoading(false);

            } else {
                setLoading(false);
                console.error('Failed to fetch events:', data.message);
            }
        } catch (error) {
            setLoading(false);
            console.error('Error fetching events:', error);
        }
    };


    const transformEventsToMarkedDates = (events) => {
        const transformed = {};

        events.forEach((event) => {
            const startDate = event.start.split('T')[0];
            const endDate = event.end.split('T')[0];
            let currentDate = new Date(startDate);
            const endDateObj = new Date(endDate);

            while (currentDate <= endDateObj) {
                const formattedDate = currentDate.toISOString().split('T')[0];

                if (!transformed[formattedDate]) {
                    transformed[formattedDate] = {periods: []};
                }

                transformed[formattedDate].periods.push({
                    startingDay: formattedDate === startDate,
                    endingDay: formattedDate === endDate,
                    color: event.backgroundColor || PRIMARY_COLOR,
                    textColor: event.textColor || 'white',
                    title: event.title,
                    vacationId: event.vacationId,
                });

                currentDate.setDate(currentDate.getDate() + 1);
            }
        });

        return transformed;
    };

    const groupVacationsAndRooms = (events) => {
        const vacations = events.filter((event) => !event.is_room);
        const rooms = events.filter((event) => event.is_room);

        return vacations.map((vacation) => {
            const vacationStart = new Date(vacation.start);
            const vacationEnd = new Date(vacation.end);

            const associatedRooms = rooms.filter((room) => {
                const roomStart = new Date(room.start);
                const roomEnd = new Date(room.end);

                return (
                    roomStart >= vacationStart &&
                    roomEnd <= vacationEnd &&
                    (room.parent_id === null || room.parent_id === vacation.id)
                );
            });

            return {
                vacation,
                rooms: associatedRooms,
            };
        });
    };

    const handleDayPress = (day) => {
        const clickedDate = new Date(day.dateString);
        const isScheduleWindowEnabled = calendarSettings?.enable_schedule_window === 1;

        const start = calendarSettings?.start_date ? new Date(calendarSettings.start_date) : null;
        const end = calendarSettings?.end_date ? new Date(calendarSettings.end_date) : null;

        // Always filter data for clicked date
        const eventsForSelectedDay = groupedEvents
            .filter((group) => {
                const vacationStart = new Date(group.vacation.start);
                const vacationEnd = new Date(group.vacation.end);
                return clickedDate >= vacationStart && clickedDate <= vacationEnd;
            })
            .map((group) => ({
                ...group,
                rooms: group.rooms.filter((room) => {
                    const roomStart = new Date(room.start);
                    const roomEnd = new Date(room.end);
                    return clickedDate >= roomStart && clickedDate <= roomEnd;
                }),
            }));

        setSelectedDate(day.dateString);
        setEventsForDate(eventsForSelectedDay);

        // ✅ Skip modal if events exist on the clicked date
        const hasVacation = eventsForSelectedDay.length > 0;

        if (!hasVacation && isScheduleWindowEnabled && start && end) {
            if (clickedDate < start || clickedDate > end) {
                const startFormatted = `${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}-${start.getFullYear()}`;
                const endFormatted = `${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}-${end.getFullYear()}`;

                setRangeStart(startFormatted);
                setRangeEnd(endFormatted);
                setRangeModalVisible(true);

                console.log('⛔ Out of range, no vacations found. Modal triggered.');
                return;
            }
        }

        // Only navigate to add screen if no events on that day
        if (!hasVacation) {
            const routeName = userInfo?.user?.role === 'Guest' ? 'RequestToHouse' : 'ScheduleVacation';
            setTimeout(() => {
                NavigationService.navigate(routeName, {selectedCalendarDate: day.dateString});
            }, 300);
        }
    };


    const filterEventsForMonth = (month, year) => {
        const filteredEvents = groupedEvents.filter((group) => {
            const eventStart = new Date(group.vacation.start);
            const eventEnd = new Date(group.vacation.end);

            return (
                (eventStart.getMonth() === month && eventStart.getFullYear() === year) ||
                (eventEnd.getMonth() === month && eventEnd.getFullYear() === year) ||
                (eventStart < new Date(year, month + 1, 0) && eventEnd > new Date(year, month, 1))
            );
        });

        setEventsForDate(filteredEvents);
    };


    const getMonthName = (month, year) => {
        return new Date(year, month).toLocaleString('default', {month: 'long'});
    };

    // const canNavigateToPreviousMonth = () => {
    //     if (userInfo?.user?.role === 'Administrator') {
    //         return true;
    //     }
    //     if (calendarSettings?.enable_calendar_access === 0) {
    //         return true;
    //     }
    //
    //     const start = new Date(calendarSettings.start_date);
    //     const current = new Date(selectedYear, selectedMonth, 1);
    //     return current > start;
    // };
    //
    // const canNavigateToNextMonth = () => {
    //     if (userInfo?.user?.role === 'Administrator') {
    //         return true;
    //     }
    //     if (calendarSettings?.enable_calendar_access === 0) {
    //         return true;
    //     }
    //
    //     const end = new Date(calendarSettings.end_date);
    //     const current = new Date(selectedYear, selectedMonth + 1, 0);
    //     return current < end;
    // };


    const canRestrictNavigation = () => {
        const isAdmin = userInfo?.user?.role === 'Administrator';

        // Admins can always navigate
        if (isAdmin) {
            return false;
        }

        return (
            calendarSettings?.enable_calendar_access === 1 &&
            calendarSettings?.enable_schedule_window === 1 &&
            calendarSettings?.start_date &&
            calendarSettings?.end_date
        );
    };

    const canNavigateToPreviousMonth = () => {
        if (!canRestrictNavigation()) {
            return true;
        }

        const start = new Date(calendarSettings.start_date);
        const current = new Date(selectedYear, selectedMonth, 1);
        return current > start;
    };

    const canNavigateToNextMonth = () => {
        if (!canRestrictNavigation()) {
            return true;
        }

        const end = new Date(calendarSettings.end_date);
        const current = new Date(selectedYear, selectedMonth + 1, 0);
        return current < end;
    };


    const handleMonthChange = (direction) => {
        if (isChangingMonth) {
            return;
        } // Prevent multiple clicks

        setIsChangingMonth(true);

        let newMonth = selectedMonth + direction;
        let newYear = selectedYear;

        if (newMonth < 0) {
            newMonth = 11;
            newYear -= 1;
        } else if (newMonth > 11) {
            newMonth = 0;
            newYear += 1;
        }

        setSelectedMonth(newMonth);
        setSelectedYear(newYear);
        setSelectedDate(null);

        // Apply filters for all views
        filterEventsForMonth(newMonth, newYear);
        setTimeout(() => {
            setIsChangingMonth(false);
        }, 200);
    };

    const handleViewSwitch = (view) => {
        setViewType(view);
        filterEventsForMonth(selectedMonth, selectedYear);
    };

    const handleOpenPortal = () => {
        Linking.openURL(`${BASE_URL}/login`);
    };


    const renderViewModeButtons = () => (
        <View style={styles.buttonContainer}>
            <TouchableOpacity
                style={[styles.button, viewType === 'calendar' && styles.activeButton]}
                onPress={() => handleViewSwitch('calendar')}
            >
                <Text style={[styles.buttonText, viewType === 'calendar' && styles.activeButtonText]}>Calendar</Text>
            </TouchableOpacity>

            {
                (
                    userProfile?.enable_rooms === 1 ||
                    userProfile?.primary_user?.enable_rooms === 1
                ) && (
                    <TouchableOpacity
                        style={[styles.button, viewType === 'rooms' && styles.activeButton]}
                        onPress={() => handleViewSwitch('rooms')}
                    >
                        <Text style={[styles.buttonText, viewType === 'rooms' && styles.activeButtonText]}>
                            Rooms
                        </Text>
                    </TouchableOpacity>
                )
            }

            {
                calendarSettings?.allow_informational_entries === 1 && (
                    <TouchableOpacity
                        style={[styles.button, viewType === 'tasks' && styles.activeButton]}
                        onPress={() => handleViewSwitch('tasks')}
                    >
                        <Text style={[styles.buttonText, viewType === 'tasks' && styles.activeButtonText]}>
                            Tasks
                        </Text>
                    </TouchableOpacity>
                )
            }

        </View>
    );


    const renderAllRoomsAndTasks = (type) => {
        const filteredGroupedEvents = groupedEvents.filter(group => {
            const eventStart = new Date(group.vacation.start);
            const eventEnd = new Date(group.vacation.end);

            return (
                (eventStart.getMonth() === selectedMonth && eventStart.getFullYear() === selectedYear) ||
                (eventEnd.getMonth() === selectedMonth && eventEnd.getFullYear() === selectedYear) ||
                (eventStart < new Date(selectedYear, selectedMonth + 1, 0) && eventEnd > new Date(selectedYear, selectedMonth, 1))
            );
        }).filter(group => (type === 'rooms' ? group.rooms.length > 0 : group.vacation.is_calendar_task === 1));

        return (
            <View style={styles.roomsTasksContainer}>
                <View style={styles.roomsTasksHeader}>
                    <TouchableOpacity onPress={() => handleMonthChange(-1)} style={{padding: 5}}>
                        <Image source={require('../../assets/media/icons/left-arrow-icon.png')}
                               style={{width: 21, height: 21}} resizeMode={'cover'}/>
                    </TouchableOpacity>

                    <Text style={[styles.sectionHeader, {color: colors.primary}]}>
                        {getMonthName(selectedMonth, selectedYear)} {selectedYear}
                    </Text>

                    <TouchableOpacity onPress={() => handleMonthChange(1)} style={{padding: 5}}>
                        <Image source={require('../../assets/media/icons/right-arrow-icon.png')}
                               style={{width: 21, height: 21}} resizeMode={'cover'}/>
                    </TouchableOpacity>
                </View>

                {filteredGroupedEvents.length === 0 ? (
                    <View style={[appStyles.dFlexROW, appStyles.JustifyContentCenter]}>
                        <Text style={styles.noEventsText}>
                            No {type === 'rooms' ? 'Rooms' : 'Tasks'} available
                            for {getMonthName(selectedMonth, selectedYear)}.
                        </Text>
                    </View>
                ) : (
                    filteredGroupedEvents.map((group, index) => (
                        <View key={index} style={[
                            type === 'rooms' ? styles.eventGroup : styles.taskGroup,
                            {backgroundColor: `${group.vacation.backgroundColor}20`},
                        ]}>
                            <VacationCard group={group} navigation={navigation} userInfo={userInfo} viewType={type}
                                          openGuestVacationModal={openGuestVacationModal} userProfile={userProfile}/>
                        </View>
                    ))
                )}
            </View>
        );
    };

    const renderEventsForSelectedDate = () => {
        if (eventsForDate.length === 0) {
            return <Text style={styles.noEventsText}>No vacation or task for this date.</Text>;
        }

        return eventsForDate.map((group, index) => (
            <View
                key={index}
                style={[
                    group.vacation.is_calendar_task === 1
                        ? styles.taskGroup
                        : styles.eventGroup,
                    {
                        borderWidth: 0,
                        borderColor: group.vacation.backgroundColor,
                        backgroundColor: `${group.vacation.backgroundColor}20`,
                    },
                ]}
            >
                <VacationCard
                    group={group}
                    navigation={navigation}
                    viewType={viewType}
                    userInfo={userInfo}
                    openGuestVacationModal={openGuestVacationModal}
                    userProfile={userProfile}
                />
            </View>
        ));
    };

    const renderCalendarView = () => {
        return (
            <Calendar
                enableSwipeMonths={true}
                key={`${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`}
                markingType="multi-period"
                markedDates={markedDates}


                minDate={
                    userInfo?.user?.role !== 'Administrator' &&
                    calendarSettings?.enable_schedule_window === 1
                        ? calendarSettings.start_date
                        : undefined
                }
                maxDate={
                    userInfo?.user?.role !== 'Administrator' &&
                    calendarSettings?.enable_schedule_window === 1
                        ? calendarSettings.end_date
                        : undefined
                }


                current={`${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-01`}
                onDayPress={handleDayPress}

                // onPressArrowLeft={(subtractMonth) => {
                //     if (!isChangingMonth) {
                //         handleMonthChange(-1);
                //         subtractMonth();
                //     }
                // }}
                // onPressArrowRight={(addMonth) => {
                //     if (!isChangingMonth) {
                //         handleMonthChange(1);
                //         addMonth();
                //     }
                // }}


                onPressArrowLeft={(subtractMonth) => {
                    if (!isChangingMonth && canNavigateToPreviousMonth()) {
                        handleMonthChange(-1);
                        subtractMonth();
                    }
                }}

                onPressArrowRight={(addMonth) => {
                    if (!isChangingMonth && canNavigateToNextMonth()) {
                        handleMonthChange(1);
                        addMonth();
                    }
                }}


                theme={{
                    selectedDayBackgroundColor: PRIMARY_COLOR,
                    todayTextColor: PRIMARY_COLOR,
                    arrowColor: PRIMARY_COLOR,
                    textMonthFontWeight: 'bold',
                    textMonthFontSize: 18,
                    monthTextColor: PRIMARY_COLOR,
                }}
            />
        );
    };

    return (
        <AppLayout title={`Calendar`}>
            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (
                <View style={{paddingBottom: 40}}>
                    <View>
                        <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween]}>
                            <Text style={styles.header}>Calendar</Text>
                            <View
                                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentEnd, appStyles.flex1, {
                                    gap: 5,
                                }]}>
                                {userInfo?.user.role !== 'Guest' && (

                                    <TouchableOpacity
                                        style={[ButtonStyles.secondaryBtn, {flex: 0.4}]}
                                        onPress={() => navigation.navigate('ScheduleVacation')}>
                                        <Text
                                            style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, {color: '#ffffff'}]}>
                                            Add Vacation
                                        </Text>
                                    </TouchableOpacity>
                                )}

                                {userInfo?.user?.role === 'Administrator' &&
                                    calendarSettings &&
                                    Object.keys(calendarSettings).length > 0 &&
                                    calendarSettings.allow_informational_entries === 1 && (
                                        <TouchableOpacity
                                            style={[ButtonStyles.secondaryBtn, {flex: 0.4}]}
                                            onPress={() => navigation.navigate('ScheduleTask')}
                                        >
                                            <Text
                                                style={[
                                                    appStyles.semiBoldText,
                                                    appStyles.fs12,
                                                    appStyles.textCenter,
                                                    {color: '#ffffff'},
                                                ]}
                                            >
                                                Add Tasks
                                            </Text>
                                        </TouchableOpacity>
                                    )}


                            </View>
                        </View>

                        {/*{renderViewModeButtons()}*/}

                        {/*<View style={{borderTopWidth: 1, marginVertical: 5, borderColor: '#0000001a'}}></View>*/}

                        {
                            (
                                userProfile?.enable_rooms === 1 ||
                                userProfile?.primary_user?.enable_rooms === 1 ||
                                calendarSettings?.allow_informational_entries === 1
                            ) && (
                                <>
                                    {renderViewModeButtons()}
                                    <View style={{borderTopWidth: 1, marginVertical: 5, borderColor: '#0000001a'}}/>
                                </>
                            )
                        }

                        {userProfile?.role === 'Administrator' && userProfile?.AdminOwner === 'Y' && (

                            <View
                                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentEnd, appStyles.flex1, {
                                    gap: 5,
                                    marginVertical: 10,
                                }]}>

                                <View style={[appStyles.relative, {zIndex: 4000, width: '50%'}]}>
                                    <DropDownPicker
                                        open={openSchedulerDropdown}
                                        value={userValue}
                                        items={users}
                                        setOpen={setOpenSchedulerDropdown}
                                        setValue={setUserValue}
                                        onChangeValue={(value) => {
                                            console.log('Selected user:', value);
                                        }}
                                        searchable={false}
                                        placeholder="Scheduler: You"  // Replace <Text>Scheduler: You</Text> with a plain string
                                        searchPlaceholder="Search User"
                                        listMode="SCROLLVIEW"
                                        multiple={false}
                                        mode="BADGE"
                                        zIndex={1000}
                                        listParentLabelStyle={{...appStyles.regularText}}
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
                                            color: '#000000',
                                            ...appStyles.regularText,
                                        }}
                                        style={{
                                            borderWidth: 1,
                                            borderColor: '#D9D9D9',
                                            paddingHorizontal: 15,
                                            paddingVertical: 10,
                                            height: 40,
                                            borderRadius: 12,
                                            backgroundColor: '#ffffff',
                                            color: '#000000',
                                        }}
                                        textStyle={{
                                            ...appStyles.regularText,
                                            fontSize: 14,
                                            color: colors.black,
                                        }}
                                        dropDownContainerStyle={{
                                            borderColor: '#D9D9D9',
                                        }}
                                        listItemLabelStyle={{
                                            color: colors.secondary,
                                        }}
                                    />

                                </View>

                                <View style={[appStyles.relative, {zIndex: 4000, width: '50%'}]}>
                                    <DropDownPicker
                                        open={openPropertyDropdown}
                                        value={houseValue}
                                        items={houses}
                                        setOpen={setOpenPropertyDropdown}
                                        // setValue={(value) => {
                                        //     console.log('Selected houses:', value);
                                        //     setHouseValue(value);
                                        // }}
                                        setValue={setHouseValue}
                                        onChangeValue={(value) => {
                                            console.log('Selected houses:', value);
                                        }}

                                        searchable={false}
                                        placeholder="Properties: All"  // Replace <Text>Properties: All</Text> with a plain string
                                        searchPlaceholder="Search House"
                                        listMode="SCROLLVIEW"
                                        multiple={true}
                                        min={1}
                                        max={100}
                                        mode="BADGE"
                                        zIndex={1000}
                                        listParentLabelStyle={{...appStyles.regularText}}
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
                                            color: colors.white,
                                            ...appStyles.regularText,
                                        }}
                                        style={{
                                            borderWidth: 1,
                                            borderColor: PRIMARY_COLOR,
                                            paddingHorizontal: 15,
                                            paddingVertical: 10,
                                            height: 40,
                                            borderRadius: 12,
                                            backgroundColor: PRIMARY_COLOR,
                                            color: '#ffffff',
                                        }}
                                        textStyle={{
                                            ...appStyles.regularText,
                                            fontSize: 14,
                                            color: colors.white,
                                        }}
                                        dropDownContainerStyle={{
                                            borderColor: '#D9D9D9',
                                        }}
                                        listItemLabelStyle={{
                                            color: colors.secondary,
                                        }}
                                    />


                                </View>

                            </View>
                        )}

                    </View>

                    <View style={{
                        backgroundColor: '#ffffff',
                        borderWidth: 1,
                        borderColor: '#0000001a',
                        borderRadius: 10,
                        marginTop: 20,
                    }}>
                        {viewType === 'calendar' ? (
                            <View style={styles.calendarContainer}>{renderCalendarView()}</View>
                        ) : (
                            <View style={styles.roomsContainer}>
                                {viewType === 'rooms' ? renderAllRoomsAndTasks('rooms') : renderAllRoomsAndTasks('tasks')}
                            </View>
                        )}
                    </View>


                    {
                        viewType === 'calendar' && (
                            <>
                                <View style={{borderTopWidth: 2, marginVertical: 20, borderColor: '#0000001a'}}></View>

                                <View style={{
                                    backgroundColor: '#fdfdfd',
                                    borderWidth: 1,
                                    borderColor: '#0000001a',
                                    borderRadius: 10,
                                }}>
                                    {selectedDate ? (
                                        <View style={styles.selectedDateContainer}>
                                            {selectedDate ? (
                                                <Text style={styles.sectionHeader}>Vacations of {selectedDate}</Text>
                                            ) : (
                                                <Text style={styles.sectionHeader}>
                                                    Vacations of {getMonthName(selectedMonth, selectedYear)} {selectedYear}
                                                </Text>
                                            )}
                                            {renderEventsForSelectedDate()}
                                        </View>

                                    ) : (
                                        <View style={styles.selectedDateContainer}>
                                            <Text style={styles.sectionHeader}>
                                                Vacations of {getMonthName(selectedMonth, selectedYear)} {selectedYear}
                                                {/*{getMonthName(currentMonth)} {currentYear}*/}
                                            </Text>
                                            {eventsForDate.length > 0 ? (
                                                eventsForDate.map((group, index) => (
                                                    <View
                                                        key={index}
                                                        style={[
                                                            group.vacation.is_calendar_task === 1
                                                                ? styles.taskGroup
                                                                : styles.eventGroup,
                                                            {
                                                                borderWidth: 0,
                                                                borderColor: group.vacation.backgroundColor,
                                                                backgroundColor: `${group.vacation.backgroundColor}20`,
                                                            },
                                                        ]}
                                                    >
                                                        <VacationCard
                                                            group={group}
                                                            navigation={navigation}
                                                            viewType={viewType}
                                                            userInfo={userInfo}
                                                            openGuestVacationModal={openGuestVacationModal}
                                                            userProfile={userProfile}
                                                        />
                                                    </View>
                                                ))
                                            ) : (
                                                <View style={[appStyles.dFlexROW, appStyles.JustifyContentCenter]}>
                                                    <Text style={styles.noEventsText}>
                                                        No vacations
                                                        for {getMonthName(selectedMonth, selectedYear)} {selectedYear}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    )}
                                </View>
                            </>
                        )
                    }
                </View>
            )}

            <GuestVacationModal
                modalVisible={modalVisible}
                setModalVisible={setModalVisible}
                vacationData={selectedGuestVacation}
            />

            <RangeLimitModal
                visible={rangeModalVisible}
                setVisible={setRangeModalVisible}
                startDate={rangeStart}
                endDate={rangeEnd}
            />


        </AppLayout>
    );
}

function VacationCard({navigation, group, userInfo, viewType, openGuestVacationModal, userProfile}) {
    const [isPopUpVisible, setIsPopUpVisible] = useState(false);
    return (
        <>
            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, {gap: 10}]}>
                <View style={[appStyles.dFlexROW, appStyles.flex1, appStyles.alignItemsCenter]}>

                    {group?.vacation?.imageUrl && !group.vacation.imageUrl.endsWith('.svg') ? (
                        <Image
                            source={{uri: group.vacation.imageUrl}}
                            resizeMode={'cover'}
                            style={{width: 22, height: 22, borderRadius: 5, marginRight: 5}}
                        />
                    ) : (
                        <Image
                            source={require('../../assets/media/icons/default-profile-photo.png')}
                            style={{width: 22, height: 22, marginRight: 5, borderRadius: 5}}
                            resizeMode={'cover'}
                        />
                    )}

                    <Text
                        style={[group.vacation.is_calendar_task === 1 ? styles.taskTitle : styles.eventTitle, appStyles.capitalize, {marginRight: 5}]}
                    >
                        {group.vacation.title}
                    </Text>
                </View>

                <>
                    {
                        (userInfo.user.role === 'Administrator' ||
                            (group.vacation.is_calendar_task === 0 &&
                                (
                                    (userInfo.user.role === 'Owner' && userInfo.user.user_id === group.vacation.OwnerId) ||
                                    (userInfo.user.role === 'Owner' && group.vacation.user_role === 'Administrator') ||
                                    (userInfo.user.role === 'Guest' && (group.vacation.user_role === 'Administrator' || group.vacation.user_role === 'Owner'))
                                )
                            )
                        ) ? (
                            group.vacation.user_role === 'Guest' ? (
                                <TouchableOpacity style={{padding: 6, marginRight: -6, marginTop: -6}}
                                                  onPress={() => openGuestVacationModal(group.vacation)}>
                                    <Image
                                        source={require('../../assets/media/icons/dots-three.png')}
                                        resizeMode={'contain'}
                                        style={{width: 20, height: 20}}
                                    />
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity style={{padding: 6, marginRight: -6, marginTop: -6}}
                                                  onPress={() => setIsPopUpVisible(visible => !visible)}>
                                    <Image
                                        source={require('../../assets/media/icons/dots-three.png')}
                                        resizeMode={'contain'}
                                        style={{width: 20, height: 20}}
                                    />
                                </TouchableOpacity>
                            )
                        ) : null
                    }


                    {
                        isPopUpVisible && (
                            <>
                                <TouchableOpacity style={styles.overlay}
                                                  onPress={() => setIsPopUpVisible(visible => !visible)}/>
                                <View style={[styles.popUp]}>

                                    {
                                        (userInfo.user.role === 'Administrator' ||
                                            (userInfo.user.role === 'Owner' && userInfo.user.user_id === group.vacation.OwnerId)) && (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    navigation.navigate(
                                                        group.vacation.is_calendar_task === 0 ? 'ScheduleVacation' : 'ScheduleTask',
                                                        {
                                                            vacation: group.vacation,
                                                            type: group.vacation.is_calendar_task === 1 ? 'task' : 'vacation',
                                                        },
                                                    );
                                                    setIsPopUpVisible(visible => !visible);
                                                }}
                                                style={group?.vacation?.book_rooms ? styles.popUpBtn : ''}
                                            >
                                                <Text style={[
                                                    appStyles.regularText,
                                                    appStyles.fs13,
                                                    appStyles.capitalize,
                                                    {
                                                        color: colors.secondary,
                                                        paddingVertical: 10,
                                                        paddingHorizontal: 15,
                                                    },
                                                ]}>
                                                    Edit {group.vacation.is_calendar_task === 0 ? 'Vacation' : 'Task'}
                                                </Text>
                                            </TouchableOpacity>
                                        )
                                    }

                                    {/*{*/}
                                    {/*    group?.vacation?.book_rooms &&*/}
                                    {/*    (userInfo.user.role === 'Administrator' ||*/}
                                    {/*        (userInfo.user.role === 'Owner' && userInfo.user.user_id === group.vacation.OwnerId)) && (*/}
                                    {/*        <TouchableOpacity*/}
                                    {/*            onPress={() => {*/}
                                    {/*                navigation.navigate('AddRoom', {*/}
                                    {/*                    vacationData: group.vacation,*/}
                                    {/*                    roomData: null,*/}
                                    {/*                });*/}
                                    {/*                setIsPopUpVisible(visible => !visible);*/}
                                    {/*            }}*/}
                                    {/*        >*/}
                                    {/*            <Text style={[*/}
                                    {/*                appStyles.regularText,*/}
                                    {/*                appStyles.fs13,*/}
                                    {/*                appStyles.capitalize,*/}
                                    {/*                {*/}
                                    {/*                    color: colors.secondary,*/}
                                    {/*                    paddingVertical: 10,*/}
                                    {/*                    paddingHorizontal: 15,*/}
                                    {/*                },*/}
                                    {/*            ]}>*/}
                                    {/*                Book Room*/}
                                    {/*            </Text>*/}
                                    {/*        </TouchableOpacity>*/}
                                    {/*    )*/}
                                    {/*}*/}

                                    {
                                        (
                                            userInfo.user.role === 'Administrator'
                                                ? userProfile?.enable_rooms === 1
                                                : userProfile?.primary_user?.enable_rooms === 1
                                        ) &&
                                        group?.vacation?.book_rooms &&
                                        (
                                            userInfo.user.role === 'Administrator' ||
                                            (userInfo.user.role === 'Owner' && userInfo.user.user_id === group.vacation.OwnerId)
                                        ) && (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    navigation.navigate('AddRoom', {
                                                        vacationData: group.vacation,
                                                        roomData: null,
                                                    });
                                                    setIsPopUpVisible(visible => !visible);
                                                }}
                                            >
                                                <Text style={[
                                                    appStyles.regularText,
                                                    appStyles.fs13,
                                                    appStyles.capitalize,
                                                    {
                                                        color: colors.secondary,
                                                        paddingVertical: 10,
                                                        paddingHorizontal: 15,
                                                    },
                                                ]}>
                                                    Book Room
                                                </Text>
                                            </TouchableOpacity>
                                        )
                                    }


                                    {group.vacation.is_calendar_task === 0 && (
                                        (userInfo?.user?.role === 'Guest' &&
                                            (group.vacation.user_role === 'Administrator' || group.vacation.user_role === 'Owner')) ||

                                        (userInfo?.user?.role === 'Owner' && group.vacation.user_role === 'Administrator')
                                    ) && (
                                        <TouchableOpacity
                                            onPress={() => NavigationService.navigate('RequestToVacation', {vacationData: group.vacation})}
                                        >
                                            <Text style={[
                                                appStyles.regularText,
                                                appStyles.fs13,
                                                appStyles.capitalize,
                                                {
                                                    color: colors.primary,
                                                    paddingVertical: 10,
                                                    paddingHorizontal: 15,
                                                    fontWeight: '500',
                                                },
                                            ]}>
                                                Request to Join Vacation
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                </View>
                            </>
                        )
                    }
                </>
            </View>

            <Text style={styles.eventDates}>
                {`${String(new Date(group.vacation.start).getMonth() + 1).padStart(2, '0')}/${String(new Date(group.vacation.start).getDate()).padStart(2, '0')}/${new Date(group.vacation.start).getFullYear()} `}
                -
                {` ${String(new Date(group.vacation.end).getMonth() + 1).padStart(2, '0')}/${String(new Date(group.vacation.end).getDate()).padStart(2, '0')}/${new Date(group.vacation.end).getFullYear()}`}
            </Text>

            {group.rooms.length > 0 && (
                <View style={[styles.roomList]}>
                    <Text style={[styles.roomHeader, {color: '#363636'}]}>Rooms</Text>
                    {group.rooms.map((room, roomIndex) => (
                        <View key={roomIndex} style={styles.roomCard}>

                            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, {gap: 10}]}>
                                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.flex1]}>

                                    <Image
                                        source={require('../../assets/media/icons/room-icon-3.png')}
                                        style={{width: 15, height: 15, marginRight: 5}}
                                        resizeMode={'cover'}/>

                                    <Text
                                        style={[{marginRight: 5, color: '#404040'}]}
                                    >
                                        {room.title}
                                    </Text>
                                </View>


                                {
                                    (userInfo.user.role === 'Administrator') ||
                                    (userInfo.user.user_id === room.vacation_owner_id) ? (
                                        <TouchableOpacity
                                            style={{padding: 6, marginRight: -6, marginTop: -6}}
                                            onPress={() => {
                                                navigation.navigate('AddRoom', {
                                                    vacationData: group.vacation,
                                                    roomData: room,
                                                });
                                            }}
                                        >
                                            <Image
                                                source={require('../../assets/media/icons/edit.png')}
                                                resizeMode={'contain'}
                                                style={{width: 20, height: 20}}
                                            />
                                        </TouchableOpacity>

                                    ) : null
                                }

                            </View>

                            <Text style={styles.roomDates}>
                                {`${String(new Date(room.start).getMonth() + 1).padStart(2, '0')}/${String(new Date(room.start).getDate()).padStart(2, '0')}/${new Date(room.start).getFullYear()} `}
                                -
                                {` ${String(new Date(room.end).getMonth() + 1).padStart(2, '0')}/${String(new Date(room.end).getDate()).padStart(2, '0')}/${new Date(room.end).getFullYear()}`}
                            </Text>

                        </View>
                    ))}

                </View>
            )}
        </>
    );
}


const styles = StyleSheet.create({
    calendarContainer: {
        marginVertical: 10,
    },
    roomsContainer: {
        padding: 10,
    },
    selectedDateContainer: {
        padding: 10,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginVertical: 10,
        color: '#363636',
    },
    eventGroup: {
        // backgroundColor: '#f9f9f9',
        borderRadius: 8,
        padding: 15,
        marginBottom: 10,
    },
    taskGroup: {
        // backgroundColor: '#f9f9f9',
        borderRadius: 8,
        padding: 15,
        marginBottom: 10,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: PRIMARY_COLOR,
    },
    taskTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#3788d8',
    },
    eventDates: {
        marginTop: 5,
        fontSize: 14,
        color: '#555',
    },
    roomList: {
        marginTop: 15,
        paddingTop: 5,
        borderTopWidth: 1,
        borderTopColor: '#D9D9D9',
        borderRadius: 10,
    },
    roomHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        marginVertical: 5,
    },
    roomCard: {
        padding: 10,
        marginBottom: 8,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
    },
    roomTitle: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    roomDates: {
        fontSize: 12,
        color: '#555',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 10,
        gap: 10,

        // flex: 1,
    },
    button: {
        flex: 0.5,
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        marginHorizontal: 0,
        borderWidth: 1,
        borderColor: '#D9D9D9',
    },
    activeButton: {
        borderColor: PRIMARY_COLOR,
        backgroundColor: PRIMARY_COLOR,
    },
    buttonText: {
        color: '#333',
        fontSize: 14,
    },
    activeButtonText: {
        color: '#fff',
    },
    noEventsText: {
        fontSize: 14,
        color: '#777',
        marginTop: 10,
    },
    header: {
        fontSize: 20,
        fontWeight: 'bold',
        marginVertical: 10,
    },
    popUp: {
        position: 'absolute',
        top: 35,
        right: 10,
        width: 'auto',
        backgroundColor: colors.white,
        borderRadius: 4,
        zIndex: 2,
        shadowColor: 'rgba(57,55,55,0.15)',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.9,
        shadowRadius: 15,
    },
    popUpBtn: {
        borderBottomWidth: 1,
        borderBottomColor: colors.darkWhite,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,
    },

    roomsTasksContainer: {
        paddingHorizontal: 0,
    },
    roomsTasksHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 5,
        paddingBottom: 10,
    },
    navigationButton: {
        fontSize: 14,
        fontWeight: 'bold',
        color: PRIMARY_COLOR,
    },
});

export default CalendarScreen;
