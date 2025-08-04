import React from 'react';
import {Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ButtonStyles from '../../styles/ButtonStyles';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import {BASE_URL} from '../../Config';

function GuestBookModal({modalVisible, setModalVisible, modalText, title, image,author, date}) {
    return (
        <Modal
            animationType='fade'
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={[styles.topContainer]}>
                        <Image source={require('../../assets/media/icons/double-qoute.png')} style={{width: 35, height: 35}} resizeMode={'contain'} />
                        <TouchableOpacity style={[styles.closeBtn]} onPress={() => setModalVisible(false)}>
                            <Image source={require('../../assets/media/icons/cross-black.png')} style={{width: 35, height: 35}} resizeMode={'cover'} />
                        </TouchableOpacity>
                        <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary, marginTop: 10}]}>{title}</Text>
                    </View>

                    <ScrollView style={[styles.scrollContainer]} showsVerticalScrollIndicator={false}>
                        <Text style={[appStyles.regularText, appStyles.fs13, {color: colors.secondary}]}>{modalText}</Text>
                    </ScrollView>

                    <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, styles.profileContainer]}>
                        <View>
                            <Image
                                source={{uri: `${BASE_URL}/storage/${image}`}}
                                resizeMode={'cover'}
                                style={[styles.blogCardProfile]}
                            />
                        </View>
                        <View style={{maxWidth: '50%'}}>
                            <Text style={[appStyles.semiBoldText, appStyles.fs14, {textTransform: 'capitalize', color: colors.secondary}]}>{author}</Text>
                        </View>
                        <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                            <Text style={[appStyles.regularText, appStyles.fs18, {color: colors.darkBeige}]}>•</Text>
                            <Text style={[appStyles.regularText, appStyles.fs13, {color: colors.darkBeige}]}>{date}</Text>
                        </View>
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
        backgroundColor: colors.white,
        width: '90%',
        height: '60%',
        borderRadius: 7,
        gap: 10,
    },
    closeBtn: {
        position: 'absolute',
        top: 5,
        right: 5,
    },
    topContainer: {
        paddingTop: 10,
        position: 'relative',
        paddingHorizontal: 15,
    },
    scrollContainer: {
        flex: 1,
        paddingHorizontal: 15,
    },
    profileContainer: {
        gap: 8,
        borderTopWidth: 1,
        paddingTop: 10,
        borderColor: colors.grayishGreen,
        padding: 15,
    },
    blogCardProfile: {
        width: 35,
        height: 35,
        borderRadius: 500,
    },
});

export default GuestBookModal;
