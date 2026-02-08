<template>
  <div class="min-h-screen bg-gray-100 p-4 font-sans text-gray-800">
    <header class="mb-8 text-center">
      <h1 class="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-blue-500">
        🎵 Bingo Musical 🎵
      </h1>
      <p class="text-gray-600 mt-2">Genera cartons de bingo a partir de qualsevol playlist pública de Spotify!</p>
    </header>

    <main class="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6">
      
      <!-- Playlist Input Section -->
      <section class="mb-6 space-y-4">
        <div>
          <label for="playlistUrl" class="block text-sm font-medium text-gray-700 mb-1">Enllaç de la Playlist (Spotify)</label>
          <div class="flex flex-col sm:flex-row gap-2">
            <input 
              v-model="playlistUrl" 
              id="playlistUrl" 
              type="text" 
              placeholder="https://open.spotify.com/playlist/..." 
              class="flex-1 rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border"
              :disabled="loading"
            />
            <button 
              @click="fetchPlaylist" 
              :disabled="!playlistUrl || loading"
              class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors shadow-md flex items-center justify-center min-w-[150px]"
            >
              <span v-if="loading" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
              {{ loading ? 'Carregant...' : 'Carregar Playlist' }}
            </button>
          </div>
          <p v-if="error" class="text-red-500 text-sm mt-1 font-bold">{{ error }}</p>
          <p class="text-xs text-gray-500 mt-2 flex items-center gap-1">
            ℹ️ Assegura't que la playlist és <strong>Pública</strong> a Spotify.
          </p>
        </div>
      </section>

      <!-- Grid Settings -->
      <div v-if="tracks.length > 0" class="border-t pt-4">
        
        <div class="flex items-center gap-4 mb-4 bg-green-50 p-3 rounded-lg border border-green-100">
             <div class="text-2xl">✅</div>
             <div>
                 <p class="font-bold text-green-800">Playlist carregada correctament!</p>
                 <p class="text-sm text-green-600">{{ tracks.length }} cançons disponibles.</p>
             </div>
        </div>

        <h2 class="text-lg font-semibold mb-3 text-gray-700">Configuració</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Mida del Cartó</label>
            <select v-model="gridSize" class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
              <option :value="3">3x3 (9 cançons)</option>
              <option :value="4">4x4 (16 cançons)</option>
              <option :value="5">5x5 (25 cançons)</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombre de Cartons</label>
            <input 
              v-model.number="numCards" 
              type="number" 
              min="1" 
              max="50" 
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
            />
          </div>
        </div>
        
        <div class="mt-4 flex flex-col sm:flex-row gap-3">
            <button 
            @click="generateCards" 
            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-md font-medium"
          >
            Generar Cartons
          </button>
            <button 
            v-if="generatedCards.length > 0"
            @click="downloadPDF" 
            class="flex-1 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors shadow-md font-medium flex items-center justify-center gap-2"
          >
            <span v-if="generatingPdf">Generant PDF...</span>
            <span v-else>Descarregar PDF 📄</span>
          </button>
        </div>
      </div>

      <!-- Preview Section -->
      <section v-if="generatedCards.length > 0" class="mt-8 border-t pt-6">
        <h3 class="text-xl font-bold mb-4 text-center text-gray-800">Vista prèvia (Primer Cartó)</h3>
        
        <div id="card-preview" class="bg-white border-4 border-black p-4 mx-auto max-w-sm rounded-none shadow-none" :style="{ width: '100%'}">
          <div class="text-center border-b-2 border-black pb-2 mb-2">
            <h2 class="text-2xl font-black uppercase tracking-wider">BINGO MUSICAL</h2>
            <p class="text-xs text-gray-500">Escolta i marca la cançó!</p>
          </div>
          
          <div 
            class="grid gap-1 border-2 border-black bg-black"
            :style="{ 
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
              gridTemplateRows: `repeat(${gridSize}, 1fr)`,
              aspectRatio: '1/1'
            }"
          >
            <div 
              v-for="(track, index) in generatedCards[0]" 
              :key="index"
              class="bg-white p-1 flex flex-col items-center justify-center text-center overflow-hidden relative group h-full w-full"
            >
              <!-- Song Info -->
              <div class="z-10 w-full h-full flex flex-col items-center justify-center p-1">
                  <img v-if="track.albumCover" :src="track.albumCover" class="w-full h-auto object-cover opacity-20 absolute top-0 left-0 bottom-0 right-0" />
                  <div class="relative z-20 bg-white/80 p-1 w-full h-full flex flex-col justify-center items-center">
                    <p class="font-bold text-[0.6rem] sm:text-xs leading-tight line-clamp-2">{{ track.name }}</p>
                    <p class="text-[0.5rem] sm:text-[0.6rem] text-gray-600 line-clamp-1">{{ track.artist }}</p>
                  </div>
              </div>
            </div>
          </div>
          
          <div class="mt-2 text-center">
            <p class="text-xs italic text-gray-400">#Bingomusical</p>
          </div>
        </div>
        
        <p class="text-center text-gray-500 mt-4 text-sm">Mostrant 1 de {{ generatedCards.length }} cartons generats.</p>
      </section>
      
      <!-- Hidden container for PDF generation -->
      <div v-show="false">
        <div id="pdf-container">
           <!-- Needs to be populated dynamically or handled via JS logic for multi-page -->
        </div>
      </div>

    </main>

    <footer class="mt-12 text-center text-gray-500 text-sm">
      <p>Creat amb ❤️ per a l'esplai</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const playlistUrl = ref('');
