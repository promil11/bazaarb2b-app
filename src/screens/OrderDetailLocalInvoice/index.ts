import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: {
        flex: 1,             // Take up the full screen
        justifyContent: 'center',  // Center vertically
        alignItems: 'center',      // Center horizontally
    },
    loadingText: {
        marginTop: 10,       // Space between the spinner and text
        fontSize: 16,
        color: '#333',
    },
    scrollView: {
        flex: 1,
    },
    errorContainer: {
        margin: 20,
        padding: 20,
        backgroundColor: '', // Slightly lighter than the background for contrast
        borderRadius: 10,
        alignItems: 'center', // Center align items
        justifyContent: 'center', // Center align text vertically
    },
    errorMessage: {
        color: 'Black', // White text color for readability
        textAlign: 'center', // Center align text
        marginBottom: 20,
        fontSize: 20// Margin bottom for spacing before the button
    }
});

export default styles