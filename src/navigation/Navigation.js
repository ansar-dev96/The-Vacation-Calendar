import React, {useContext} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AuthContext} from '../context/AuthContext';
import NavigationService from './NavigationService';

import Splash from '../screens/splash/Splash.js';
import Login from '../screens/auth/Login.js';
import CreateAccount from '../screens/auth/CreateAccount';
import ResetPassword from '../screens/auth/ResetPassword';
import Blogs from '../screens/blogs/Blogs';
import BlogDetail from '../screens/blogs/BlogDetail';
import AddBlog from '../screens/blogs/AddBlog';
import EditBlog from '../screens/blogs/EditBlog';
import LocalGuide from '../screens/localGuides/LocalGuide';
import LocalGuideDetail from '../screens/localGuides/LocalGuideDetail';
import AddLocalGuide from '../screens/localGuides/AddLocalGuide';
import EditLocalGuide from '../screens/localGuides/EditLocalGuide';
import BulletinBoard from '../screens/bulletin/BulletinBoard';
import GuestBook from '../screens/guestBook/GuestBook';
import GuestBookReview from '../screens/guestBook/GuestBookReview';
import PhotoAlbums from '../screens/photoAlbum/PhotoAlbums';
import PhotoAlbumView from '../screens/photoAlbum/PhotoAlbumView';
import AddPhotoAlbum from '../screens/photoAlbum/AddPhotoAlbum';
import EditPhotoAlbum from '../screens/photoAlbum/EditPhotoAlbum';
import FoodShopping from '../screens/food-shopping/FoodShopping';
import AddFoodItem from '../screens/food-shopping/food/AddFoodItem';
import EditFoodItem from '../screens/food-shopping/food/EditFoodItem';
import AddShoppingItem from '../screens/food-shopping/shopping/AddShoppingItem';
import EditShoppingItem from '../screens/food-shopping/shopping/EditShoppingItem';
import PlanAndPricingScreen from '../screens/auth/PlanAndPricingScreen';
import Notifications from '../screens/notifications/Notifications';
import Profile from '../screens/profile/Profile';
import CalendarScreen from '../screens/calendar/Calendar';
import ScheduleVacation from '../screens/calendar/ScheduleVacation';
import ScheduleTask from '../screens/calendar/ScheduleTask';
import AddRoom from '../screens/calendar/AddRooms';
import RequestToVacation from '../screens/guestRequest/RequestToVacation';
import RequestToHouse from '../screens/guestRequest/RequestToHouse';
import VacationApproval from '../screens/vacation-approval-or-unapproval/VacationApproval';
import Subscription from '../screens/subscriptions/Subscription';
import PayPalSubscription from '../screens/subscriptions/PayPalSubscription';
import {Platform} from 'react-native';

const Stack = createNativeStackNavigator();

