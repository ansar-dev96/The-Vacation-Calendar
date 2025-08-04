import React from 'react';
import {Image, Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';

function RangeLimitModal({visible, setVisible, startDate, endDate}) {

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <Image source={require('../../assets/media/icons/circle-exclamation.png')}
                           style={{width: 45, height: 45, marginBottom: 0}}/>

                    <Text style={styles.modalText}>Select relevant dates to schedule vacation</Text>
                    <Text style={styles.modalText2}>
                        Unable to create vacation: Selected date is outside the allowed scheduling window of{' '}
                        <Text style={{color: colors.primary, fontWeight: '600'}}>{startDate}</Text>
                        {' '}to{' '}
                        <Text style={{color: colors.primary, fontWeight: '600'}}>{endDate}</Text>.
                    </Text>


                    <TouchableOpacity onPress={() => setVisible(false)} style={[ButtonStyles.secondaryBtn, {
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
        paddingHorizontal: 30,
        paddingVertical: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    modalText: {
        marginVertical: 10,
        ...appStyles.boldText,
        ...appStyles.fs18,
        textAlign: 'center',
        color: colors.grey,
    },
    modalText2: {
        ...appStyles.regularText,
        ...appStyles.fs14,
        textAlign: 'center',
        color: colors.greyLight,
        marginBottom: 10,
        lineHeight: 20
    },
    modalText3: {
        ...appStyles.semiBoldText,
        ...appStyles.fs13,
        textAlign: 'center',
        color: colors.secondary,
        // marginBottom: 25
    },

});

export default RangeLimitModal;
