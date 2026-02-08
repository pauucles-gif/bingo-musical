require('dotenv').config();
const express = require('express');
const cors = require('cors');
const SpotifyWebApi = require('spotify-web-api-node');

const app = express();
const PORT = process.env.PORT || 3000;

// Allow requests from frontend
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Initialize Spotify API client
// NOTE: valid credentials are required in .env for this to work
const spotifyApi = new SpotifyWebApi({
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: 'http://localhost:3000/callback'
});



// Helper to check if credentials are set
const hasCredentials = () => {
    return process.env.SPOTIFY_CLIENT_ID &&
        process.env.SPOTIFY_CLIENT_SECRET &&
        process.env.SPOTIFY_CLIENT_ID !== 'your_client_id_here';
};

// Global access token for the app
let appAccessToken = null;
let tokenExpirationTime = 0;

async function getAppAccessToken() {
    if (appAccessToken && Date.now() < tokenExpirationTime) {
        return appAccessToken;
    }

    try {
        const data = await spotifyApi.clientCredentialsGrant();
        appAccessToken = data.body['access_token'];
        tokenExpirationTime = Date.now() + (data.body['expires_in'] * 1000) - 60000; // Log token validity, buffer 1 min

        console.log('New App Access Token retrieved.');
        spotifyApi.setAccessToken(appAccessToken);
        return appAccessToken;
    } catch (err) {
        console.error('Error retrieving App Access Token:', err);
        throw err;
    }
}

// Initial token retrieval
getAppAccessToken().catch(err => console.error("Failed to initialize token:", err));


// Endpoint to get playlist tracks (Public Playlists)
app.get('/api/playlist/:id', async (req, res) => {
    const playlistId = req.params.id;

    try {
        // Ensure we have a valid token
        await getAppAccessToken();

        const data = await spotifyApi.getPlaylistTracks(playlistId, {
            offset: 0,
            limit: 100,
            fields: 'items(track(name,artists(name),album(images)))'
        });

        const tracks = data.body.items.map(item => {
            const track = item.track;
            if (!track) return null;

            return {
                name: track.name,
                artist: track.artists.map(artist => artist.name).join(', '),
                albumCover: track.album.images.length > 0 ? track.album.images[0].url : null
            };
        }).filter(track => track !== null);

        res.json({ tracks });

    } catch (err) {
        console.error('Error fetching playlist:', err);
        res.status(500).json({ error: 'Failed to fetch playlist', details: err.message });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    if (!hasCredentials()) {
        console.warn('WARNING: SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET are not set in .env');
    } else {
        console.log('Spotify credentials found. App is ready.');
    }
});
