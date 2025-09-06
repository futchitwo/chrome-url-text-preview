<template>
  <div class="container">
    <h1>URL Previewer</h1>
    <p>Paste a list of URLs from your tab group:</p>
    <textarea v-model="urlsText" placeholder="1. https://example.com
2. https://othersite.example.jp"></textarea>
    <button @click="fetchPreviews">Generate Preview</button>

    <div v-if="loading">Loading...</div>

    <div v-if="previews.length > 0" class="previews">
      <div v-for="(preview, index) in previews" :key="index" class="preview-card">
        <a :href="preview.url" target="_blank" rel="noopener noreferrer">
          <img v-if="preview.image" :src="preview.image" :alt="preview.title">
          <div class="preview-content">
            <h2>{{ preview.title }}</h2>
            <p>{{ preview.description }}</p>
            <div v-if="preview.twitterCard && preview.twitterCard.player">
                <iframe :src="preview.twitterCard.player" width="100%" height="300px" frameborder="0" allowfullscreen></iframe>
            </div>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { Preview } from '#shared/types';

const urlsText = ref('');
const previews = ref<Preview[]>([]);
const loading = ref(false);

const fetchPreviews = async () => {
  loading.value = true;
  previews.value = [];
  
  const urls = urlsText.value.split('\n').map(line => {
      // "1. "のような接頭辞を削除する
      const match = line.match(/\d+\.\s+(.*)/);
      return match?.[1] || line;
  }).filter(line => line.trim() !== '' && line.startsWith('http'));


  if (urls.length > 0) {
    try {
      const response = await $fetch<Preview[]>('/api/preview', {
        method: 'POST',
        body: { urls },
      });
      previews.value = response;

      // Save to localStorage
      localStorage.setItem('urlsText', urlsText.value);
      localStorage.setItem('previews', JSON.stringify(response));

    } catch (error) {
      console.error('Error fetching previews:', error);
    }
  }
  
  loading.value = false;
};

// Load from localStorage on component mount
onMounted(() => {
  const savedUrls = localStorage.getItem('urlsText');
  const savedPreviews = localStorage.getItem('previews');

  if (savedUrls) {
    urlsText.value = savedUrls;
  }
  if (savedPreviews) {
    previews.value = JSON.parse(savedPreviews);
  }
});
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: sans-serif;
}

textarea {
  width: 100%;
  height: 150px;
  margin-bottom: 10px;
}

button {
  padding: 10px 15px;
  border: none;
  background-color: #007bff;
  color: white;
  cursor: pointer;
  margin-bottom: 20px;
}

.previews {
  display: grid;
  grid-gap: 20px;
}

.preview-card {
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.preview-card:hover {
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.preview-card a {
    text-decoration: none;
    color: inherit;
    display: block;
}

.preview-card img {
  width: 100%;
  height: auto;
  max-height: 400px;
  object-fit: cover;
}

.preview-content {
  padding: 15px;
}

.preview-content h2 {
  margin-top: 0;
  font-size: 1.25em;
}

.preview-content p {
  margin-bottom: 0;
  color: #555;
}
</style>
