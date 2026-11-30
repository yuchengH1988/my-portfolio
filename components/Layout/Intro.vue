<script setup>
import { useAllStore } from '~/store/all'

const { $gsap } = useNuxtApp()
const { content: siteContent, locale } = useSiteI18n()
const { isCursor } = storeToRefs(useAllStore())
const rightInfoRef = ref(null)
const leftInfoRef = ref(null)
const introTextChars = ref([])
const introRadiusTween = null
let introTextTween = null
let mm = null

const isZh = computed(() => locale.value === 'zh-TW')
const introContent = computed(() => siteContent.value.intro)

const CJK_CHAR = /[\u3400-\u9FFF\uF900-\uFAFF]/
const CJK_PUNCT = /^[，。、；：！？「」『』（）()《》〈〉【】…—～·]$/

const tokenize = (text, chinese) => {
  if (!chinese) {
    return text.split(/\s+/).filter(Boolean).map(word => ({
      chars: [...word],
      keep: true
    }))
  }

  const tokens = []
  let latin = ''
  const pushLatin = () => {
    if (!latin) { return }
    tokens.push({ chars: [...latin], keep: true })
    latin = ''
  }

  for (const char of text) {
    if (/\s/.test(char)) {
      pushLatin()
      if (chinese) { tokens.push({ chars: [' '], space: true }) }
      continue
    }
    if (CJK_PUNCT.test(char) && tokens.length) {
      pushLatin()
      tokens[tokens.length - 1].chars.push(char)
      continue
    }
    if (CJK_CHAR.test(char)) {
      pushLatin()
      tokens.push({ chars: [char], keep: false })
      continue
    }
    latin += char
  }
  pushLatin()
  return tokens
}

const introParagraphs = computed(() =>
  introContent.value.body
    .split(/\n+/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
    .map(paragraph => tokenize(paragraph, isZh.value))
)

const bindIntroText = async () => {
  mm?.revert()
  mm = null
  await nextTick()
  if (!rightInfoRef.value || !introTextChars.value.length) { return }

  mm = $gsap.matchMedia()
  mm.add('(min-width: 1024px)', () => {
    introTextTween = $gsap.fromTo(
      introTextChars.value,
      {
        yPercent: 110
      },
      {
        yPercent: 0,
        duration: 0.8,
        stagger: 0.02,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: rightInfoRef.value,
          start: 'top 50%',
          end: 'bottom bottom',
          scrub: true
        }
      }
    )

    return () => {
      introTextTween?.scrollTrigger?.kill()
      introTextTween?.kill()
      introTextTween = null
    }
  })
  mm.add('(max-width: 1023px)', () => {
    introTextTween = $gsap.fromTo(
      introTextChars.value,
      {
        yPercent: 110
      },
      {
        yPercent: 0,
        duration: 0.8,
        stagger: 0.02,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: leftInfoRef.value,
          start: 'top 50%',
          end: 'top top',
          scrub: true
        }
      }
    )

    return () => {
      introTextTween?.scrollTrigger?.kill()
      introTextTween?.kill()
      introTextTween = null
    }
  })
}

onMounted(() => {
  bindIntroText()
})

watch(locale, () => {
  bindIntroText()
})

onBeforeUpdate(() => {
  introTextChars.value = []
})

onBeforeUnmount(() => {
  mm?.revert()
  introRadiusTween?.scrollTrigger?.kill()
  introRadiusTween?.kill()
  introTextTween?.scrollTrigger?.kill()
  introTextTween?.kill()
})

const skills = computed(() => introContent.value.skills)
</script>

<template>
  <div id="intro" ref="introRef" class="w-screen bg-transparent">
    <div class="set grid w-full grid-cols-1 overflow-visible lg:grid-cols-2">
      <div ref="leftInfoRef" class="top-0 flex  flex-col justify-center py-30 pl-5 pr-10 sm:mt-0 lg:sticky lg:mb-0 lg:h-dvh lg:py-0 xl:pl-0">
        <span class="text-body-1 inline-block w-fit  bg-black px-2 uppercase text-white/80 xl:px-4 xl:py-0.5">
          {{ introContent.eyebrow }}
        </span>
        <h2 class="intro-title my-5 font-display uppercase text-white">
          {{ introContent.title }}
        </h2>
        <div class="text-body-2 text-black lg:w-4/5" :class="isZh && 'intro-body-zh'">
          <p
            v-for="(tokens, paragraphIndex) in introParagraphs"
            :key="paragraphIndex"
            class="intro-paragraph"
          >
            <span
              v-for="(token, tokenIndex) in tokens"
              :key="`${paragraphIndex}-${tokenIndex}`"
              class="align-bottom"
              :class="token.space ? 'inline' : ['inline-flex overflow-hidden', !isZh && token.keep && 'mr-[0.25em]']"
            >
              <span
                v-for="(char, charIndex) in token.chars"
                :key="`${char}-${paragraphIndex}-${tokenIndex}-${charIndex}`"
                class="inline-block overflow-hidden"
              >
                <span
                  :ref="el => { if (el) introTextChars.push(el) }"
                  class="inline-block will-change-transform"
                >{{ char }}</span>
              </span>
            </span>
          </p>
        </div>
      </div>
      <div
        class="overflow-y-auto overflow-x-hidden pb-20 pl-5 pt-0 lg:pb-40 lg:pl-10 lg:pt-30"
      >
        <div
          ref="rightInfoRef"
          class="mb-5 flex flex-col gap-5 uppercase lg:mb-0"
        >
          <h3
            data-fade="up"
            class="text-display-1 mb-2 duration-300 md:mb-8 lg:mb-0"
            :class="isCursor && 'hover:ml-10 hover:font-light'"
          >
            {{ introContent.skillsTitle }}
          </h3>
          <div
            v-for="({ title, list }, index) in skills"
            :key="index"
            class="flex flex-col"
          >
            <h4
              data-fade="left"
              class="text-display-3 mb-2 text-black/70 duration-300 hover:translate-x-10 hover:font-light lg:mb-1"
            >
              {{ title }}
            </h4>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1 lg:flex lg:flex-col lg:gap-0">
              <span
                v-for="(item, i) in list"
                :key="i"
                data-fade="right"
                class="sm:text-display-3 font-display text-sm/display/4 text-black/40 duration-300 lg:pl-14"
                :class="isCursor && 'hover:ml-10 hover:font-light'"
              >
                {{ item }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.intro-title {
  font-size: clamp(2rem, 6.6vw, 6.2rem);
  font-weight: 800;
}

@media (max-width: 1023px) {
  .intro-title {
    font-size: 44px;
  }
}

.intro-body-zh {
  font-family: 'Noto Sans TC', sans-serif;
  line-break: strict;
}

.intro-body-zh .intro-paragraph {
  line-height: 0;
}

.intro-body-zh .intro-paragraph > span {
  display: inline-block;
  height: 1.8em;
  line-height: 1.8;
  vertical-align: top;
}

.intro-paragraph + .intro-paragraph {
  margin-top: 1em;
}

.intro-body-zh .intro-paragraph + .intro-paragraph {
  margin-top: 1.8em;
}
</style>
