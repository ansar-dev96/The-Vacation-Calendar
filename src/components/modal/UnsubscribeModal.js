import React, {useState} from 'react';
import {Image, Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';

function UnsubscribeModal({onConfirm, showModal, setShowModal, showUnsubscribeMessage}) {
    const [isUnsubscribing, setIsUnsubscribing] = useState(false);

    const handleUnsubscribe = async () => {
        setIsUnsubscribing(true);
        await onConfirm();
        setTimeout(() => {
            setShowModal(false);
            setIsUnsubscribing(false);
        }, 60000);
    };

    return (
        <Modal animationType="fade" transparent={true} visible={showModal} onRequestClose={() => setShowModal(false)}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Image source={require('../../assets/media/icons/circle-exclamation.png')}
                           style={{width: 55, height: 55}}
                           resizeMode={'contain'}/>
                    {
                        showUnsubscribeMessage ? (
                            <>
                                <Text style={styles.modalText}>Unsubscribing...</Text>
                                <Text style={styles.modalSubText}>
                                    Your plan is being unsubscribed. Please wait 40–60 seconds for the update to apply
                                    automatically.
                                </Text>
                            </>
                        ) : (
                            <>
                                <Text style={styles.modalText}>Are you sure you want to unsubscribe?</Text>
                                <Text style={styles.modalSubText}>You will lose access to premium features.</Text>
                            </>
                        )
                    }


                    <View style={styles.modalButtons}>
                        <TouchableOpacity onPress={() => setShowModal(false)}
                                          style={[ButtonStyles.primaryOutlineBtn, {flex: 0.5}]}>
                            <Text
                                style={[appStyles.semiBoldText, appStyles.textCenter, {color: colors.secondary}]}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={handleUnsubscribe} disabled={isUnsubscribing}
                                          style={[ButtonStyles.secondaryBtn, {marginLeft: 10, flex: 0.5}]}>
                            <Text style={[appStyles.semiBoldText, appStyles.textCenter, {color: colors.white}]}>
                                {isUnsubscribing ? 'Unsubscribing...' : 'Yes, Unsubscribe'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    modalContent: {
        width: 370,
        paddingHorizontal: 25,
        paddingVertical: 35,
        backgroundColor: colors.white,
        borderRadius: 15,
        alignItems: 'center',
    },
    modalText: {
        marginTop: 20,
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    modalSubText: {
        marginTop: 10,
        marginBottom: 20,
        fontSize: 15,
        textAlign: 'center',
        color: colors.greyLight,
    },
    modalSubText2: {
        marginTop: 10,
        marginBottom: 0,
        fontSize: 15,
        textAlign: 'center',
        color: colors.greyLight,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
});

export default UnsubscribeModal;
