import React, {useContext} from 'react';
import {Image, Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';
import {AuthContext} from '../../context/AuthContext';

function GuestVacationModal({modalVisible, setModalVisible, vacationData}) {
    const {userInfo} = useContext(AuthContext);
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <Image source={require('../../assets/media/icons/circle-exclamation.png')}
                           style={{width: 45, height: 45, marginBottom: 0}}/>
                    <Text style={styles.modalText}>Guest Vacation</Text>
                    <Text style={styles.modalText2}>It's guest vacation and need to approve by house
                        administrator</Text>
                    <Text style={[styles.modalText3,{marginBottom: 2}]}>{userInfo?.primaryUser?.full_name ?? ''}</Text>
                    <Text style={styles.modalText3}>{userInfo?.primaryUser?.email ?? ''}</Text>

                    <TouchableOpacity onPress={() => setModalVisible(false)} style={[ButtonStyles.secondaryBtn, {
                        paddingVertical: 10,
                        marginTop: 15,
                        paddingHorizontal: 20,
                    }]}>
                        <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs15, {
                            color: colors.white,
                            paddingHorizontal: 20,
                        }]}>Ok</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: 10,
    },
    modalContainer: {
        width: '96%',
        paddingHorizontal: 10,
        paddingVertical: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    modalText: {
        marginVertical: 10,
        ...appStyles.boldText,
        ...appStyles.fs20,
        textAlign: 'center',
        color: colors.grey,
    },
    modalText2: {
        ...appStyles.regularText,
        ...appStyles.fs13,
        textAlign: 'center',
        color: colors.greyLight,
        marginBottom: 10,
    },
    modalText3: {
        ...appStyles.semiBoldText,
        ...appStyles.fs13,
        textAlign: 'center',
        color: colors.secondary,
        // marginBottom: 25
    },

});

export default GuestVacationModal;
