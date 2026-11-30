<template>
  <el-dialog
    :model-value="visible"
    :title="$t('avatarCropTitle')"
    width="400"
    align-center
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="cropper-body">
      <div
        class="cropper-stage"
        ref="stageRef"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel.prevent="onWheel"
      >
        <canvas ref="previewCanvasRef" :width="VIEWPORT_SIZE" :height="VIEWPORT_SIZE" class="cropper-canvas"/>
        <div class="cropper-ring" aria-hidden="true"></div>
      </div>

      <div class="cropper-controls">
        <div class="zoom-row">
          <Icon icon="fluent:zoom-out-20-regular" width="16" height="16" class="zoom-icon"/>
          <el-slider
            v-model="zoom"
            :min="1"
            :max="3"
            :step="0.02"
            :show-tooltip="false"
            @input="onZoomChange"
          />
          <Icon icon="fluent:zoom-in-20-regular" width="16" height="16" class="zoom-icon"/>
        </div>
        <div class="webp-meta" v-if="webpBytes > 0">
          <span class="webp-badge">WebP</span>
          <span>{{ OUTPUT_SIZE }}×{{ OUTPUT_SIZE }}</span>
          <span class="meta-dot">·</span>
          <span>{{ formatSize(originalBytes) }} → {{ formatSize(webpBytes) }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="cropper-footer">
        <el-button @click="handleClose">{{ $t('cancel') }}</el-button>
        <el-button type="primary" :loading="submitting" :disabled="!ready" @click="confirmCrop">
          {{ $t('avatarSaveWebp') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'

const VIEWPORT_SIZE = 240
const OUTPUT_SIZE = 256
const MAX_WEBP_BYTES = 200 * 1024

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  file: {
    type: Object,
    default: null
  },
  submitting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'confirm'])
const { t } = useI18n()

const previewCanvasRef = ref(null)
const stageRef = ref(null)
const ready = ref(false)
const zoom = ref(1)
const offsetX = ref(0)
const offsetY = ref(0)
const originalBytes = ref(0)
const webpBytes = ref(0)

let loadedImg = null
let baseScale = 1
let dragging = false
let dragStartX = 0
let dragStartY = 0
let dragOriginX = 0
let dragOriginY = 0
let latestWebpDataUrl = ''
let sizeTimer = null

function formatSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function estimateBase64Bytes(dataUrl) {
  const base64 = dataUrl.split(',')[1] || ''
  return Math.floor((base64.length * 3) / 4)
}

function clampOffsets() {
  if (!loadedImg) return
  const drawW = loadedImg.naturalWidth * baseScale * zoom.value
  const drawH = loadedImg.naturalHeight * baseScale * zoom.value
  const maxX = Math.max(0, (drawW - VIEWPORT_SIZE) / 2)
  const maxY = Math.max(0, (drawH - VIEWPORT_SIZE) / 2)
  offsetX.value = Math.min(maxX, Math.max(-maxX, offsetX.value))
  offsetY.value = Math.min(maxY, Math.max(-maxY, offsetY.value))
}

function drawPreview() {
  const canvas = previewCanvasRef.value
  if (!canvas || !loadedImg) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, VIEWPORT_SIZE, VIEWPORT_SIZE)

  const drawW = loadedImg.naturalWidth * baseScale * zoom.value
  const drawH = loadedImg.naturalHeight * baseScale * zoom.value
  const dx = (VIEWPORT_SIZE - drawW) / 2 + offsetX.value
  const dy = (VIEWPORT_SIZE - drawH) / 2 + offsetY.value

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(loadedImg, dx, dy, drawW, drawH)
}

function exportWebp() {
  if (!loadedImg) return ''
  const out = document.createElement('canvas')
  out.width = OUTPUT_SIZE
  out.height = OUTPUT_SIZE
  const ctx = out.getContext('2d')

  const ratio = OUTPUT_SIZE / VIEWPORT_SIZE
  const drawW = loadedImg.naturalWidth * baseScale * zoom.value * ratio
  const drawH = loadedImg.naturalHeight * baseScale * zoom.value * ratio
  const dx = (OUTPUT_SIZE - drawW) / 2 + offsetX.value * ratio
  const dy = (OUTPUT_SIZE - drawH) / 2 + offsetY.value * ratio

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(loadedImg, dx, dy, drawW, drawH)

  const qualities = [0.85, 0.78, 0.7, 0.6, 0.5]
  let dataUrl = ''
  for (const q of qualities) {
    dataUrl = out.toDataURL('image/webp', q)
    if (!dataUrl.startsWith('data:image/webp;base64,')) {
      throw new Error('WEBP_UNSUPPORTED')
    }
    if (estimateBase64Bytes(dataUrl) <= MAX_WEBP_BYTES) {
      break
    }
  }
  latestWebpDataUrl = dataUrl
  webpBytes.value = estimateBase64Bytes(dataUrl)
  return dataUrl
}