function Navigation() {
    const {userInfo, activeAccount, activeUserData} = useContext(AuthContext);
    const isLoggedIn = !!userInfo?.token;
    const userRole = userInfo?.user?.role;
    const isAdministrator = userRole === 'Administrator';
    const activeStatus = activeAccount?.status || activeUserData?.status;
    const isActive = activeStatus === 'ACTIVE';

    return (
        <NavigationContainer ref={(navigatorRef) => NavigationService.setTopLevelNavigator(navigatorRef)}>
            <Stack.Navigator screenOptions={{headerShown: false}}>
                {!isLoggedIn ? (
                    <>
                        <Stack.Screen name="Splash" component={Splash}/>
                        <Stack.Screen name="Login" component={Login}/>
                        <Stack.Screen name="CreateAccount" component={CreateAccount}/>
                        <Stack.Screen name="ResetPassword" component={ResetPassword}/>
                    </>
                ) : !isActive && isAdministrator ? (
                    <>
                        <Stack.Screen name="Calendar" component={CalendarScreen}/>
                        <Stack.Screen name="Blogs" component={Blogs}/>
                        {/*<Stack.Screen name="PlanAndPrice" component={PlanAndPrice}/>*/}
                        {/*<Stack.Screen name="PayPalWebView" component={PayPalWebView}/>*/}
                        <Stack.Screen name="VacationApproval" component={VacationApproval}/>
                        {/*<Stack.Screen name="PlanAndPriceForSubscribedUser" component={PlanAndPrice}/>*/}
                        {/*<Stack.Screen name="PayPalWebViewForSubscribedUser" component={PayPalWebView}/>*/}
                        <Stack.Screen name="RequestToHouse" component={RequestToHouse}/>

                        {activeAccount?.platform?.toLowerCase() === 'paypal' || Platform.OS === 'android' ? (
                            <Stack.Screen name="PayPalSubscription" component={PayPalSubscription} />
                        ) : (
                            <Stack.Screen name="Subscription" component={Subscription} />
                        )}

                        <Stack.Screen name="RequestToVacation" component={RequestToVacation}/>
                        <Stack.Screen name="AddRoom" component={AddRoom}/>
                        <Stack.Screen name="ScheduleVacation" component={ScheduleVacation}/>
                        <Stack.Screen name="ScheduleTask" component={ScheduleTask}/>
                        <Stack.Screen name="FoodShopping" component={FoodShopping}/>
                        <Stack.Screen name="AddFoodItem" component={AddFoodItem}/>
                        <Stack.Screen name="EditFoodItem" component={EditFoodItem}/>
                        <Stack.Screen name="AddShoppingItem" component={AddShoppingItem}/>
                        <Stack.Screen name="EditShoppingItem" component={EditShoppingItem}/>

                        <Stack.Screen name="PhotoAlbums" component={PhotoAlbums}/>
                        <Stack.Screen name="PhotoAlbumView" component={PhotoAlbumView}/>
                        <Stack.Screen name="AddPhotoAlbum" component={AddPhotoAlbum}/>
                        <Stack.Screen name="EditPhotoAlbum" component={EditPhotoAlbum}/>

                        <Stack.Screen name="LocalGuide" component={LocalGuide}/>
                        <Stack.Screen name="LocalGuideDetail" component={LocalGuideDetail}/>
                        <Stack.Screen name="AddLocalGuide" component={AddLocalGuide}/>
                        <Stack.Screen name="EditLocalGuide" component={EditLocalGuide}/>

                        <Stack.Screen name="BlogDetail" component={BlogDetail}/>
                        <Stack.Screen name="AddBlog" component={AddBlog}/>
                        <Stack.Screen name="EditBlog" component={EditBlog}/>

                        <Stack.Screen name="GuestBook" component={GuestBook}/>
                        <Stack.Screen name="GuestBookReview" component={GuestBookReview}/>

                        <Stack.Screen name="BulletinBoard" component={BulletinBoard}/>
                        <Stack.Screen name="PlanAndPricingScreen" component={PlanAndPricingScreen}/>
                        <Stack.Screen name="Profile" component={Profile}/>
                        <Stack.Screen name="Notifications" component={Notifications}/>
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Calendar" component={CalendarScreen}/>
                        <Stack.Screen name="VacationApproval" component={VacationApproval}/>
                        {/*<Stack.Screen name="PlanAndPriceForSubscribedUser" component={PlanAndPrice}/>*/}
                        {/*<Stack.Screen name="PayPalWebViewForSubscribedUser" component={PayPalWebView}/>*/}
                        {/*<Stack.Screen name="PlanAndPrice" component={PlanAndPrice}/>*/}
                        {/*<Stack.Screen name="PayPalWebView" component={PayPalWebView}/>*/}
                        <Stack.Screen name="RequestToHouse" component={RequestToHouse}/>

                        {activeAccount?.platform?.toLowerCase() === 'paypal' || Platform.OS === 'android' ? (
                            <Stack.Screen name="PayPalSubscription" component={PayPalSubscription} />
                        ) : (
                            <Stack.Screen name="Subscription" component={Subscription} />
                        )}

                        <Stack.Screen name="RequestToVacation" component={RequestToVacation}/>
                        <Stack.Screen name="AddRoom" component={AddRoom}/>
                        <Stack.Screen name="ScheduleVacation" component={ScheduleVacation}/>
                        <Stack.Screen name="ScheduleTask" component={ScheduleTask}/>

                        <Stack.Screen name="FoodShopping" component={FoodShopping}/>
                        <Stack.Screen name="AddFoodItem" component={AddFoodItem}/>
                        <Stack.Screen name="EditFoodItem" component={EditFoodItem}/>
                        <Stack.Screen name="AddShoppingItem" component={AddShoppingItem}/>
                        <Stack.Screen name="EditShoppingItem" component={EditShoppingItem}/>

                        <Stack.Screen name="PhotoAlbums" component={PhotoAlbums}/>
                        <Stack.Screen name="PhotoAlbumView" component={PhotoAlbumView}/>
                        <Stack.Screen name="AddPhotoAlbum" component={AddPhotoAlbum}/>
                        <Stack.Screen name="EditPhotoAlbum" component={EditPhotoAlbum}/>

                        <Stack.Screen name="LocalGuide" component={LocalGuide}/>
                        <Stack.Screen name="LocalGuideDetail" component={LocalGuideDetail}/>
                        <Stack.Screen name="AddLocalGuide" component={AddLocalGuide}/>
                        <Stack.Screen name="EditLocalGuide" component={EditLocalGuide}/>

                        <Stack.Screen name="Blogs" component={Blogs}/>
                        <Stack.Screen name="BlogDetail" component={BlogDetail}/>
                        <Stack.Screen name="AddBlog" component={AddBlog}/>
                        <Stack.Screen name="EditBlog" component={EditBlog}/>

                        <Stack.Screen name="GuestBook" component={GuestBook}/>
                        <Stack.Screen name="GuestBookReview" component={GuestBookReview}/>

                        <Stack.Screen name="BulletinBoard" component={BulletinBoard}/>
                        <Stack.Screen name="PlanAndPricingScreen" component={PlanAndPricingScreen}/>
                        <Stack.Screen name="Profile" component={Profile}/>
                        <Stack.Screen name="Notifications" component={Notifications}/>
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default Navigation;
