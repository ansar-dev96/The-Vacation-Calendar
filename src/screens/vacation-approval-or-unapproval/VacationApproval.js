import React, {useContext, useEffect, useRef, useState} from 'react';
import {ActivityIndicator, Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import {AuthContext} from '../../context/AuthContext';
import {colors} from '../../styles/Colors';
import appStyles from '../../styles/StyleSheet';
import CalendarPicker from 'react-native-calendar-picker';
import moment from 'moment';
import TableView from './partials/TableView';
import SearchBar from '../../components/SearchBar';
import {getDataOfApprovedOrUnApprovedVacations} from '../../api/services/AppService';
import ButtonStyles from '../../styles/ButtonStyles';

function VacationApproval({navigation}) {
    const {userInfo} = useContext(AuthContext);

    const [viewType, setViewType] = useState('unapproved');
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [vacation, setVacation] = useState([]);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [search, setSearch] = useState('');
    const [selectedStartDate, setSelectedStartDate] = useState(null);
    const [selectedEndDate, setSelectedEndDate] = useState(null);
    const [formattedDateRange, setFormattedDateRange] = useState('');
    const [totalVacation, setTotalVacation] = useState(0);


    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isApprovedOrUnApproved, setIsApprovedOrUnApproved] = useState(false);
    const limit = 10;

    useEffect(() => {
        fetchData();
    }, [userInfo, offset, search, from, to, viewType, isApprovedOrUnApproved]);


    const getDefaultDates = () => {
        const start = moment();
        const end = moment().add(1, 'month');
        return {start, end};
    };

    useEffect(() => {
        const {start, end} = getDefaultDates();
        setSelectedStartDate(start);
        setSelectedEndDate(end);
        formatAndSetDateRange(start, end);
    }, []);

    const formatAndSetDateRange = (start, end) => {
        if (start && end) {
            setFrom(moment(start).format('DD-MM-YYYY'));
            setTo(moment(end).format('DD-MM-YYYY'));
            setFormattedDateRange(`${moment(start).format('MM/DD/YYYY')} - ${moment(end).format('MM/DD/YYYY')}`);
        }
    };

    const handleDateChange = (date, type) => {
        if (type === 'START_DATE') {
            setSelectedStartDate(date);
            setSelectedEndDate(null);
        } else if (type === 'END_DATE') {
            setSelectedEndDate(date);
            setIsCalendarVisible(false);
            formatAndSetDateRange(selectedStartDate, date);
        }
    };

    const fetchData = async () => {
        console.log('data fetching');
        setLoading(true);
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            setVacation([]);
            console.log('Fetching Data:', {from, to, limit, offset, search, viewType});

            const url = 'dash/vacation-approval/vacation-list';
            const response = await getDataOfApprovedOrUnApprovedVacations(url, userInfo.token, limit, offset, search, from, to, viewType);

            console.log('Raw API Response:', response); // Log entire response to debug

            if (response.success) {
                console.log('Vacations Data:', response.data); // Log the returned data

                const newData = response.data.vacations || []; // Ensure it's always an array
                setTotalVacation(response.data.totalVacations);

                if (offset === 0) {
                    if (newData.length > 0) {
                        setVacation(newData);
                    } else {
                        console.warn('No data available, keeping previous data.');
                    }
                } else {
                    setVacation(prevData => [...prevData, ...newData]);
                }

                setHasMore(newData.length > 0);
            } else {
                console.error('Failed to fetch data:', response.message);
            }
            setLoading(false);
        } catch (error) {
            setLoading(false);
            console.error('Error fetching:', error.message);
        } finally {
            setLoading(false);
            setLoadingLoadMore(false);
        }
    };

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };


    return (
        <AppLayout title={'Vacation Approval'} backBtn={true}>

            <View
                style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter, {marginBottom: 20}]}>
                <Text
                    style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>{viewType === 'approved' ? 'Approved' : 'UnApproved'} Vacation</Text>
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.button, viewType === 'approved' && styles.activeButton]}
                    onPress={() => setViewType('approved')}
                >
                    <Text
                        style={[styles.buttonText, viewType === 'approved' && styles.activeButtonText]}>Approved</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, viewType === 'unapproved' && styles.activeButton]}
                    onPress={() => setViewType('unapproved')}
                >
                    <Text
                        style={[styles.buttonText, viewType === 'unapproved' && styles.activeButtonText]}>Unapproved</Text>
                </TouchableOpacity>
            </View>

            <View style={{marginTop: 20}}>
                <SearchBar text="Search by name" setSearch={setSearch} isBorder={true}/>
            </View>

            {/* Calendar Date Picker */}
            <View style={{marginTop: 25}}>
                <TouchableOpacity
                    style={[appStyles.inputFieldContainer, {zIndex: 3}]}
                    activeOpacity={1}
                    onPress={() => setIsCalendarVisible(!isCalendarVisible)}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>
                        Start & End Date
                    </Text>
                    <TextInput
                        placeholder={'Start & End Date'}
                        placeholderTextColor={colors.greyLighter}
                        style={[
                            appStyles.inputField,
                            appStyles.regularText,
                            {color: colors.black, zIndex: -1},
                        ]}
                        value={formattedDateRange}
                        editable={false}
                        pointerEvents="none"
                    />
                </TouchableOpacity>

                {isCalendarVisible && (
                    <View style={[styles.calendarContainer]}>
                        <CalendarPicker
                            startFromMonday={false}
                            allowRangeSelection={true}
                            todayBackgroundColor={colors.white}
                            selectedDayColor={colors.primary}
                            selectedDayTextColor="#FFFFFF"
                            selectedRangeStartStyle={{backgroundColor: colors.primary}}
                            selectedRangeEndStyle={{backgroundColor: colors.primary}}
                            selectedRangeStyle={{backgroundColor: colors.primary}}
                            todayTextStyle={{color: colors.black}}
                            textStyle={{...appStyles.regularText}}
                            monthTitleStyle={{color: colors.primary, fontSize: 16, fontWeight: 'bold'}}
                            yearTitleStyle={{color: colors.primary, fontSize: 16, fontWeight: 'bold'}}
                            previousButton={null}
                            nextButton={null}
                            previousTitle={
                                <View style={{paddingLeft: 5}}>
                                    <Image source={require('../../assets/media/icons/left-arrow-icon.png')}
                                           style={{width: 21, height: 21}} resizeMode={'cover'}/>
                                </View>
                            }
                            nextTitle={
                                <View style={{paddingRight: 5}}>
                                    <Image source={require('../../assets/media/icons/right-arrow-icon.png')}
                                           style={{width: 21, height: 21}} resizeMode={'cover'}/>
                                </View>
                            }
                            onDateChange={handleDateChange}
                        />
                    </View>
                )}
            </View>


            <View style={{marginTop: 20, borderTopWidth: 1, paddingTop: 20, borderColor: colors.darkWhite}}>
                {loading ? (
                    <View style={appStyles.loaderContainerForTable}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : (
                    <TableView vacations={vacation} fetchData={fetchData} setIsApprovedOrUnApproved={setIsApprovedOrUnApproved}
                               userInfo={userInfo} setLoading={setLoading}/>
                )}
            </View>

            {/* Load more button */}
            {hasMore && vacation.length < totalVacation && !loading && !loadingLoadMore && (
                <TouchableOpacity onPress={handleLoadMore} style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}>
                    <Text
                        style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, {color: colors.white}]}>
                        Load More
                    </Text>
                </TouchableOpacity>
            )}

            {/* Loader for loading more blogs */}
            {loadingLoadMore && hasMore && (
                <ActivityIndicator size="large" color={colors.primary} style={{marginTop: 20}}/>
            )}

        </AppLayout>
    );
}

const styles = StyleSheet.create({
    calendarContainer: {
        position: 'absolute',
        top: 65,
        left: 0,
        right: 0,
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
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    button: {
        flex: 0.5,
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D9D9D9',
    },
    activeButton: {
        borderColor: colors.primary,
        backgroundColor: colors.primary,
    },
    activeButtonText: {
        color: '#fff',
    },
});

export default VacationApproval;
