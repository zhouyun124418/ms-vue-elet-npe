<template>
  <div ref="crystal-index" class="crystal-index" @mouseenter.prevent="eventMouseEnter" @mousemove.stop.prevent="eventMouseOver" @mouseleave.prevent="eventMouseLeave">
    <template v-if="isHide">
      <div class="crystal-index-hor-line" v-if="type !== 2" :style="{ top: topDistance + 'px' }"></div>
      <div class="crystal-index-ver-line" v-if="type !== 2" :style="{ left: leftDistance + 'px' }"></div>
      <div class="crystal-index-ver-point" v-if="type !== 2" :style="{ top: topDistance - 6 + 'px', left: leftDistance - 6 + 'px' }"></div>
      <div class="crystal-index-eraser" v-if="type === 2" :style="{ transform: 'translate(' + (leftDistance - 9) + 'px,' + (topDistance - 9) + 'px)' }">
        <i class="iconfont icon_op-eraser-F"></i>
      </div>
    </template>
    <img crossorigin="anonymous" class="crystal-index-bg" :src="imageurl" />
    <canvas ref="canvas" id="canvas" :width="canvasWidth" :height="canvasHeight"></canvas>
    <canvas v-show="isShow" ref="canvasOne" id="canvasOne" :width="canvasWidth" :height="canvasHeight"></canvas>
  </div>
</template>

