import React, {useState} from 'react';
import {Image, Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';
import appstyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';

function DeleteModal({onPress, showDeleteModal, setShowDeleteModal}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        await onPress();
        setIsDeleting(false);
        setShowDeleteModal(false);
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={showDeleteModal}
            onRequestClose={() => showDeleteModal(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Image source={require('../../assets/media/icons/trash.png')} style={{width: 55, height: 55}} resizeMode={'contain'} />
                    <Text style={styles.modalText}>Are you sure you want to delete this?</Text>
                    <Text style={styles.modalSubText}>You would not be able to recover this!</Text>
                    <View style={styles.modalButtons}>
                        <TouchableOpacity onPress={() => setShowDeleteModal(show => !show)} style={[ButtonStyles.primaryOutlineBtn, {flex: 0.5}]}>
                            <Text style={[appStyles.semiBoldText, appStyles.textCenter, appstyles.fs15, {color: colors.secondary}]}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleDelete} disabled={isDeleting} style={[ButtonStyles.secondaryBtn, {marginLeft: 10, flex: 0.5}]}>
                            <Text style={[appStyles.semiBoldText, appStyles.textCenter, appstyles.fs15, {color: colors.white}]}>
                                {isDeleting ? 'Deleting...' : 'Yes, Delete!'}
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
        ...appstyles.mediumText,
        ...appstyles.fs18,
        textAlign: 'center',
    },
    modalSubText: {
        marginTop: 10,
        marginBottom: 20,
        ...appstyles.regularText,
        ...appstyles.fs15,
        textAlign: 'center',
        color: colors.greyLight,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
});

export default DeleteModal;
