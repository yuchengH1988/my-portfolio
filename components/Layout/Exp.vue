<script setup>
const getImageUrl = async (path) => {
  try {
    return await useAsset(`company/${path}`)
  } catch (error) {
    console.error(`Error loading image: ${path}`, error)
    return ''
  }
}

const { content: siteContent } = useSiteI18n()
const experienceContent = computed(() => siteContent.value.experience)
const uiContent = computed(() => siteContent.value.ui)
const iconEntries = await Promise.all(
  experienceContent.value.items.map(async item => [item.icon, await getImageUrl(item.icon)])
)
const iconUrls = Object.fromEntries(iconEntries)
const parseDateLine = (value) => {
  const matched = String(value).match(/^(\d+)\s*年\s*(\d+)\s*月$/)
  if (!matched) { return { text: value } }
  return { text: value, year: matched[1], month: matched[2] }
}

const splitDate = (date) => {
  const [start, end = ''] = String(date).split(/\s*[–—－-]\s*/)
  const lines = [end, start].filter(Boolean).map(parseDateLine)
  return { dateLines: lines }
}

const experiences = computed(() => experienceContent.value.items.map(item => ({
  ...item,
  icon: iconUrls[item.icon] || '',
  ...splitDate(item.date)
})))
const { $ScrollTrigger } = useNuxtApp()

onMounted(() => {
  nextTick(() => {
    requestAnimationFrame(() => {
      $ScrollTrigger.refresh()
    })
  })
})

</script>
<template>
  <section id="exp" class="w-screen overflow-x-clip text-white">
    <div class="set w-full pt-10 text-bgc/90">
      <h2 data-fade="up" class="text-display-1 uppercase">
        {{ experienceContent.title }}
      </h2>
      <div class="relative mx-auto mt-15 flex w-full flex-col items-center pb-[300px] pt-10 [perspective:1000px] md:mt-20 md:w-[85vw] lg:w-[70vw]">
        <div class="exp-timeline-axis absolute inset-y-0 left-8 w-[1px] bg-white md:left-[225px]">
          <div class="relative size-full">
            <div class="absolute bottom-0 h-[240px] w-[1px] origin-bottom rotate-45 bg-bgc"></div>
            <div class="absolute bottom-0 h-[240px] w-[1px] origin-bottom -rotate-45 bg-bgc"></div>
          </div>
        </div>
        <div
          v-for="(exp, index) in experiences"
          :key="index"
          class="relative w-full pb-24 pl-20 pt-0 md:py-5 md:pl-0"
        >
          <div class="flex flex-col md:flex-row md:items-center">
            <div class="relative w-[154px] self-start md:mr-30 md:w-44 md:self-center">
              <p data-fade="left" class="text-body-3 leading-snug md:text-right">
                <span
                  v-for="(line, lineIndex) in exp.dateLines"
                  :key="line.text"
                  class="block whitespace-nowrap"
                  :class="lineIndex === 1 && 'mt-1 text-bgc/55'"
                >
                  <span v-if="line.year" class="exp-date-zh">
                    <span>{{ line.year }}</span>
                    <span>年</span>
                    <span>{{ line.month }}</span>
                    <span>月</span>
                  </span>
                  <template v-else>{{ line.text }}</template>
                </span>
              </p>
              <div class="absolute left-[-68px] top-1/2 flex size-10 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-bgc md:left-[205px]">
                <img
                  :src="exp.icon"
                  :alt="`${exp.companyName} ${uiContent.companyLogo}`"
                  :class="[index === 0 || index === 3 ? 'size-[80%]' :'size-full']"
                />
              </div>
            </div>
            <p class="text-body-3 mt-3 w-fit bg-bgc/80 px-2 py-1 font-extra-bold text-black md:mt-0">
              {{ exp.companyName }}
            </p>
          </div>
          <div data-fade="right" class="flex w-full flex-col md:ml-[296px] md:w-[calc(100%-296px)]">
            <p class="text-body-2 mt-3">
              {{ exp.title }}
            </p>
            <ul class="text-body-3 mt-4 list-outside list-disc break-words pl-5 md:ml-5 md:pl-0">
              <li v-for="(point, index) in exp.points" :key="index">
                {{ point }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.exp-date-zh {
  display: grid;
  grid-template-columns: 4ch auto 2ch auto;
  column-gap: 0.3em;
  width: max-content;
  font-variant-numeric: tabular-nums;
}

.exp-date-zh > span:nth-child(odd) {
  text-align: right;
}

@media (min-width: 768px) {
  .exp-date-zh {
    margin-left: auto;
  }
}

.exp-timeline-axis {
  transform-origin: center center;
  transform-style: preserve-3d;
  animation: timeline-axis-rotate 5s linear infinite;
  will-change: transform;
}

@keyframes timeline-axis-rotate {
  from {
    transform: rotateY(0deg);
  }

  to {
    transform: rotateY(360deg);
  }
}
</style>
