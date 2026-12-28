<script setup>
import { computed, ref } from 'vue'

/**
 * Auswahlfeld mit der eingebauten Auswahl des Geräts (iPhone: Drehrad) statt eines schwebenden Menüs.
 * Für Fenster und Bottom-Sheets: Vuetify-Menüs darüber verrutschen in Safari auf dem iPhone (Tippen traf den falschen Eintrag).
 * Gleiche Bedienung wie v-select: v-model, items, item-title, item-value, label, clearable, disabled, hint, hide-details, density.
 */
const props = defineProps({
  modelValue: { type: null, default: null },
  items: { type: Array, default: () => [] },
  itemTitle: { type: String, default: 'title' },
  itemValue: { type: String, default: 'value' },
  label: { type: String, default: undefined },
  clearable: Boolean,
  disabled: Boolean,
  hint: { type: String, default: undefined },
  persistentHint: Boolean,
  hideDetails: { type: [Boolean, String], default: false },
  density: { type: String, default: 'comfortable' },   // wie die übrigen Felder (plugins/vuetify.js)
  placeholder: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const options = computed(() => props.items.map(item => item !== null && typeof item === 'object'
  ? { title: item[props.itemTitle], value: item[props.itemValue] }
  : { title: String(item), value: item }))
const index = computed(() => options.value.findIndex(o => o.value === props.modelValue))
const hasValue = computed(() => index.value >= 0)
const focused = ref(false)

function onChange(e) {
  const i = Number(e.target.value)
  emit('update:modelValue', i >= 0 ? options.value[i].value : null)
}
</script>

<template>
  <v-input :disabled="disabled" :hint="hint" :persistent-hint="persistentHint" :hide-details="hideDetails" :density="density" class="native-select">
    <v-field variant="solo-filled" flat rounded="lg" :label="label" :active="hasValue || focused" :dirty="hasValue" :focused="focused" :disabled="disabled"
      :clearable="clearable && hasValue" append-inner-icon="mdi-menu-down" @click:clear="emit('update:modelValue', null)">
      <template #default="{ props: fieldProps }">
        <select v-bind="fieldProps" :value="String(index)" :disabled="disabled" @change="onChange" @focus="focused = true" @blur="focused = false">
          <option value="-1" :disabled="!clearable">{{ placeholder }}</option>
          <option v-for="(o, i) in options" :key="i" :value="String(i)">{{ o.title }}</option>
        </select>
      </template>
    </v-field>
  </v-input>
</template>

<style scoped>
select {
  appearance: none; -webkit-appearance: none; background: transparent; border: 0; outline: none;
  width: 100%; font: inherit; font-size: 16px; color: inherit; cursor: pointer;
  text-overflow: ellipsis;
}
/* ohne Wert: Text unsichtbar, damit das Label im Feld steht wie bei v-select */
.native-select :deep(.v-field:not(.v-field--dirty)) select { color: transparent; }
</style>
