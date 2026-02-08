require('dotenv').config();
const express = require('express');
const cors = require('cors');
const SpotifyWebApi = require('spotify-web-api-node');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize Spotify API client
const spotifyApi = new SpotifyWebApi({
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET
});

// Function to retrieve an access token
async function getAccessToken() {
    try {
        const data = await spotifyApi.clientCredentialsGrant();
        console.log('The access token expires in ' + data.body['expires_in']);
        console.log('The access token is ' + data.body['access_token']);
        
        // Save the access token so that it's used in future calls
        spotifyApi.setAccessToken(data.body['access_token']);
    } catch (err) {
        console.log('Something went wrong when retrieving an access token', err);
    }
}

// Initial token retrieval
getAccessToken();

// Refresh token periodically (slightly before expiration, e.g., every 50 minutes)
setInterval(getAccessToken, 50 * 60 * 1000); 

// Endpoint to get playlist tracks
app.get('/api/playlist/:id', async (req, res) => {
    const playlistId = req.params.id;
    
    try {
        // Get tracks from the playlist
        // We need to handle pagination if the playlist is long, 
        // but for a first version let's get the first 100 tracks.
        const data = await spotifyApi.getPlaylistTracks(playlistId, {
            offset: 0,
            limit: 100,
            fields: 'items(track(name,artists(name),album(images)))'
        });

        const tracks = data.body.items.map(item => {
            const track = item.track;
            // Handle cases where track might be null (e.g. unavailable tracks)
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
});