<script>
import emptyImgUrl from '@/assets/images/graphic_result/img_empty.svg'
export default {
  name: 'crystalIndex',
  props: {
    type: {
      type: Number,
      require: true,
      default: 0
    },
    imageurl: {
      type: String,
      require: true,
      default: ''
    }
  },
  components: {},
  data() {
    return {
      topDistance: 0,
      leftDistance: 0,
      canvas: null,
      canvasOne: null,
      canvasWidth: 0,
      canvasHeight: 0,
      pointArr: [],
      isHide: false,
      isDown: false,
      imageUrl: '',
      isShow: false
    }
  },
  mounted() {
    this.setCanvasInit()
  },
  methods: {
    setCanvasInit() {
      const elemnt = this.$refs['crystal-index']
      this.canvasWidth = elemnt.clientWidth
      this.canvasHeight = elemnt.clientHeight

      this.canvasElement = this.$refs.canvas
      this.canvas = this.canvasElement.getContext('2d')
      this.canvasElement.onmousedown = e => this.leftCanvasClick(e)
    },

    setImageBase64(base64) {
      const image = new Image()
      image.onload = () => {
        const old_width = image.width
        const old_height = image.height
        this.canvas.drawImage(image, 0, 0, old_width, old_height, (this.canvasWidth - old_width) / 2, (this.canvasHeight - old_height) / 2, old_width, old_height)
      }
      image.crossOrigin = 'anonymous'
      image.src = base64
    },

    setImageShow(url) {
      const image = new Image()
      image.onload = () => {
        const old_width = image.width
        const old_height = image.height
        this.canvas.drawImage(image, 0, 0, old_width, old_height, (this.canvasWidth - old_width) / 2, (this.canvasHeight - old_height) / 2, old_width, old_height)
      }
      image.crossOrigin = 'anonymous'
      image.src = url + '?v=' + Math.random()
    },
    leftCanvasClick(e) {
      if (this.type === 1) {
        this.pointArr.push({
          xD: (this.canvasWidth / 2).toFixed(2) - e.offsetX,
          yD: (this.canvasHeight / 2).toFixed(2) - e.offsetY
        })
        this.drawPoint()
      } else if (this.type === 2) {
        this.isDown = true
        this.filterPoint(e)
        this.canvasElement.onmousemove = event => {
          if (this.isDown) {
            this.filterPoint(event)
          }
        }
        this.canvasElement.onmouseup = () => {
          this.isDown = false
          this.canvasElement.onmousemove = null
        }
      }
    },
    filterPoint(e) {
      const point = { x: e.offsetX, y: e.offsetY }
      this.canvas.clearRect(point.x - 9, point.y - 9, 18, 18)
    },
    drawPoint() {
      let x = 0,
        y = 0,
        e = this.pointArr[this.pointArr.length - 1]
      x = e.xD > 0 ? (this.canvasWidth / 2).toFixed(2) - e.xD : parseFloat((this.canvasWidth / 2).toFixed(2)) + Math.abs(e.xD)
      y = e.yD > 0 ? (this.canvasHeight / 2).toFixed(2) - e.yD : parseFloat((this.canvasHeight / 2).toFixed(2)) + Math.abs(e.yD)
      this.canvas.fillStyle = '#000'
      this.canvas.beginPath()
      this.canvas.arc(x, y, 2, 0, 360)
      this.canvas.fill()
      this.canvas.closePath()
    },
    setCanvasClear() {
      this.canvas.clearRect(0, 0, this.canvasWidth, this.canvasHeight)
    },
    setCanvasOneClear() {
      this.canvasOne.clearRect(0, 0, this.canvasWidth, this.canvasHeight)
      return this.getImageCanvasOne()
    },
    async getCanvasImage() {
      this.isShow = true
      this.$forceUpdate()
      this.canvasOneElement = this.$refs.canvasOne
      this.canvasOne = this.canvasOneElement.getContext('2d')
      return Promise.all([this.getEmptyCanvas(), this.getMergeCanvas()]).finally(() => {
        this.canvasOne.clearRect(0, 0, this.canvasWidth, this.canvasHeight)
        this.isShow = false
        this.canvasOne = null
      })
    },
    getEmptyCanvas() {
      return new Promise(resolve => {
        const image = new Image()
        // 以前代码
        image.onload = () => {
          const old_width = image.width
          const old_height = image.height
          this.canvas.drawImage(image, 0, 0, old_width, old_height, (this.canvasWidth - old_width) / 2, (this.canvasHeight - old_height) / 2, old_width, old_height)
          this.imageUrl = this.$refs.canvas.toDataURL('image/png', 1)
          resolve(this.imageUrl)
        }
        image.src = emptyImgUrl
      })
    },
    async getMergeCanvas() {
      const res = await this.setCanvasOneClear()
      const res1 = await this.getEmptyCanvas()
      return new Promise(resolve => {
        const image = new Image()
        image.onload = () => {
          const old_width = image.width
          const old_height = image.height
          this.canvasOne.drawImage(image, 0, 0, old_width, old_height, (this.canvasWidth - old_width) / 2, (this.canvasHeight - old_height) / 2, old_width, old_height)
          this.imageUrl = this.$refs.canvasOne.toDataURL('image/png', 1)
          resolve(this.imageUrl)
        }
        image.crossOrigin = 'anonymous'
        image.src = res1
      })
    },
    getImageCanvasOne() {
      return new Promise(resolve => {
        const image = new Image()
        // 以前代码
        image.onload = () => {
          const old_width = image.width
          const old_height = image.height
          this.canvasOne.drawImage(image, 0, 0, old_width, old_height, (this.canvasWidth - old_width) / 2, (this.canvasHeight - old_height) / 2, old_width, old_height)
          // this.imageUrl = this.$refs.canvasOne.toDataURL('image/png', 1)
          // resolve(this.imageUrl)
          resolve()
        }
        image.src = this.imageurl
      })
    },
    getPixelRatio(context) {
      const backingStore = context.backingStorePixelRatio || context.webkitBackingStorePixelRatio || context.mozBackingStorePixelRatio || context.msBackingStorePixelRatio || context.oBackingStorePixelRatio || context.backingStorePixelRatio || 1
      return (window.devicePixelRatio || 1) / backingStore
    },
    eventMouseOver(e) {
      this.leftDistance = e.offsetX
      this.topDistance = e.offsetY
    },
    eventMouseLeave() {
      this.topDistance = 0
      this.leftDistance = 0
      this.isHide = false
    },
    eventMouseEnter() {
      this.isHide = true
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.crystal-index {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: none;
  -webkit-user-drag: none;
}
.crystal-index-eraser {
  position: absolute;
  z-index: 3;
  width: 18px;
  height: 18px;
  line-height: 18px;
  text-align: center;
  pointer-events: none;
  background: #f6c284;
  border-radius: 50%;
}
.crystal-index-bg {
  position: absolute;
  top: 50%;
  left: 50%;
  user-select: none;
  transform: translate(-50%, -50%);
  -webkit-user-drag: none;
}
#canvas {
  position: absolute;
  z-index: 2;
  width: 100%;
  height: 100%;
  user-select: none;
  -webkit-user-drag: none;
}
.hide {
  display: none;
}
.crystal-index-hor-line {
  position: absolute;
  z-index: 3;
  width: 3000px;
  height: 1px;
  pointer-events: none;
  background: #ff404f;
}
.crystal-index-ver-line {
  position: absolute;
  z-index: 3;
  width: 1px;
  height: 3000px;
  pointer-events: none;
  background: #ff404f;
}
.crystal-index-ver-point {
  position: absolute;
  z-index: 4;
  width: 12px;
  height: 12px;
  pointer-events: none;
  border: 1px solid #ff404f;
  border-radius: 50%;
  &::after {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 4px;
    height: 4px;
    pointer-events: none;
    content: '';
    background: #ff404f;
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }
}
</style>
