import React, {useState, useEffect, useContext} from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import CheckBox from 'react-native-check-box';
import axios from 'axios';
import {BASE_URL} from '../../../Config';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import moment from 'moment';
import DeleteModal from '../../../components/modal/DeleteModal';
import {AuthContext} from '../../../context/AuthContext';

const TableView = ({vacations = [], fetchData, setIsApprovedOrUnApproved, userInfo, setLoading}) => {
    const {fetchVacationApprovalCount} = useContext(AuthContext);

    const [loadingVacationId, setLoadingVacationId] = useState(null); // Track API request per vacation
    const [deletingVacationId, setDeletingVacationId] = useState(null); // Track deleting vacation
    const [localVacations, setLocalVacations] = useState([]); // Local state for UI updates
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedVacationId, setSelectedVacationId] = useState(null);

    // ✅ Update local state when new vacations arrive
    useEffect(() => {
        if (vacations && Array.isArray(vacations)) {
            setLocalVacations(vacations);
        } else {
            setLocalVacations([]);
        }
    }, [vacations]);

    // 🔹 Toggle Approval Status (Optimistic UI Update)
    const toggleApproval = async (vacationId, currentStatus) => {
        try {
            setIsApprovedOrUnApproved(false);

            setTimeout(() => {
                setLoading(true);
            }, 1000);

            setLoadingVacationId(vacationId);

            // Optimistically update UI
            setLocalVacations((prevVacations) =>
                prevVacations.map((vacation) =>
                    vacation.id === vacationId
                        ? {...vacation, is_vac_approved: currentStatus ? 0 : 1}
                        : vacation,
                ),
            );

            // API Call to update approval
            const url = `${BASE_URL}/api/dash/vacation-approval/is-approve`;
            const response = await axios.post(
                url,
                {vacationId},
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (response.data.success) {
                console.log(`Vacation ${vacationId} ${currentStatus ? 'Unapproved' : 'Approved'} Successfully`);
                setIsApprovedOrUnApproved(true);
                fetchData();
                await fetchVacationApprovalCount(userInfo.token);
                setTimeout(() => {
                    setIsApprovedOrUnApproved(false);
                }, 1500);
            } else {
                setIsApprovedOrUnApproved(false);
            }
        } catch (error) {
            setIsApprovedOrUnApproved(false);
            console.error('Error updating approval status:', error.response?.data || error.message);
        } finally {
            setLoading(false);
            setLoadingVacationId(null);
            setIsApprovedOrUnApproved(false);
        }
    };

    // 🔹 Delete Vacation API Call
    const deleteVacation = async () => {
        if (!selectedVacationId) {
            return;
        }

        // setLoading(true);
        setDeletingVacationId(selectedVacationId);

        try {
            const url = `${BASE_URL}/api/dash/vacation-approval/reject-vacation?id=${selectedVacationId}`;
            const response = await axios.delete(url, {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.data.success) {
                console.log(`Vacation ${selectedVacationId} Deleted Successfully`);
                setLoading(true);
                fetchData();
                setIsApprovedOrUnApproved(true);
                await fetchVacationApprovalCount(userInfo.token);
                setTimeout(() => {
                    setIsApprovedOrUnApproved(false);
                }, 1500);
            }
        } catch (error) {
            console.error('Error deleting vacation:', error.response?.data || error.message);
        } finally {
            // setLoading(false);
            setDeletingVacationId(null);
            setShowDeleteModal(false);
            setIsApprovedOrUnApproved(false);
        }
    };

    // 🔹 Open Delete Modal
    const confirmDelete = (vacationId) => {
        setSelectedVacationId(vacationId);
        setShowDeleteModal(true);
    };

    // 🔹 Handle Empty State
    if (!localVacations || localVacations.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No vacations found.</Text>
            </View>
        );
    }

    // 🔹 Render Each Row
    const renderItem = ({item}) => (
        <View style={styles.row}>

            <View style={[styles.cell, styles.checkboxContainer, {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-around',
            }]}>
                <CheckBox
                    isChecked={!!item.is_vac_approved}
                    onClick={() => toggleApproval(item.id, !!item.is_vac_approved)}
                    checkBoxColor={colors.primary}
                    disabled={loadingVacationId === item.id}
                />
                <TouchableOpacity
                    style={[styles.rejectButton, {}]}
                    onPress={() => confirmDelete(item.id)}
                    disabled={deletingVacationId === item.id}
                >
                    <Image source={require('../../../assets/media/icons/trash.png')} style={{width: 25, height: 25}}/>
                </TouchableOpacity>
            </View>

            <Text style={styles.cell}>{item.VacationName || 'N/A'}</Text>
            <Text style={styles.cell}>{item.house_name || 'N/A'}</Text>
            <Text style={styles.cell}>{item.created_by || 'N/A'}</Text>
            <Text style={[styles.cell, styles.scheduleCell]} numberOfLines={2}>
                {`${moment(item.start).format('MM/DD/YYYY HH:mm')}       ${moment(item.end).format('MM/DD/YYYY HH:mm')}`}
            </Text>

        </View>
    );

    return (
        <>
            <ScrollView horizontal>
                <View style={styles.container}>
                    {/* Table Header */}
                    <View style={[styles.row, styles.header]}>
                        <Text style={styles.headerText}>Approve Or Reject</Text>
                        {/*<Text style={styles.headerText}>Reject</Text>*/}
                        <Text style={styles.headerText}>Vacation Name</Text>
                        <Text style={styles.headerText}>House Name</Text>
                        <Text style={styles.headerText}>Created By</Text>
                        <Text style={[styles.headerText, {flex: 1, minWidth: 230, maxWidth: 230, flexWrap: 'wrap'}]}>
                            Schedule Dates
                        </Text>

                    </View>

                    {/* Table Body */}
                    <FlatList
                        data={localVacations}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        style={{maxHeight: 430}}
                    />
                </View>
            </ScrollView>

            {/* Delete Confirmation Modal */}
            <DeleteModal
                showDeleteModal={showDeleteModal}
                setShowDeleteModal={setShowDeleteModal}
                onPress={deleteVacation}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        borderColor: '#e7eaf3b3',
        borderRadius: 12,
    },
    row: {
        flexDirection: 'row',
        paddingVertical: 12,
        paddingHorizontal: 10,
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#f8fafd',
        borderBottomWidth: 1,
        borderColor: '#e7eaf3b3',
    },
    cell: {
        minWidth: 160,
        paddingHorizontal: 10,
        paddingVertical: 5,
        ...appStyles.fs15,
        color: '#677788',
        ...appStyles.regularText,
    },
    scheduleCell: {
        flex: 1,
        minWidth: 230,
        maxWidth: 230,
        flexWrap: 'wrap',
    },
    headerText: {
        ...appStyles.regularText,
        color: '#677788',
        ...appStyles.fs15,
        minWidth: 160,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    rejectButton: {
        padding: 5,
        borderRadius: 5,
    },
    emptyContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: colors.secondary,
    },
});

export default TableView;
