import React, {useContext} from 'react';
import {Modal, View, Text, TouchableOpacity} from 'react-native';
import {AuthContext} from '../../context/AuthContext';
import {colors} from '../../styles/Colors';
import appstyles from '../../styles/StyleSheet';

const ErrorModal = () => {
    const {errorMessage, setErrorMessage} = useContext(AuthContext); // Accessing the error message and setter

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={!!errorMessage} // Show modal if there's an error message
        >
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                }}
            >
                <View
                    style={{
                        width: '80%',
                        padding: 20,
                        backgroundColor: colors.white,
                        borderRadius: 10,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{color: colors.red, fontSize: 18, textAlign: 'center'}}>
                        {errorMessage}
                    </Text>
                    <TouchableOpacity
                        onPress={() => setErrorMessage('')} // Clear error message and close modal
                        style={{
                            marginTop: 20,
                            backgroundColor: colors.primary,
                            paddingVertical: 10,
                            paddingHorizontal: 30,
                            borderRadius: 5,
                        }}
                    >
                        <Text style={{color: colors.white, fontSize: 16}}>Close</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default ErrorModal;
