import React, {useRef, useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Swiper from 'react-native-swiper';
import appstyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import buttonStyles from '../../../styles/ButtonStyles';

function SplashSlider({navigation}) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const swiperRef = useRef(null);
    const slides = [
        {
            image: require('../../../assets/media/images/splash-image-1.png'),
            title: "Coordinate Visits to Your Vacation Home",
            description: "Let friends and family easily see the best times to visit or check when the house is available, ensuring your vacation home is used and enjoyed to the fullest.",
        },
        {
            image: require('../../../assets/media/images/splash-image-22.png'),
            title: " Share Important Information with the House Bulletin Board, Local Guide, and Food Lists",
            description: "Provide your guests with a single, convenient place to find everything they need to know about the house and the surrounding area.",
        },
        {
            image: require('../../../assets/media/images/splash-image-3.png'),
            title: "Capture and Share Vacation Memories",
            description: "Upload photos to the online album, share experiences through house blog entries, and even say thank you in the online guest book—preserving the joy your vacation home brings.",
        },
    ];

    const handleIndex = (index) => {
        setCurrentSlide(index);
    }

    const handleNextSlide = () => {
        if (currentSlide < slides.length - 1) {
            swiperRef.current.scrollTo(currentSlide + 1);
        } else {
            navigation.navigate('Login');
        }
    };

    return (
        <View style={[appstyles.relative, appstyles.flex1]}>
            <Image source={slides[currentSlide].image} style={{width: '100%', height: Platform.OS === 'ios' ? '58%' : '72%'}}
                   resizeMode={'cover'}/>

            <View style={[styles.swiperView]}>
                <Swiper loop={false} height={Platform.OS === 'ios' ? 250 : 255} style={[styles.swipeContainer]}
                        dotStyle={{
                            backgroundColor: colors.primaryLight2,
                        }}
                        activeDotStyle={{
                            backgroundColor: colors.primary,
                        }}
                        onIndexChanged={(index) => handleIndex(index)}
                        ref={(ref) => (swiperRef.current = ref)}
                >
                    {slides.map((slide, index) => (
                        <View key={index} style={[styles.innerContainer]}>
                            <Text
                                style={[appstyles.semiBoldText, appstyles.fs23, appstyles.textCenter, {
                                    color: colors.secondary,
                                    marginBottom: 10,
                                }]}>{slide.title}</Text>
                            <Text
                                style={[appstyles.fs15, appstyles.textCenter, appstyles.regularText, {color: colors.greyLight}]}>{slide.description}</Text>
                        </View>
                    ))}
                </Swiper>
                <View style={[{paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 20 : 0, backgroundColor: colors.white, gap: 5}]}>
                    <TouchableOpacity style={[{marginBottom: 10}]} onPress={() => navigation.navigate('Login')}>
                        <Text
                            style={[appstyles.mediumText, appstyles.textCenter, appstyles.fs16, {color: colors.primary}]}>Skip</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[buttonStyles.secondaryBtn, {marginBottom: 15}]} onPress={handleNextSlide}>
                        <Text
                            style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.white}]}>
                            Next
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    swiperView: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        zIndex: 20,
        borderTopLeftRadius: 50,
        borderTopRightRadius: 50,
        overflow: 'hidden',
    },
    swipeContainer: {
        backgroundColor: colors.white,
    },
    innerContainer: {
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 30 : 20,
    },
});

export default SplashSlider;
