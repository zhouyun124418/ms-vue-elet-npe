<template>
  <div class="ms-preview">
    <el-dialog :class="!fullscreen ? 'ms-preview-parent-dialog' : ''" custom-class="dialog-preview" title="" width="100%" @closed="dialogClosed()" :visible.sync="showPreview" :fullscreen="fullscreen" :modal="false">
      <div class="ms-preview-content">
        <div class="ms-preview-content-big-img">
          <div class="ms-preview-content-big-img-prev" @click="bigImgPrev()">
            <i class="el-icon-arrow-left ms-preview-content-big-img-prev-icon"></i>
          </div>
          <div :class="{ 'ms-preview-content-big-img-box': true }">
            <!-- @mouseenter.stop="bigImgMove($event)" @mouseleave.stop="bigImgNextLeave()" -->
            <!-- <embed v-if="ifPdfFile(imgUrl)" type="application/pdf" :src="imgUrl + '#scrollbar=0&toolbar=0&navpanes=0&statusbar=0'" controls="console" align="top" autostart="true" width="100%" height="100%" /> -->
            <img :class="{ 'ms-preview-img': true, double: one.isArray }" :src="one.url" :style="bigImgStyle" draggable="false" />
            <img :class="{ 'ms-preview-img': true, double: one.isArray }" v-if="one.isArray" :src="one.url1" :style="bigImgStyle" draggable="false" />
          </div>
          <div class="ms-preview-content-big-img-next" @click="bigImgNext()">
            <i class="el-icon-arrow-right ms-preview-content-big-img-next-icon"></i>
          </div>
        </div>
        <div class="ms-preview-content-operation">
          <div class="ms-preview-content-operation-item" :style="scale === 2 ? 'cursor: not-allowed !important;' : ''" @click="bigImgZoomIn()">
            <i class="el-icon-zoom-in ms-preview-content-operation-item-icon"></i>
          </div>
          <div class="ms-preview-content-operation-item" :style="scale === 0.2 ? 'cursor: not-allowed !important;' : ''" @click="bigImgZoomOut()">
            <i class="el-icon-zoom-out ms-preview-content-operation-item-icon"></i>
          </div>
          <div class="ms-preview-content-operation-item" @click="fullscreen = !fullscreen">
            <i class="iconfont icon_a-op-Fullscreen-L ms-preview-content-operation-item-icon" />
          </div>
        </div>
        <div class="ms-preview-content-line" v-if="thumbnailShow"></div>
        <div class="ms-preview-content-little-img" v-if="thumbnailShow">
          <div class="ms-preview-content-little-img-prev" @click="littleImgPrev" :style="littleImgScrollLeft > 0 ? 'cursor: pointer !important;' : 'cursor: not-allowed !important;'">
            <i class="el-icon-d-arrow-left ms-preview-content-little-img-prev-icon"></i>
          </div>
          <div class="ms-preview-content-little-img-box" @scroll="littleImgBoxScroll">
            <div class="ms-preview-content-little-img-box-list" :style="`width: ${srcList.length * 140}px !important;`">
              <div class="ms-preview-content-little-img-box-list-item" v-for="(item, index) in srcList" :key="index" @click="littleImgIndex(item, index)">
                <!-- <div v-if="ifPdfFile(item)" class="ms-preview-content-little-img-box-list-item-pdf">
                  <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="42px" height="51px" viewBox="0 0 42 51" version="1.1">
                    <title>ic_pdf</title>
                    <g id="控件" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                      <g id="编组-30备份" transform="translate(-59, -34)">
                        <g id="ic_pdf" transform="translate(59, 34)">
                          <rect id="矩形" x="0" y="0" width="42" height="51" />
                          <path d="M3.02325855,0.657456522 L34.9086712,0.657456522 L34.9086712,0.657456522 L41.6057407,6.88061401 L41.6057407,48.2574565 C41.6057407,49.4004458 40.6655386,50.3270217 39.5057407,50.3270217 L2.59069498,50.3270217 C1.43255638,50.3270217 0.493043122,49.4029966 0.490699275,48.261645 L0.398258435,3.24964854 C0.39532992,1.82091483 1.56820156,0.660353304 3.01794606,0.657456522 C3.01971689,0.657456522 3.02148772,0.657456522 3.02325855,0.657456522 Z" id="矩形" fill="#FFFFFF" fill-rule="nonzero" />
                          <g id="编组-28备份-2" transform="translate(0.3929, 0.6575)" fill-rule="nonzero">
                            <g id="file-edit-line-(1)备份-11">
                              <g id="企业信息管理图标" fill="#E9E9E1">
                                <path d="M2.268,0 L34.5157305,0 L34.5157305,0 L34.5157305,6.21181319 L41.2128,6.21181319 L41.2128,24.8425435 L41.2128,47.4499565 C41.2128,48.684385 40.1973818,49.685087 38.9448,49.685087 L2.268,49.685087 C1.01541819,49.685087 0,48.684385 0,47.4499565 L0,2.23513043 C0,1.00070198 1.01541819,0 2.268,0 Z" id="形状结合" />
                              </g> 
                              <polygon id="路径-2" fill="#D9D7CA" points="34.5157305 0 34.5157305 6.21181319 41.2128 6.21181319" />
                            </g>
                            <path d="M0.004941456,36.7503043 L41.2141186,36.7503043 L41.2141186,48.132913 C41.2141186,48.990155 40.5089671,49.685087 39.6391186,49.685087 L1.57994146,49.685087 C0.710092972,49.685087 0.004941456,48.990155 0.004941456,48.132913 L0.004941456,36.7503043 L0.004941456,36.7503043 Z" id="矩形" fill="#CC4C4D" />
                          </g>
                          <path
                            d="M10.8941407,48.3278217 L10.8941407,44.9254565 L13.1243407,44.9254565 C15.3167407,44.9254565 16.4129407,44.0065696 16.4129407,42.181213 C16.4129407,40.3682739 15.3167407,39.4618043 13.1495407,39.4618043 L9.41994068,39.4618043 L9.41994068,48.3278217 L10.8941407,48.3278217 Z M13.0361407,43.6837174 L10.8941407,43.6837174 L10.8941407,40.7035435 L13.0361407,40.7035435 C13.6787407,40.7035435 14.1575407,40.8153 14.4599407,41.0512304 C14.7623407,41.2747435 14.9261407,41.6472652 14.9261407,42.181213 C14.9261407,42.7151609 14.7749407,43.1001 14.4725407,43.3360304 C14.1701407,43.5595435 13.6913407,43.6837174 13.0361407,43.6837174 Z M20.9615407,48.3278217 C22.4231407,48.3278217 23.5193407,47.9304652 24.2753407,47.1357522 C24.9935407,46.3782913 25.3589407,45.2979783 25.3589407,43.894813 C25.3589407,42.4792304 24.9935407,41.3989174 24.2753407,40.6538739 C23.5193407,39.8591609 22.4231407,39.4618043 20.9615407,39.4618043 L17.6729407,39.4618043 L17.6729407,48.3278217 L20.9615407,48.3278217 Z M20.6843407,47.0860826 L19.1471407,47.0860826 L19.1471407,40.7035435 L20.6843407,40.7035435 C21.8057407,40.7035435 22.6247407,40.9518913 23.1413407,41.4610043 C23.6453407,41.9577 23.8973407,42.7772478 23.8973407,43.894813 C23.8973407,44.9875435 23.6453407,45.7946739 23.1413407,46.3162043 C22.6247407,46.8253174 21.8057407,47.0860826 20.6843407,47.0860826 Z M28.2191407,48.3278217 L28.2191407,44.4039261 L32.6165407,44.4039261 L32.6165407,43.162187 L28.2191407,43.162187 L28.2191407,40.7035435 L32.8811407,40.7035435 L32.8811407,39.4618043 L26.7449407,39.4618043 L26.7449407,48.3278217 L28.2191407,48.3278217 Z"
                            id="PDF"
                            fill="#FFFFFF"
                            fill-rule="nonzero"
                          />
                          <g id="pdf" transform="translate(9.9449, 9.527)" fill="#CC4C4D" fill-rule="nonzero">
                            <path
                              d="M21.7616906,13.300214 L21.7616903,13.3002139 C20.9077641,12.5820721 19.7896196,12.2455669 18.674279,12.3710565 L18.6742784,12.3710565 C17.5718811,12.393706 16.4723688,12.4910943 15.3835416,12.6625315 L15.3835418,12.6625316 C13.4274001,11.3580183 11.8884394,9.53172867 10.9465577,7.39712884 L10.9465579,7.39712833 C11.3713032,6.15849452 11.589815,4.86027346 11.5936165,3.55282561 L11.5936163,3.55282624 C11.7524384,2.42648404 11.4460764,1.28443229 10.7431822,0.382600881 L10.7431822,0.382600921 C10.4687408,0.139593503 10.1137928,0.00356151569 9.74486663,0 L9.74486663,0 C9.4536183,0.00101350181 9.16969523,0.0900444159 8.93140275,0.255079984 C7.08269162,1.54865907 9.09780803,7.68864351 9.15326355,7.85259905 L9.15326445,7.85259691 C8.25350805,9.97494395 7.21606422,12.0379972 6.04736786,14.0290159 C5.69611081,14.6484796 5.73308117,14.612045 5.41879448,15.1221668 L5.41879355,15.1221673 C3.73509163,15.8984253 2.20217926,16.9589985 0.889383585,18.25592 L0.889383645,18.2559199 C0.294621116,18.8141118 -0.0285175808,19.5969745 0.00197909528,20.4058254 L0.00197911256,20.4058254 C0.212780135,21.1006316 0.875163998,21.5658429 1.61038294,21.535449 L1.61038295,21.535449 C2.68260834,21.3211239 3.63330722,20.7160184 4.27255793,19.8410136 L4.27255912,19.8410121 C5.23047805,18.672027 6.07244309,17.4152027 6.78688748,16.0878034 L6.78688775,16.0878034 C9.31132493,15.3299685 11.8794769,14.7215648 14.4776111,14.2658508 L14.4776099,14.2658501 C16.1783081,15.245265 18.0669712,15.8657004 20.0238206,16.0878064 L20.0238207,16.0878064 C20.4792599,16.1133588 20.931497,15.9987548 21.3179378,15.7598573 L21.3179379,15.7598573 C21.7004875,15.4867795 21.9380963,15.0585988 21.9649964,14.5938372 L21.9649965,14.5938371 C22.0801313,14.1533982 22.006614,13.6856868 21.7616595,13.3002199 L21.7616906,13.300214 Z M18.3229834,14.0290194 L18.3229836,14.0290194 C19.1955072,13.9835208 20.068607,14.1073114 20.8927327,14.3933649 L21.1700877,14.5391413 L21.1700877,14.5391413 C20.9510615,14.6618045 20.7004675,14.7187994 20.4490497,14.7031349 L20.4490498,14.7031349 C19.5630296,14.6394235 18.6973085,14.4106759 17.8977859,14.0290194 L18.3229834,14.0290194 Z M9.96671625,1.2754013 C10.2625178,1.43935679 10.4103992,2.55072501 10.3734288,3.09731952 L10.3734287,3.09731479 C10.3857599,3.67360195 10.3236444,4.24909258 10.1885781,4.80992989 L10.1885783,4.80992989 C9.81469395,3.65625415 9.738441,2.42893565 9.96671708,1.23892444 L9.96671625,1.2754013 Z M10.0776273,9.96607128 L10.0776271,9.96607091 C10.8364436,11.1800771 11.7706219,12.278697 12.8507518,13.2273445 L12.8507518,13.227345 C11.1391225,13.5803127 9.44813093,14.0243013 7.78519088,14.5573605 L7.78519088,14.5573605 C8.65275285,13.0666614 9.41859218,11.5206663 10.0776236,9.92963865 L10.0776273,9.96607128 Z M1.90613461,19.8045821 L1.90613393,19.804583 C2.44087376,19.1219229 3.06218456,18.5096166 3.75488373,17.9826266 L3.75488373,17.9826266 C3.23252653,18.8640191 2.54195045,19.6374034 1.72128203,20.2600913 L1.72128203,20.2600913 C1.77151568,20.0921715 1.83327551,19.9278116 1.9061338,19.7681487 L1.90613461,19.8045821 Z"
                              id="形状"
                            />
                          </g>
                        </g>
                      </g>
                    </g>
                  </svg>
                  <span class="ms-preview-content-little-img-box-list-item-title">{{ getPdfFileName(item) }}</span>
                </div> -->
                <img class="ms-preview-img" :src="item.burl" draggable="false" />
                <div :class="{ 'ms-preview-content-little-img-box-list-item-active': activeIndex === index }"></div>
              </div>
            </div>
          </div>
          <div class="ms-preview-content-little-img-next" @click="littleImgNext" :style="littleImgScrollLeft + littleImgBoxWidth < littleImgScrollWidth ? 'cursor: pointer !important;' : 'cursor: not-allowed !important;'">
            <i class="el-icon-d-arrow-right ms-preview-content-little-img-prev-icon"></i>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsPreview',
  props: {
    thumbnailShow: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      fullscreen: false,
      showPreview: false,
      srcList: [],
      activeIndex: 0,
      scale: 1,
      bigImgMarginTop: 0,
      bigImgMarginLeft: 0,
      littleImgScrollLeft: 0,
      littleImgBoxWidth: 0,
      littleImgScrollWidth: 0,
      one: {}
    }
  },
  created() {},
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dialog-preview'), this.dialogPreviewCallback)
  },
  updated() {},
  computed: {
    // 控制缩放和拖拽样式
    bigImgStyle() {
      return `transform: scale(${this.scale}) !important; marginTop: ${this.bigImgMarginTop}px !important; marginLeft: ${this.bigImgMarginLeft}px !important;`
    },
    // 判断文件pdf|jpg
    ifPdfFile() {
      return url => {
        const arr = url.split('.')
        const str = arr[arr.length - 1]
        return str === 'pdf'
      }
    },
    // 获取pdf文件名
    getPdfFileName() {
      return url => {
        const arr = url.split('/')
        const fileName = arr[arr.length - 1]
        return fileName
      }
    }
  },
  methods: {
    // dialog显示区域的宽高监听
    dialogPreviewCallback() {
      this.littleImgScroll()
    },
    // 设置图片集合以及默认选中位置
    setDialogData(srcList, activeIndex) {
      //为了兼容。
      this.fullscreen = false
      this.srcList.splice(0, this.srcList.length)
      if (srcList === undefined || srcList.length === 0) return
      for (let i = 0, length = srcList.length; i < length; i++) {
        if (srcList[i].split(',').length > 1) {
          srcList[i].split(',').map(s => {
            //仅针对电测听
            this.srcList.push({
              burl: s,
              url: srcList[i].split(',')[0],
              url1: srcList[i].split(',')[1],
              isArray: true
            })
          })
        } else {
          this.srcList.push({
            burl: srcList[i],
            url: srcList[i],
            isArray: false,
            url1: ''
          })
        }
      }
      this.activeIndex = activeIndex >= srcList.length ? 0 : activeIndex
      this.one = this.srcList[this.activeIndex]
      this.scale = 1
      this.bigImgMarginTop = 0
      this.bigImgMarginLeft = 0
      this.showPreview = true
      this.$nextTick(() => {
        document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(0, 0)
      })
      this.littleImgScroll()
    },
    // 大图向左切换
    bigImgPrev() {
      this.activeIndex = this.activeIndex === 0 ? this.srcList.length - 1 : this.activeIndex - 1
      this.one = this.srcList[this.activeIndex]
      this.scale = 1
      this.bigImgMarginTop = 0
      this.bigImgMarginLeft = 0
      document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(this.activeIndex * 140, 0)
      this.littleImgScroll()
    },
    // 大图向右切换
    bigImgNext() {
      this.activeIndex = this.activeIndex === this.srcList.length - 1 ? 0 : this.activeIndex + 1
      this.one = this.srcList[this.activeIndex]
      this.scale = 1
      this.bigImgMarginTop = 0
      this.bigImgMarginLeft = 0
      document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(this.activeIndex * 140, 0)
      this.littleImgScroll()
    },
    // 大图拖拽功能
    bigImgMove(event) {
      const targetElement = event.target
      targetElement.onmousedown = event => {
        const disX = event.clientX - targetElement.offsetLeft
        const disY = event.clientY - targetElement.offsetTop
        document.onmousemove = event => {
          this.bigImgMarginLeft = event.clientX - disX
          this.bigImgMarginTop = event.clientY - disY
          if (this.bigImgMarginLeft < -targetElement.offsetWidth / 2) this.bigImgMarginLeft = -targetElement.offsetWidth / 2
          else if (this.bigImgMarginLeft > targetElement.offsetWidth / 2) this.bigImgMarginLeft = targetElement.offsetWidth / 2
          if (this.bigImgMarginTop < -targetElement.offsetHeight / 2) this.bigImgMarginTop = -targetElement.offsetHeight / 2
          else if (this.bigImgMarginTop > targetElement.offsetHeight / 2) this.bigImgMarginTop = targetElement.offsetHeight / 2
        }
        document.onmouseup = () => {
          document.onmousemove = null
          document.onmouseup = null
        }
        event.stopPropagation()
        event.preventDefault()
      }
    },
    // 鼠标离开大图区域
    bigImgNextLeave() {
      document.onmousemove = null
      document.onmouseup = null
    },
    // 大图放大
    bigImgZoomOut() {
      if (this.scale <= 0.2) return (this.scale = 0.2)
      this.scale = parseFloat((this.scale - 0.2).toFixed(3))
    },
    // 大图缩小
    bigImgZoomIn() {
      if (this.scale >= 2) return (this.scale = 2)
      this.scale = parseFloat((this.scale + 0.2).toFixed(3))
    },
    // 缩略图选中切换大图
    littleImgIndex(imgUrl, index) {
      this.activeIndex = index
      this.one = imgUrl
      // if (imgUrl.isArray) {
      //   this.imgUrl1 = imgUrl.url1
      // }
      // this.imgUrl = imgUrl.url
      this.imgUrl = imgUrl
      this.scale = 1
      this.bigImgMarginTop = 0
      this.bigImgMarginLeft = 0
    },
    // 缩略图滚动相关参数获取
    littleImgScroll() {
      this.$nextTick(() => {
        this.littleImgScrollLeft = document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollLeft
        this.littleImgBoxWidth = document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.clientWidth
        this.littleImgScrollWidth = document.getElementsByClassName('ms-preview-content-little-img-box-list')[0]?.scrollWidth
      })
    },
    // 缩略图左滚动事件
    littleImgBoxScroll() {
      this.littleImgScroll()
    },
    // 缩略图向左
    littleImgPrev() {
      if (this.littleImgScrollLeft - 140 < 0) {
        document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(0, 0)
      } else {
        document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(this.littleImgScrollLeft - 140, 0)
      }
      this.littleImgScroll()
    },
    // 缩略图向右
    littleImgNext() {
      if (this.littleImgScrollLeft + this.littleImgBoxWidth >= this.littleImgScrollWidth) {
        document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(this.littleImgScrollWidth - this.littleImgBoxWidth, 0)
      } else {
        document.getElementsByClassName('ms-preview-content-little-img-box')[0]?.scrollTo(this.littleImgScrollLeft + 140, 0)
      }
      this.littleImgScroll()
    },
    // 弹窗关闭
    dialogClosed() {
      this.showPreview = false
      this.fullscreen = false
      this.srcList.splice(0, this.srcList.length)
      this.activeIndex = 0
      this.imgUrl = ''
      this.scale = 1
      this.bigImgMarginTop = 0
      this.bigImgMarginLeft = 0
      this.littleImgScrollLeft = 0
      this.littleImgBoxWidth = 0
      this.littleImgScrollWidth = 0
    }
  },
  beforeDestroy() {
    this.srcList.splice(0, this.srcList.length)
  }
}
</script>

