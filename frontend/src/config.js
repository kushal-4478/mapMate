const config = {
    apiUrl: process.env.REACT_APP_API_URL || (
        process.env.NODE_ENV === 'production'
            ? ''
            : 'http://localhost:5000'
    ),
    appName: 'MeetPoint Pro',
    locationPollingInterval: 30000,
    googleMaps: {
        apiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '',
        defaultZoom: 13,
        mapHeight: 420
    }
};

export default config;
