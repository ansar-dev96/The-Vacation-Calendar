import React, {useContext, useEffect} from 'react';
import AppLayout from '../layouts/AppLayout';
import {View} from 'react-native';
import InformationCard from './partials/InformationCard';
import BasicInfo from './partials/BasicInfo';
import EmailCard from './partials/EmailCard';
import ChangePassword from './partials/ChangePassword';
import ChangeGuestPassword from './partials/ChangeGuestPassword';
import PreferencesCard from './partials/PreferencesCard';
import {AuthContext} from '../../context/AuthContext';

function Profile({navigation}) {
    const {userInfo, userProfile, updateUserProfile, setErrorMessage, setRefreshSetting} = useContext(AuthContext);

    useEffect(() => {
        setRefreshSetting(true);
        setTimeout(() => {
            setRefreshSetting(false);
        }, 2000);

    }, [setRefreshSetting]);

    const changePasswordPoints = [
        'Minimum 8 characters long - the more, the better',
        'At least one uppercase character',
        'At least one number',
        'At least one special character',
    ];

    return (
        <AppLayout title={'Account Information'} backBtn={true}>
            <View style={{gap: 25}}>
                <InformationCard authUser={userProfile} updateUserProfile={updateUserProfile} token={userInfo.token}
                                 setErrorMessage={setErrorMessage}/>
                <BasicInfo authUser={userProfile} updateUserProfile={updateUserProfile} token={userInfo.token}
                           setErrorMessage={setErrorMessage}/>
                <EmailCard authUser={userProfile} updateUserProfile={updateUserProfile} token={userInfo.token}
                           setErrorMessage={setErrorMessage}/>

                <ChangePassword changePasswordPoints={changePasswordPoints} token={userInfo.token}
                                setErrorMessage={setErrorMessage}/>
                {userInfo?.user.role === 'Administrator' && (
                    <>
                        <ChangeGuestPassword changePasswordPoints={changePasswordPoints} token={userInfo.token}
                                             setErrorMessage={setErrorMessage}/>

                        <PreferencesCard authUser={userProfile} updateUserProfile={updateUserProfile}
                                         token={userInfo.token} setErrorMessage={setErrorMessage}/>
                    </>
                )}
                {/*<RecentDevices/>*/}
            </View>
        </AppLayout>
    );
}

export default Profile;