<style lang="less" scoped>
.ms-preview {
  -webkit-app-region: no-drag !important;
  &-img {
    background-color: var(--previewImgBgColor) !important;
  }
  &-parent-dialog {
    margin: var(--previewParentDialogMargin) !important;
  }
  /deep/.dialog-preview {
    height: 100% !important;
    margin: var(--previewDialogMargin) !important;
    background: var(--previewDialogBgColor) !important;
    .el-dialog__header {
      height: var(--previewDialogHeaderHeight) !important;
      padding: var(--previewDialogHeaderPadding) !important;
      background: var(--previewDialogHeaderBgColor) !important;
      .el-dialog__headerbtn {
        top: var(--previewDialogHeaderbtnTop) !important;
        right: var(--previewDialogHeaderbtnRight) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        .el-dialog__close.el-icon.el-icon-close {
          font-size: var(--previewDialogHeaderbtnCloseFontSize) !important;
          color: var(--previewDialogHeaderbtnCloseColor) !important;
        }
      }
    }
    .el-dialog__body {
      height: var(--previewDialogBodyHeight) !important;
      padding: var(--previewDialogBodyPadding) !important;
      .ms-preview-content {
        display: flex;
        flex-direction: column;
        height: 100% !important;
        &-big-img {
          display: flex !important;
          // height: var(--previewContentBigImgHeight) !important;
          flex: 1;
          align-items: center !important;
          padding: var(--previewContentBigImgPadding) !important;
          &-prev,
          &-next {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: var(--previewContentBigImgPrevNextWidth) !important;
            height: var(--previewContentBigImgPrevNextHeight) !important;
            margin: var(--previewContentBigImgPrevNextMargin) !important;
            cursor: pointer !important;
            background: var(--previewContentBigImgPrevNextBgColor) !important;
            border: var(--previewContentBigImgPrevNextBorder) !important;
            border-radius: 50% !important;
            opacity: var(--previewContentBigImgPrevNextOpacity) !important;
            &-icon {
              font-size: var(--previewContentBigImgPrevNextIconFontSize) !important;
              color: var(--previewContentBigImgPrevNextIconColor) !important;
            }
          }
          &-prev:hover,
          &-next:hover {
            background: var(--previewContentBigImgPrevNextHoverBgColor) !important;
            border: var(--previewContentBigImgPrevNextHoverBorder) !important;
          }
          &-box {
            position: relative !important;
            display: flex;
            flex: 1 !important;
            width: 100% !important;
            height: 100% !important;
            overflow: hidden !important;
            img {
              width: 100% !important;
              height: 100% !important;
              object-fit: contain !important;
            }
            .double {
              display: flex !important;
              width: 50% !important;
              height: 100% !important;
            }
          }
          // &-box2 {
          //   position: relative !important;
          //   display: flex;
          //   flex: 1 !important;
          //   width: 100% !important;
          //   height: 100% !important;
          //   overflow: hidden !important;
          //   img {
          //     flex: 1 !important;
          //     height: 100% !important;
          //     object-fit: contain !important;
          //   }
          // }
        }
        &-operation {
          display: flex !important;
          justify-content: center !important;
          width: 100% !important;
          height: var(--previewContentOperationHeight) !important;
          padding: var(--previewContentOperationPadding) !important;
          background: var(--previewContentOperationBgColor) !important;
          &-item {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: var(--previewContentOperationItemWidth) !important;
            height: var(--previewContentOperationItemHeight) !important;
            cursor: pointer !important;
            background: var(--previewContentOperationItemBgColor) !important;
            border-radius: var(--previewContentOperationItemBorderRadius) !important;
            & + {
              margin-left: var(--previewContentOperationItemMarginLeft) !important;
            }
            &-icon {
              font-size: var(--previewContentOperationItemIconFontSize) !important;
              color: var(--previewContentOperationItemIconColor) !important;
            }
          }
        }
        &-line {
          height: var(--previewContentLineHeight) !important;
          background: var(--previewContentLineBgColor) !important;
        }
        &-little-img {
          display: flex !important;
          align-items: center !important;
          width: 100% !important;
          &-prev,
          &-next {
            width: var(--previewContentLittleImgPrevNextWidth) !important;
            height: var(--previewContentLittleImgPrevNextHeight) !important;
            text-align: center !important;
            background: var(--previewContentLittleImgPrevNextBgColor) !important;
            border: var(--previewContentLittleImgPrevNextBorder) !important;
            &-icon {
              margin-top: var(--previewContentLittleImgPrevNextIconMarginTop) !important;
              font-size: var(--previewContentLittleImgPrevNextIconFontSize) !important;
              color: var(--previewContentLittleImgPrevNextIconColor) !important;
            }
          }
          &-prev {
            margin-right: var(--previewContentLittleImgPrevMarginRight) !important;
            margin-left: var(--previewContentLittleImgPrevMarginLeft) !important;
            border-radius: var(--previewContentLittleImgPrevBorderRadius) !important;
          }
          &-next {
            margin-right: var(--previewContentLittleImgNextMarginRight) !important;
            margin-left: var(--previewContentLittleImgNextMarginLeft) !important;
            border-radius: var(--previewContentLittleImgNextBorderRadius) !important;
          }
          &-box {
            width: 100% !important;
            overflow-x: auto !important;
            &::-webkit-scrollbar {
              height: var(--previewContentLittleImgBoxScrollbarHeight) !important;
            }
            &-list {
              display: flex !important;
              flex: 1 !important;
              flex-wrap: nowrap !important;
              &-item {
                position: relative !important;
                box-sizing: border-box !important;
                width: var(--previewContentLittleImgBoxListItemWidth) !important;
                height: var(--previewContentLittleImgBoxListItemHeight) !important;
                margin-top: var(--previewContentLittleImgBoxListItemMarginTop) !important;
                margin-bottom: var(--previewContentLittleImgBoxListItemMarginBottom) !important;
                img {
                  width: 100% !important;
                  height: 100% !important;
                  cursor: pointer !important;
                }
                &:first-child {
                  margin-left: var(--previewContentLittleImgBoxListItemFirstChildMarginLeft) !important;
                }
                &:last-child {
                  margin-right: var(--previewContentLittleImgBoxListItemLastChildMarginRight) !important;
                }
                & + {
                  margin-left: var(--previewContentLittleImgBoxListItemMarginLeft) !important;
                }
                &-pdf {
                  box-sizing: border-box;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  width: 100%;
                  height: 100%;
                  padding: 6px;
                  cursor: pointer;
                  background: #fff;
                }
                &-title {
                  display: inline-block;
                  display: -webkit-box;
                  margin-top: 4px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  -webkit-line-clamp: 2;
                  -webkit-box-orient: vertical;
                }
                &-active {
                  position: absolute !important;
                  top: var(--previewContentLittleImgBoxListItemActiveTop) !important;
                  left: var(--previewContentLittleImgBoxListItemActiveLeft) !important;
                  width: var(--previewContentLittleImgBoxListItemActiveWidth) !important;
                  height: var(--previewContentLittleImgBoxListItemActiveHeight) !important;
                  cursor: pointer !important;
                  background: var(--previewContentLittleImgBoxListItemActiveBgColor) !important;
                  border: var(--previewContentLittleImgBoxListItemActiveBorder) !important;
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>
