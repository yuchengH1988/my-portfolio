<script setup>
const { content: siteContent } = useSiteI18n()
const uiContent = computed(() => siteContent.value.ui)
</script>

<template>
  <div class="space-y-1">
    <p>{{ uiContent.descriptionLabel }}</p>
    <slot></slot>
  </div>
</template>
