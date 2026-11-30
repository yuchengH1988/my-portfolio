<script setup>
/**
 * 在 app.vue 中已有使用預設 <SEO />
 * 使用方式：在你希望有個別 SEO 的頁面使用
 * <SEO :title="seo?.title" :desc="seo?.desc" :image="seo?.thumb" url="seo?.url" />
 * 或是欄位 key 與 props name 一致，可以直接使用
 * <SEO v-bind="data.seo" />
 */
const config = useRuntimeConfig()
const { content: siteContent, locale } = useSiteI18n()
const props = defineProps({
  /**
   * 頁面標題
   * 若沒有提供，則使用 .env APP_TITLE
   */
  title: {
    type: String,
    default: ''
  },
  /**
   * 頁面描述
   * 若沒有提供，則使用 .env APP_DESC
   */
  desc: {
    type: String,
    default: ''
  },
  /**
   * 頁面 og 圖片
   * 若沒有提供，則使用 public/og_img.jpg
   */
  image: {
    type: [String, Boolean],
    default: ''
  },
  /**
   * 頁面 og 網址
   * 若沒有提供，則使用 config.public.APP_URL
   */
  url: {
    type: String,
    default: ''
  }
})

const BOX_CHARS = ['█', '▇', '▆', '▅', '▄', '▃', '▂', '▁', '▁', '▂', '▃', '▄', '▅', '▆', '▇', '█']
const FRAME_MS = 60
const STAGGER_MS = 200

const seoContent = computed(() => siteContent.value.seo)
const pageTitle = computed(() => props.title || seoContent.value.title || config.public.APP_TITLE)
const titleMotion = computed(() => seoContent.value.titleMotion || null)
const motionTitle = ref('')
let motionTimer = null
let motionStart = 0

const renderMotionTitle = (motion) => {
  const elapsed = Date.now() - motionStart
  const chars = Array.from({ length: motion.width }, (_, index) => {
    const frame = Math.floor((elapsed - index * STAGGER_MS) / FRAME_MS)
    const safeFrame = ((frame % BOX_CHARS.length) + BOX_CHARS.length) % BOX_CHARS.length
    return BOX_CHARS[safeFrame]
  })

  const gap = motion.gap ?? ' '
  return `${motion.lead}${gap}${chars.join('')}${gap}${motion.tail}`
}

const stopTitleMotion = () => {
  if (motionTimer) {
    window.clearInterval(motionTimer)
    motionTimer = null
  }
  motionTitle.value = ''
}

const startTitleMotion = () => {
  stopTitleMotion()
  const motion = titleMotion.value
  if (!import.meta.client || !motion?.lead || !motion?.tail || !motion?.width) { return }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return }

  motionStart = Date.now()
  const tick = () => {
    motionTitle.value = renderMotionTitle(motion)
  }

  tick()
  motionTimer = window.setInterval(tick, FRAME_MS)
}
const pageDescription = computed(() => props.desc || seoContent.value.description || config.public.APP_DESC)
const pageUrl = computed(() => props.url
  ? `${config.public.APP_URL}/${props.url}`
  : config.public.APP_URL
)
const pageImage = computed(() => props.image || `${config.public.APP_URL}/og_img.jpg`)

watch(titleMotion, () => {
  if (import.meta.client) { startTitleMotion() }
})

onMounted(() => {
  startTitleMotion()
})

onBeforeUnmount(() => {
  stopTitleMotion()
})

useSeoMeta({
  title: () => motionTitle.value || pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogSiteName: () => pageTitle.value,
  ogUrl: () => pageUrl.value,
  ogDescription: () => pageDescription.value,
  ogImage: () => pageImage.value,
  ogLocale: () => locale.value === 'zh-TW' ? 'zh_TW' : 'en_US',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => pageDescription.value,
  twitterImage: () => pageImage.value
})
</script>
