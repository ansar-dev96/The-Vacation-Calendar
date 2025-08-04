import React, {useContext, useCallback} from 'react';
import {Modal, View, Text, Button, StyleSheet, Image, TouchableOpacity} from 'react-native';
import {AuthContext} from '../../context/AuthContext';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import appstyles from '../../styles/StyleSheet';

const ErrorModal = () => {
    const {errorMessage, setErrorMessage} = useContext(AuthContext);

    // Avoid unnecessary re-renders by using useCallback
    const handleClose = useCallback(() => {
        setErrorMessage(null);
    }, [setErrorMessage]);

    if (!errorMessage) {
        return null;
    } // Prevent re-renders when no error

    return (
        <Modal transparent visible animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <Image source={require('../../assets/media/icons/circle-exclamation.png')}
                           style={{width: 55, height: 55, marginBottom: 0}} />
                    <Text style={styles.modalText}>{errorMessage}</Text>

                    <TouchableOpacity onPress={handleClose} style={[ButtonStyles.primaryBtn, {paddingVertical: 10}]}>
                        <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs15, {color: colors.white ,paddingHorizontal: 20}]}>Close</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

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
        paddingVertical: 25,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    modalText: {
        marginVertical: 25,
        ...appstyles.regularText,
        ...appstyles.fs15,
        textAlign: 'center',
        color: colors.greyLight,
    },
});

export default ErrorModal;
