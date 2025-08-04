import React from 'react';
import {Image, Linking, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';

function PayPallnformationModal({modalVisible, setModalVisible}) {
    return (
        <Modal
            animationType="slide" // 🔄 from bottom
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <ScrollView style={[styles.scrollContainer]} showsVerticalScrollIndicator={false}>

                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>Please wait 40 to 60 seconds while we set up your account and connect it to
                                PayPal.</Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                While we get everything ready behind the scenes, here are some helpful tips to make sure
                                you
                                get the most out of TheVacationCalendar.com:
                            </Text>
                        </View>

                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #1: Start on a Computer (or at least a Tablet)
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                We highly recommend setting up your account using a computer browser. While the app is
                                great for checking availability and adding content, the full site gives you access to
                                all the important settings and administrative features that help personalize your
                                account.
                            </Text>
                        </View>


                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #2: Create Additional Users
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                To invite your family and friends to use the calendar, log in through a web browser
                                where you can create user accounts with the right level of access so people can schedule
                                visits, request to join others’ trips, or simply stay informed.
                            </Text>
                        </View>


                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #3: Set Your Notification Preferences
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                On the website, you can set up email lists to keep everyone in the loop. Want family
                                members notified when someone books a weekend? Or when new restaurant recommendations
                                are added? You can tailor those alerts so everyone stays up to date.

                            </Text>
                        </View>


                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #4: Get Organized Ahead of Time
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                You and your users can add Photos, share fun events on the House Blog, add a list of
                                things to do and restaurants to try on the Local Guide. These features work better if
                                set up the categories to organize these items ahead of time. Take a few minutes to set
                                these up using your computer.

                            </Text>
                        </View>


                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #5: Post House Rules & Helpful Info
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                }]}
                            >
                                Use the Bulletin Board to post things like Wi-Fi passwords, trash pickup days, or
                                special quirks about the house. It's a great way to avoid repeating yourself and ensure
                                guests feel at home.

                            </Text>
                        </View>


                        <View style={{marginBottom: 20}}>
                            <Text style={[appStyles.boldText, appStyles.fs16, {
                                color: colors.secondary,
                                marginVertical: 10,
                                // textAlign: 'center',
                            }]}>
                                Tip #6: Check Out Our YouTube Training Videos
                            </Text>
                            <Text
                                style={[appStyles.fs14, {
                                    color: colors.secondary,
                                    // textAlign: 'center',
                                    marginBottom: 20,
                                }]}
                            >
                                Want to add a custom banner image to make your account more personalized? What about a
                                custom image so when users log in, they know they are on the right account? All of these
                                amazing features and more are explained in our ever growing collection of training
                                videos that can be found here:
                            </Text>

                            <TouchableOpacity
                                onPress={() => Linking.openURL('https://www.youtube.com/playlist?list=PLxQfh1gnJa77a5kzRzEXjhOGmsbLfHGO3')}
                            >
                                <Text
                                    style={{
                                        marginBottom: 20,
                                        color: colors.primary, // Or use '#007bff' for typical link color
                                        textDecorationLine: 'underline',
                                    }}
                                >
                                    https://www.youtube.com/playlist?list=PLxQfh1gnJa77a5kzRzEXjhOGmsbLfHGO3
                                </Text>
                            </TouchableOpacity>

                            <Text style={{marginBottom: 20}}>
                                Thanks for your patience. We’ll be ready in just a few seconds—then you’ll be all set to
                                start planning your next memorable getaway!
                            </Text>
                        </View>


                    </ScrollView>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end', // ⬅️ Push to bottom
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    modalContent: {
        backgroundColor: colors.white,
        width: '100%',
        height: '70%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 15,
        gap: 10,
    }
    , closeBtn: {
        position: 'absolute',
        top: 5,
        right: 5,
    },
    topContainer: {
        // paddingTop: 10,
        position: 'relative',
        paddingHorizontal: 15,
    },
    scrollContainer: {
        flex: 1,
        paddingHorizontal: 15,
        paddingTop: 10,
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

export default PayPallnformationModal;