const tracks = ref([]);
const loading = ref(false);
const error = ref('');
const gridSize = ref(3); // Default 3x3
const numCards = ref(10);
const generatedCards = ref([]);
const generatingPdf = ref(false);

const backendUrl = 'http://localhost:3000';

const extractPlaylistId = (url) => {
  if (!url) return null;
  const match = url.match(/playlist\/([a-zA-Z0-9]+)/);
  if (match) return match[1];
  // Support raw ID if pasted
  return url.length > 10 && !url.includes('/') ? url : null;
};

const fetchPlaylist = async () => {
  const id = extractPlaylistId(playlistUrl.value);
  if (!id) {
    error.value = "URL de playlist no vàlida. Assegura't que és un enllaç de Spotify.";
    return;
  }

  loading.value = true;
  error.value = '';
  tracks.value = [];
  generatedCards.value = [];

  try {
    const response = await axios.get(`${backendUrl}/api/playlist/${id}`);
    tracks.value = response.data.tracks;
    if (tracks.value.length === 0) {
      error.value = "No s'han trobat cançons en aquesta playlist.";
    } else if (tracks.value.length < gridSize.value * gridSize.value) {
       error.value = `La playlist té poques cançons (${tracks.value.length}). Necessites almenys ${gridSize.value * gridSize.value} per a un bingo de ${gridSize.value}x${gridSize.value}.`;
    }
  } catch (err) {
    console.error(err);
    error.value = "Error al carregar la playlist. Comprova que el backend està funcionant i que la playlist és PÚBLICA.";
  } finally {
    loading.value = false;
  }
};

const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const generateCards = () => {
  const size = gridSize.value * gridSize.value;
  if (tracks.value.length < size) {
    alert(`Necessites almenys ${size} cançons!`);
    return;
  }

  generatedCards.value = [];
  
  for (let i = 0; i < numCards.value; i++) {
    const shuffled = shuffleArray(tracks.value);
    const cardTracks = shuffled.slice(0, size);
    generatedCards.value.push(cardTracks);
  }
};

const downloadPDF = async () => {
  generatingPdf.value = true;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  
  // Create a temporary container off-screen
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.top = '-9999px';
  container.style.width = '350px'; // Fixed width for consistent render
  document.body.appendChild(container);

  try {
    for (let i = 0; i < generatedCards.value.length; i++) {
      // Clear container
      container.innerHTML = '';
      
      const card = generatedCards.value[i];
      const gridCells = card.map(track => `
        <div style="
          background: white; 
          padding: 4px; 
          display: flex; 
          flex-direction: column; 
          align-items: center; 
          justify-content: center; 
          text-align: center; 
          overflow: hidden; 
          position: relative; 
          border: 1px solid #eee;
          height: 100%;
          width: 100%;
        ">
           <img src="${track.albumCover || ''}" crossorigin="anonymous" style="width: 100%; height: 100%; position: absolute; opacity: 0.15; object-fit: cover;" />
           <div style="position: relative; z-index: 10; background: rgba(255,255,255,0.8); padding: 2px; width: 100%;">
             <p style="font-weight: bold; font-size: 10px; line-height: 1.1; margin: 0; padding-bottom: 2px;">${track.name}</p>
             <p style="font-size: 8px; color: #555; margin: 0;">${track.artist}</p>
           </div>
        </div>
      `).join('');
      
      container.innerHTML = `
        <div style="background: white; border: 4px solid black; padding: 10px; font-family: sans-serif;">
          <div style="text-center; border-bottom: 2px solid black; padding-bottom: 5px; margin-bottom: 10px; text-align: center;">
            <h2 style="font-size: 20px; font-weight: 900; text-transform: uppercase;">BINGO MUSICAL</h2>
            <p style="font-size: 10px; color: #666;">Cartó #${i + 1}</p>
          </div>
          <div style="
            display: grid; 
            grid-template-columns: repeat(${gridSize.value}, 1fr); 
            grid-template-rows: repeat(${gridSize.value}, 1fr); 
            gap: 2px; 
            background: black; 
            border: 2px solid black;
            aspect-ratio: 1/1;
            width: 100%;
            height: 320px;
          ">
            ${gridCells}
          </div>
        </div>
      `;

      const canvas = await html2canvas(container, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      
      if (i > 0 && i % 2 === 0) pdf.addPage();
      
      const cardHeight = 130; 
      const cardWidth = 100;
      const x = (pdfWidth - cardWidth) / 2;
      const y = (i % 2 === 0) ? 15 : 160; 

      pdf.addImage(imgData, 'PNG', x, y, cardWidth, cardHeight);
    }
    
    pdf.save('bingo-musical-cartons.pdf');
  } catch (err) {
    console.error("Error generating PDF", err);
  } finally {
    document.body.removeChild(container);
    generatingPdf.value = false;
  }
};
</script>

<style>
/* Custom styles */
</style>
