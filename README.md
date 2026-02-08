# 🎵 Bingo Musical

Una aplicació web "Mobile-First" per crear cartons de Bingo Musical a partir de playlists de Spotify. Ideal per a esplais i agrupaments!

## Requisits

- Node.js instal·lat
- Un compte de Spotify (no cal Premium) per obtenir credencials de desenvolupador.

## Configuració Inicial

1.  **Backend (.env)**:
    - Vés a la carpeta `backend` i crea un fitxer anomenat `.env` (pots copiar `.env.example`).
    - Afegeix les teves credencials de Spotify (Client ID i Client Secret) que pots obtenir a [Spotify Developer Dashboard](https://developer.spotify.com/dashboard/).
    - El fitxer hauria de quedar així:
      ```
      SPOTIFY_CLIENT_ID=el_teu_client_id
      SPOTIFY_CLIENT_SECRET=el_teu_client_secret
      PORT=3000
      ```

2.  **Instal·lar dependències**:
    - Obre un terminal a l'arrel del projecte i executa:
      ```bash
      npm install
      cd backend && npm install
      cd ../frontend && npm install
      cd ..
      ```

## Executar l'Aplicació

Per engegar tant el servidor (backend) com la web (frontend) amb una sola comanda:

```bash
npm start
```

- El **Frontend** s'obrirà a: `http://localhost:5173`
- El **Backend** funcionarà a: `http://localhost:3000`

## Característiques

- **Mobile-First**: Disseny adaptat a mòbils.
- **Sense Spotify Premium**: Utilitza l'API pública de playlists.
- **Generador de PDF**: Descarrega els cartons llestos per imprimir.
- **Configurable**: Tria graelles de 3x3, 4x4 o 5x5.

## Tecnologies

- Vue.js + Vite + Tailwind CSS
- Node.js + Express
- Spotify Web API
- jsPDF & html2canvas
