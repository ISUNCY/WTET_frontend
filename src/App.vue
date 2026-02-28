<script setup lang="ts">
import { NMessageProvider, NConfigProvider, NDialogProvider } from 'naive-ui';
import { zhCN, dateZhCN } from 'naive-ui'
const themeOverrides = {
  common: {
    primaryColor: '#B45F3A',           // 主色
    primaryColorHover: '#C46F4A',
    primaryColorPressed: '#9F4F2A',
    primaryColorSuppl: '#B45F3A',
    errorColorHover: '#C46F4A',
    errorColorPressed: '#9F4F2A',
    errorColorSuppl: '#B45F3A',
    borderRadius: '30px',
    fontSize: '14px',
  },
  Button: {
    textColor: '#FFFFFF',
    textColorHover: '#FFFFFF',
    textColorPressed: '#FFFFFF',
    textColorFocus: '#FFFFFF',
    color: '#B45F3A',
    colorHover: '#C46F4A',
    colorPressed: '#9F4F2A',
    colorFocus: '#B45F3A',
    border: 'none',
    borderHover: 'none',
    borderPressed: 'none',
    borderFocus: 'none',
    boxShadow: '0 8px 16px rgba(180, 95, 58, 0.25)',
    boxShadowHover: '0 12px 20px rgba(180, 95, 58, 0.35)',
    boxShadowPressed: '0 5px 12px rgba(180, 95, 58, 0.3)',
    textColorText: '#B45F3A',
    textColorTextHover: '#C46F4A',
    textColorTextPressed: '#9F4F2A',
  },
  Input: {
    border: '2px solid rgba(180, 95, 58, 0.15)',
    borderHover: '2px solid rgba(180, 95, 58, 0.4)',
    borderFocus: '2px solid #B45F3A',
    borderRadius: '30px',
    color: 'rgba(255, 250, 240, 0.9)',
  },
  Tag: {
    color: '#fce8e0',
    textColor: '#B45F3A',
    borderRadius: '30px',
  },
}
</script>

<template>
  <NDialogProvider>
  <NConfigProvider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN">
    <NMessageProvider>
      <router-view />
    </NMessageProvider>
  </NConfigProvider>
  </NDialogProvider>
</template>

<style scoped></style>