function scheduleEstimate() {
  clearTimeout(sizeTimer)
  sizeTimer = setTimeout(() => {
    try {
      exportWebp()
    } catch {}
  }, 120)
}

function loadFile(file) {
  ready.value = false
  webpBytes.value = 0
  latestWebpDataUrl = ''
  originalBytes.value = file?.size || 0
  if (!file) return

  const reader = new FileReader()
  reader.onerror = () => {
    ElMessage({ message: t('avatarUploadFail'), type: 'error', plain: true })
    handleClose()
  }
  reader.onload = () => {
    const img = new Image()
    img.onerror = () => {
      ElMessage({ message: t('avatarUploadFail'), type: 'error', plain: true })
      handleClose()
    }
    img.onload = async () => {
      loadedImg = img
      const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height)
      baseScale = VIEWPORT_SIZE / minSide
      zoom.value = 1
      offsetX.value = 0
      offsetY.value = 0
      ready.value = true
      await nextTick()
      clampOffsets()
      drawPreview()
      try {
        exportWebp()
      } catch {
        ElMessage({ message: t('avatarWebpUnsupported'), type: 'error', plain: true })
        handleClose()
      }
    }
    img.src = reader.result
  }
  reader.readAsDataURL(file)
}

watch(() => [props.visible, props.file], ([vis, file]) => {
  if (vis && file) {
    loadFile(file)
  }
})

function onZoomChange() {
  clampOffsets()
  drawPreview()
  scheduleEstimate()
}

function onWheel(e) {
  if (!ready.value) return
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  zoom.value = Math.min(3, Math.max(1, Number((zoom.value + delta).toFixed(2))))
  onZoomChange()
}

function onPointerDown(e) {
  if (!ready.value) return
  dragging = true
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragOriginX = offsetX.value
  dragOriginY = offsetY.value
  stageRef.value?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e) {
  if (!dragging) return
  offsetX.value = dragOriginX + (e.clientX - dragStartX)
  offsetY.value = dragOriginY + (e.clientY - dragStartY)
  clampOffsets()
  drawPreview()
}

function onPointerUp(e) {
  if (!dragging) return
  dragging = false
  stageRef.value?.releasePointerCapture?.(e.pointerId)
  scheduleEstimate()
}

function confirmCrop() {
  if (!ready.value || props.submitting) return
  try {
    const dataUrl = exportWebp()
    emit('confirm', dataUrl)
  } catch {
    ElMessage({ message: t('avatarWebpUnsupported'), type: 'error', plain: true })
  }
}

function handleClose() {
  if (props.submitting) return
  emit('update:visible', false)
}
</script>

<style scoped lang="scss">
.cropper-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.cropper-stage {
  position: relative;
  width: 240px;
  height: 240px;
  border-radius: 16px;
  overflow: hidden;
  background: repeating-conic-gradient(rgba(148, 163, 184, 0.16) 0% 25%, transparent 0% 50%) 50% / 16px 16px;
  cursor: grab;
  touch-action: none;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
}

.cropper-canvas {
  display: block;
  width: 240px;
  height: 240px;
}

.cropper-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 999px rgba(15, 23, 42, 0.45);
  border: 2px solid rgba(255, 255, 255, 0.92);
  pointer-events: none;
}

.cropper-controls {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.zoom-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 6px;
}

.zoom-icon {
  color: var(--secondary-text-color);
  flex-shrink: 0;
}

.webp-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: var(--secondary-text-color);
}

.webp-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 5px;
  font-weight: 700;
  font-size: 11px;
  color: var(--el-color-primary);
  background: rgba(37, 99, 235, 0.12);
}

.meta-dot {
  opacity: 0.6;
}

.cropper-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
