import React from 'react';
import { View, Button, StyleSheet } from 'react-native';

const PlanAndPricingScreen = ({ navigation }) => {
    // Function to navigate to the PayPal processing screen
    const handleSubscription = (plan, billed) => {
        // Navigate to PayPalScreen with the selected plan and billing period
        navigation.navigate('PayPalScreen', { plan, billed });
    };

    return (
        <View style={styles.container}>
            {/* Example button for premium yearly subscription */}
            <Button
                title="Subscribe to Premium Yearly"
                onPress={() => handleSubscription('premium', 'yearly')}
                color="#007bff" // Outline primary button color
            />
            {/* Add more buttons for other plans */}
            <Button
                title="Subscribe to Standard Monthly"
                onPress={() => handleSubscription('standard', 'monthly')}
                color="#28a745" // Custom color for the button
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
});

export default PlanAndPricingScreen;
