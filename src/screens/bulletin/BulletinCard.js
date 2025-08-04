import React from 'react';
import {Image, Platform, StyleSheet, Text, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import HtmlView from 'react-native-htmlview';
import {BASE_URL} from '../../Config';
import {decode} from 'html-entities';

function BulletinCard({bulletin}) {
    const htmlBaseStyle = {
        fontSize: 14,
        color: colors.secondary,
    };

    // console.log('bulletin. ------ >. ', bulletin.Board);

    const cleanHtml = (html) => {
        return decode(html)
            .replace(/&nbsp;/g, '') // Remove non-breaking spaces
            .replace(/\s+/g, ' ') // Normalize excessive whitespace
            .replace(/<p>(?:\s*|<strong>\s*<\/strong>)<\/p>/g, '') // Remove empty <p> and <strong> tags
            .replace(/(<br\s*\/?>){2,}/g, '<br>') // Limit consecutive <br> to one
            .replace(/<li>\s*<p>(.*?)<\/p>\s*<\/li>/g, '<li>$1</li><br>') // Add a <br> after each <li>
            .replace(/(\w)(dir="ltr")/g, '$1 $2') // Fix malformed attributes
            .replace(/<p>\s*<\/p>/g, '') // Remove completely empty <p> tags
            .trim();
    };


    const formattedHtml = cleanHtml(bulletin.Board);

    console.log('Cleaned HTML:', formattedHtml);

    return (
        <View style={[Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {
            borderRadius: 8,
            overflow: 'hidden',
            paddingBottom: 15,
            marginBottom: 20,
        }]}>
            <View>
                {bulletin.image && (
                    <Image
                        source={{uri: `${BASE_URL}/storage/${bulletin.image}`}}
                        style={{width: '100%', height: 220}}
                        resizeMode={'cover'}/>
                )}
            </View>

            <View style={{paddingHorizontal: 10}}>
                <Text style={[appStyles.semiBoldText, appStyles.fs15, {
                    color: colors.secondary,
                    marginTop: 18,
                    marginBottom: 8,
                }]}>{bulletin.title}</Text>
                <View style={[appStyles.dFlexROW, {marginTop: 5, paddingHorizontal: 5}]}>

                    <HtmlView
                        value={`<div>${formattedHtml}</div>`}
                        stylesheet={{
                            ...htmlBaseStyle,
                            p: {
                                textAlign: 'left',
                                // backgroundColor: 'red',
                                margin: 0,
                                padding: 0,
                                fontSize: 14,
                                // backgroundColor: 'blue',
                            },
                            h2: {
                                fontSize: 14,
                                fontWeight: 'bold',
                            },
                            ul: {
                                fontSize: 14,
                            },
                            li: {
                                // backgroundColor: 'red',
                                marginBottom: 10,
                                padding: 10,
                            },
                        }}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.15)',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.9,
        shadowRadius: 15,
        backgroundColor: '#ffffff',
    },
    shadowPropAndroid: {
        elevation: 10,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.2,
        borderRadius: 8,
        backgroundColor: '#ffffff',
    },
});

export default BulletinCard;
