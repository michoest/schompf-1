<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore, useSessionStore, useDataStore } from '@/stores'
import { useLiveStore } from '@/stores/live'
import { setUnauthorizedHandler } from '@/services/api'

const isDevInstance = import.meta.env.VITE_APP_NAME === 'Schompf Dev'
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const session = useSessionStore()
const data = useDataStore()
const live = useLiveStore()

const windowWidth = ref(window.innerWidth)
const isMobile = computed(() => windowWidth.value < 960)

const mainNav = [
  { title: 'Planen', icon: 'mdi-calendar-week', to: '/plan' },
  { title: 'Einkaufen', icon: 'mdi-cart-outline', to: '/einkauf' },
  { title: 'Kochen', icon: 'mdi-pot-steam-outline', to: '/kochen' },
]
const adminNav = [
  { title: 'Gerichte', icon: 'mdi-book-open-variant', to: '/verwaltung/gerichte' },
  { title: 'Produkte', icon: 'mdi-food-apple-outline', to: '/verwaltung/produkte' },
  { title: 'Läden & Warengruppen', icon: 'mdi-store-outline', to: '/verwaltung/laeden' },
]

const title = computed(() => route.meta?.title || 'Schompf')
const showChrome = computed(() => !route.meta?.public)

function onResize() { windowWidth.value = window.innerWidth }
function onVisibility() { if (document.visibilityState === 'visible' && session.loggedIn) live.resume() }

async function startSession() {
  try {
    await Promise.all([session.load(), data.load()])
    live.start()
  } catch (e) {
    if (e.status !== 401) appStore.showError(e, 'Server nicht erreichbar')
  }
}

setUnauthorizedHandler(() => {
  live.stop()
  session.logout()
  if (route.name !== 'login') router.push({ name: 'login', query: { next: route.fullPath } })
})

watch(() => session.loggedIn, loggedIn => { if (loggedIn) startSession() })

onMounted(() => {
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibility)
  if (session.loggedIn) startSession()
})
onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibility)
  live.stop()
})
</script>

<template>
  <v-app>
    <div class="safe-area-bg" />

    <v-app-bar v-if="showChrome" color="primary" elevation="0" density="comfortable" class="safe-area-top app-bar-gradient">
      <template #prepend>
        <v-btn v-if="route.meta?.back" icon="mdi-arrow-left" @click="router.back()" />
        <v-icon v-else icon="mdi-chef-hat" class="ml-3" />
      </template>
      <v-app-bar-title>
        {{ title }}
        <v-chip v-if="isDevInstance" size="x-small" variant="flat" color="orange-darken-2" class="ml-2 font-weight-bold">DEV</v-chip>
      </v-app-bar-title>
      <template #append>
        <v-btn v-if="route.name !== 'einstellungen'" icon="mdi-cog-outline" to="/einstellungen" aria-label="Einstellungen" />
      </template>
    </v-app-bar>

    <v-navigation-drawer v-if="showChrome && !isMobile" permanent rail expand-on-hover color="surface">
      <v-list density="comfortable" nav>
        <v-list-item v-for="item in mainNav" :key="item.to" :to="item.to" :prepend-icon="item.icon" :title="item.title" color="primary" />
        <v-divider class="my-2" />
        <v-list-item v-for="item in adminNav" :key="item.to" :to="item.to" :prepend-icon="item.icon" :title="item.title" color="primary" />
        <v-divider class="my-2" />
        <v-list-item to="/einstellungen" prepend-icon="mdi-cog-outline" title="Einstellungen" color="primary" />
      </v-list>
    </v-navigation-drawer>

    <v-main class="app-background" :class="{ 'main-mobile': isMobile && showChrome }">
      <v-container fluid class="pa-3 page mx-auto" :class="{ 'container-mobile': isMobile && showChrome }">
        <router-view />
      </v-container>
    </v-main>

    <v-bottom-navigation v-if="showChrome && isMobile" grow color="primary" elevation="0" class="safe-area-bottom bottom-nav">
      <v-btn v-for="item in mainNav" :key="item.to" :to="item.to">
        <v-icon>{{ item.icon }}</v-icon>
        <span class="text-caption mt-1">{{ item.title }}</span>
      </v-btn>
    </v-bottom-navigation>


    <v-snackbar v-model="appStore.snackbar.show" :color="appStore.snackbar.color" :timeout="appStore.snackbar.timeout" location="top">
      {{ appStore.snackbar.message }}
      <template #actions>
        <v-btn v-if="appStore.snackbar.action" variant="text" class="font-weight-bold" @click="appStore.hideSnackbar(); appStore.snackbar.action.run()">{{ appStore.snackbar.action.label }}</v-btn>
        <v-btn v-else variant="text" @click="appStore.hideSnackbar()">OK</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<style>
.safe-area-bg {
  position: fixed; top: 0; left: 0; right: 0;
  height: var(--top-inset);
  background-color: #2563EB;
  background-image: linear-gradient(120deg, #2563EB 0%, #4F46E5 100%);
  z-index: 1000;
}
/* Safari (iOS 26) nimmt die Hintergrundfarbe der Leiste oben für die Statusleiste; ein Verlauf ohne Farbe ergibt einen hellen Schleier */
.app-bar-gradient { background-color: #2563EB !important; background-image: linear-gradient(120deg, #2563EB 0%, #4F46E5 100%) !important; }
.app-background { background: linear-gradient(180deg, #F4F7FE 0%, #ECF1FB 100%); min-height: 100vh; }
.bottom-nav { background: rgba(255, 255, 255, 0.92) !important; backdrop-filter: blur(12px); box-shadow: 0 -1px 0 rgba(15, 23, 42, 0.06) !important; }
.v-card { box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(37, 99, 235, 0.04) !important; }
/* Titel etwas unterhalb des weichen Rands von iOS (nur wo es eine Statusleiste gibt) */
:root { --top-inset: calc(env(safe-area-inset-top) * 1.2); }
.safe-area-top { padding-top: var(--top-inset) !important; }
/* Hinweise oben: unter der Titelzeile, nicht im Statusleisten-Bereich (Vuetify rechnet nur mit den 56 px der Leiste) */
.v-snackbar.v-snackbar--top { margin-top: calc(8px + var(--top-inset)); }
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom) !important;
  height: calc(56px + env(safe-area-inset-bottom)) !important;
}
.main-mobile { padding-top: calc(56px + var(--top-inset)) !important; }
.container-mobile { padding-bottom: calc(72px + env(safe-area-inset-bottom)) !important; }
.page { max-width: 900px; }
</style>
