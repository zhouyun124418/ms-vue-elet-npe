<template>
  <div :class="'two-electroaudiometry-index ' + electroaudiometryClass" :style="electroaudiometryStyle">
    <div :class="'two-electroaudiometry-index-draw ' + drawClass" @mousemove="drawMove" @dblclick="drawDblClick" @mousedown.ctrl="drawCtrlClick" @mouseleave="mouseleave"></div>
  </div>
</template>

<script>
import Two from 'two.js'
import SaveSvgAsPng from 'save-svg-as-png'
import { Canvg } from 'canvg'
import Tool from './js/tool'

export default {
  name: 'TwoElectroaudiometryIndex',
  model: {
    prop: 'guideData',
    event: 'propEvent'
  },
  props: {
    // 宽高比-宽占比
    proportionWidth: { type: Number, default: 8 },
    // 宽高比-高占比
    proportionHeight: { type: Number, default: 5 },
    // 左耳还是右耳
    // 0、左耳，1、右耳
    earType: { type: Number, default: 0 },
    // 可标记点频率，此参数不直接使用，使用frequencyFilterList
    frequencyList: { type: Array, default: () => [500, 1000, 2000, 3000, 4000, 6000] },
    // 是否禁用
    disabled: { type: Boolean, default: false },
    // 气导、骨导
    guideData: { type: Object, default: () => ({ airConductionList: [], boneGuideList: [] }) },
    // 是否精确到分贝线
    ifPreciseDecibelLine: { type: Boolean, required: false, default: true },
    // 是否是修正后的值
    isRevised: { type: Boolean, default: false }
  },
  data() {
    return {
      electroaudiometryClass: 'electroaudiometry_' + this.$msSystem.uuid(),
      drawClass: 'electroaudiometry_' + this.$msSystem.uuid(),
      // 画布宽、高
      electroaudiometryWidth: 0,
      electroaudiometryHeight: 0,
      // two对象
      two: null,
      // x、y轴的线
      xList: [],
      yList: [],
      // 表格相关
      table: { left: 28, right: 28, top: 8, bottom: 30, textStyles: { size: 13, weight: 700, family: '宋体' } },
      // 线宽
      penLineWidth: 1,
      // 颜色
      lineColor: {
        table: 'rgb(128, 128, 255)',
        leftEar: 'blue',
        rightEar: 'red',
        text: 'black',
        floatText: 'rgb(170, 170, 170)',
        sign: 'green'
      },
      // 气导、骨导
      airConductionList: this.guideData.airConductionList,
      boneGuideList: this.guideData.boneGuideList,
      // 鼠标放置在所有频率线上的记录
      mouseOnLocation: { on: false, frequency: 0, decibel: 0 },
      // 鼠标是否放在可标记点频率线上
      mouseOnFrequencyOn: false,
      // 可标记点频率过滤
      frequencyFilterList: [],
      // 悬浮文字
      floatText: null,
      // 信号
      // 0、气导，1、骨导
      sign: { sign: null, show: false, frequency: 0, decibel: 0, x: 0, y: 0, type: 0, scale: 1, direction: true },
      // two的自定义ID
      drawId: { floatTextId: 'float_text_' + this.$msSystem.uuid(), signId: 'sign_' + this.$msSystem.uuid() }
    }
  },
  created() {
    this.dataInit()
  },
  watch: {
    guideData: {
      handler(guideData) {
        if (this.isRevised) {
          const airConductionList = guideData.airConductionList.map(item => {
            return { ...item, decibel: item.xzyl }
          })
          const boneGuideList = guideData.boneGuideList.map(item => {
            return { ...item, decibel: item.xzyl }
          })
          this.airConductionList = airConductionList
          this.boneGuideList = boneGuideList
        } else {
          this.airConductionList = guideData.airConductionList
          this.boneGuideList = guideData.boneGuideList
        }

        this.$nextTick(() => this.twoReDraw())
      },
      deep: true
    },
    frequencyList: {
      handler() {
        this.frequencyFilterList = []
        Tool.frequencyFilterList(this.frequencyList, this.frequencyFilterList, this.xList)
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    const self = this
    window.onbeforeunload = function() {
      self.$destroy()
    }
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.electroaudiometryClass)[0], this.drawClassWHCallback)
    this.two = new Two({
      width: this.electroaudiometryWidth,
      height: this.electroaudiometryHeight
    }).appendTo(document.getElementsByClassName(this.drawClass)[0])
  },
  computed: {
    electroaudiometryStyle() {
      if (this.mouseOnFrequencyOn && !this.disabled) return 'height: ' + this.electroaudiometryHeight + 'px !important; cursor: pointer !important;'
      else return 'height: ' + this.electroaudiometryHeight + 'px !important;'
    },
    // 表格的宽度
    tableWidth() {
      return this.electroaudiometryWidth - this.table.left - this.table.right
    },
    // 表格的高度
    tableHeight() {
      return this.electroaudiometryHeight - this.table.top - this.table.bottom
    },
    // 表格Y轴的间隔
    tableYSpaceHeight() {
      return this.tableHeight / (this.yList.length + 1)
    },
    // 表格Y轴1的高度
    tableY1Height() {
      return this.tableYSpaceHeight / 5
    }
  },
  methods: {
    // 初始化数据
    dataInit() {
      this.dataXInit()
      this.dataYInit()
      Tool.frequencyFilterList(this.frequencyList, this.frequencyFilterList, this.xList)
    },
    // 初始化表格x轴数据
    dataXInit() {
      this.xList.push({ frequency: 125, value: '125', ifSolid: true, proportion: 5.3, location: 0 })
      this.xList.push({ frequency: 250, value: '250', ifSolid: true, proportion: 15.9, location: 0 })
      this.xList.push({ frequency: 500, value: '500', ifSolid: true, proportion: 26.5, location: 0 })
      this.xList.push({ frequency: 750, value: '', ifSolid: false, proportion: 35, location: 0 })
      this.xList.push({ frequency: 1000, value: '1K', ifSolid: true, proportion: 43.5, location: 0 })
      this.xList.push({ frequency: 1500, value: '', ifSolid: false, proportion: 52, location: 0 })
      this.xList.push({ frequency: 2000, value: '2K', ifSolid: true, proportion: 60.5, location: 0 })
      this.xList.push({ frequency: 3000, value: '3K', ifSolid: true, proportion: 69, location: 0 })
      this.xList.push({ frequency: 4000, value: '4K', ifSolid: true, proportion: 77.5, location: 0 })
      this.xList.push({ frequency: 6000, value: '6K', ifSolid: true, proportion: 86, location: 0 })
      this.xList.push({ frequency: 8000, value: '8K', ifSolid: true, proportion: 94.5, location: 0 })
    },
    // 初始化表格y轴数据
    dataYInit() {
      this.yList.push({ decibel: -20, value: '-20', ifSolid: true, location: 0 })
      this.yList.push({ decibel: -15, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: -10, value: '-10', ifSolid: false, location: 0 })
      this.yList.push({ decibel: -5, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 0, value: '0', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 5, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 10, value: '10', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 15, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 20, value: '20', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 25, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 30, value: '30', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 35, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 40, value: '40', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 45, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 50, value: '50', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 55, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 60, value: '60', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 65, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 70, value: '70', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 75, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 80, value: '80', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 85, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 90, value: '90', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 95, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 100, value: '100', ifSolid: true, location: 0 })
      this.yList.push({ decibel: 105, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 110, value: '110', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 115, value: '', ifSolid: false, location: 0 })
      this.yList.push({ decibel: 120, value: '120', ifSolid: true, location: 0 })
    },
    // 组件宽高变化的回调
    drawClassWHCallback(width) {
      const newHeight = (width * this.proportionHeight) / this.proportionWidth
      if (this.electroaudiometryWidth === width && this.electroaudiometryHeight === newHeight) return
      this.electroaudiometryWidth = width
      this.electroaudiometryHeight = newHeight
      this.twoReDraw()
    },
    // two重新绘制
    twoReDraw() {
      if (this.two === null) return
      this.two.clear()
      this.two.width = this.electroaudiometryWidth
      this.two.height = this.electroaudiometryHeight
      this.drawBgColor()
      this.drawTableRect()
      this.drawTableX()
      this.drawTableY()
      this.drawAirConduction()
      this.drawBoneGuide()
      Tool.signLocation(this.xList, this.yList, this.sign, this.tableY1Height)
      if (this.floatText !== null) this.two.add(this.floatText)
      this.two.update()
      this.twoPlay()
      this.$emit('redrawOk')
    },
    // two执行动画
    twoPlay() {
      if (this.two) {
        this.two.unbind('update')
        this.cancelDrawSign()
        this.two.bind('update', () => this.drawSign()).play()
      }
    },
    // 背景色
    drawBgColor() {
      const rect = this.two.makeRectangle(this.electroaudiometryWidth / 2, this.electroaudiometryHeight / 2, this.electroaudiometryWidth, this.electroaudiometryHeight)
      rect.fill = 'white'
      rect.stroke = 'white'
      rect.linewidth = this.penLineWidth
    },
    // 绘制表格框
    drawTableRect() {
      const rectCenterX = this.tableWidth / 2 + this.table.left
      const rectCenterY = this.tableHeight / 2 + this.table.top
      const rect = this.two.makeRectangle(rectCenterX, rectCenterY, this.tableWidth, this.tableHeight)
      rect.stroke = this.lineColor.table
      rect.noFill()
      rect.linewidth = this.penLineWidth
    },
    // 绘制表格x轴
    drawTableX() {
      for (let i = 0, length = this.xList.length; i < length; i++) {
        const x = this.table.left + (this.tableWidth * this.xList[i].proportion) / 100
        const y1 = this.table.top
        const y2 = this.electroaudiometryHeight - this.table.bottom
        this.xList[i].location = x
        this.drawTableXLine(x, y1, y2, this.xList[i].ifSolid)
        this.drawTableXText(this.xList[i].value, x)
      }
    },
    // 绘制表格x轴竖线
    drawTableXLine(x, y1, y2, ifSolid) {
      const line = this.two.makeLine(x, y1, x, y2)
      line.stroke = this.lineColor.table
      line.linewidth = this.penLineWidth
      if (!ifSolid) line.dashes = [4, 4]
    },
    // 绘制表格x轴文字
    drawTableXText(value, x) {
      if (value === '') return
      const text = this.two.makeText(value, x, this.electroaudiometryHeight - this.table.bottom / 2, this.table.textStyles)
      text.fill = this.lineColor.text
      text.linewidth = this.penLineWidth
    },
    // 绘制表格y轴
    drawTableY() {
      for (let i = 0, length = this.yList.length; i < length; i++) {
        const x1 = this.table.left
        const x2 = this.electroaudiometryWidth - this.table.right
        const y = this.table.top + this.tableYSpaceHeight * (i + 1)
        this.yList[i].location = y
        this.drawTableYLine(x1, x2, y, this.yList[i].ifSolid)
        this.drawTableYText(this.yList[i].value, y, i)
      }
    },
    // 绘制表格y轴横线
    drawTableYLine(x1, x2, y, ifSolid) {
      const line = this.two.makeLine(x1, y, x2, y)
      line.stroke = this.lineColor.table
      line.linewidth = this.penLineWidth
      if (!ifSolid) line.dashes = [4, 4]
    },
    // 绘制表格y轴文字
    drawTableYText(value, y, i) {
      if (value === '') return
      const isEven = (i / 2) % 2 === 1
      const text = this.two.makeText(value, isEven ? this.electroaudiometryWidth - this.table.right + 2.5 : this.table.left - 2.5, y, this.table.textStyles)
      text.alignment = isEven ? 'left' : 'right'
      text.fill = this.lineColor.text
      text.linewidth = this.penLineWidth
    },
    // 气导
    drawAirConduction() {
      if (this.airConductionList.length === 0) return
      Tool.frequencyFilter(this.xList, this.yList, this.frequencyFilterList, this.airConductionList, this.tableY1Height)
      const isDecibelEmpty = decibel => decibel === undefined || decibel === null || decibel.toString().trim() === ''
      for (let i = 0; i < this.airConductionList.length; i++) {
        const current = this.airConductionList[i]
        const next = this.airConductionList[i + 1]
        // 检查当前和下一个分贝是否为空
        if (isDecibelEmpty(current.decibel)) continue
        if (next && !isDecibelEmpty(next.decibel)) {
          this.drawBrokenLine(current.x, current.y, next.x, next.y, false)
        }
        // 根据分贝和 shield 属性绘制标记
        const drawSign = (x, y) => {
          if (!current.shield) {
            this.earType === 1 ? this.drawCircleSign(x, y) : this.drawXSign(x, y)
          } else {
            this.earType === 1 ? this.drawTriangleSign(x, y) : this.drawRectSign(x, y)
          }
        }
        drawSign(current.x, current.y)
        // 绘制无反应标记
        if (current.noReaction) {
          this.drawNoReactionSign(current.x, current.y, this.earType)
        }
      }
    },
    // 骨导
    drawBoneGuide() {
      if (this.boneGuideList.length === 0) return
      Tool.frequencyFilter(this.xList, this.yList, this.frequencyFilterList, this.boneGuideList, this.tableY1Height)
      const isDecibelEmpty = decibel => decibel === undefined || decibel === null || decibel.toString().trim() === ''
      for (let i = 0; i < this.boneGuideList.length; i++) {
        const current = this.boneGuideList[i]
        const next = this.boneGuideList[i + 1]
        // 检查当前分贝是否为空
        if (isDecibelEmpty(current.decibel)) continue
        // 画折线
        if (next && !isDecibelEmpty(next.decibel)) {
          this.drawBrokenLine(current.x, current.y, next.x, next.y, true)
        }
        // 根据分贝和 shield 属性绘制标记
        const drawSign = (x, y) => {
          if (!current.shield) {
            this.earType === 1 ? this.drawLessSign(x, y) : this.drawBigSign(x, y)
          } else {
            this.earType === 1 ? this.drawLeftSign(x, y) : this.drawRightSign(x, y)
          }
        }
        drawSign(current.x, current.y)
        // 绘制无反应标记
        if (current.noReaction) {
          this.drawNoReactionSign(current.x, current.y)
        }
      }
    },
    // 画折线
    drawBrokenLine(x1, y1, x2, y2, isDashes) {
      const line = this.two.makeLine(x1, y1, x2, y2)
      line.stroke = this.earType === 0 ? this.lineColor.leftEar : this.lineColor.rightEar
      line.linewidth = this.penLineWidth
      if (isDashes) line.dashes = [4, 4]
    },
    // 画三角形
    drawTriangleSign(x, y) {
      const triangle = this.two.makePath(x, y - this.tableYSpaceHeight / 2, x - this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2)
      triangle.stroke = this.lineColor.rightEar
      triangle.noFill()
      triangle.linewidth = this.penLineWidth
      triangle.closed = true
    },
    // 画圆形
    drawCircleSign(x, y) {
      const circle = this.two.makeCircle(x, y, this.tableYSpaceHeight / 2)
      circle.noFill()
      circle.stroke = this.lineColor.rightEar
      circle.linewidth = this.penLineWidth
    },
    // 画<
    drawLessSign(x, y) {
      const less = this.two.makePath(x + this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x - this.tableYSpaceHeight / 2, y, x + this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2)
      less.stroke = this.lineColor.rightEar
      less.noFill()
      less.linewidth = this.penLineWidth
      less.closed = false
    },
    // 画[
    drawLeftSign(x, y) {
      const left = this.two.makePath(x + this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2, x - this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2, x - this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2)
      left.stroke = this.lineColor.rightEar
      left.noFill()
      left.linewidth = this.penLineWidth
      left.closed = false
    },
    // 画正方形
    drawRectSign(x, y) {
      const rect = this.two.makeRectangle(x, y, this.tableYSpaceHeight, this.tableYSpaceHeight)
      rect.stroke = this.lineColor.leftEar
      rect.noFill()
      rect.linewidth = this.penLineWidth
    },
    // 画X
    drawXSign(x, y) {
      const ltrb = this.two.makeLine(x - this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2)
      ltrb.stroke = this.lineColor.leftEar
      ltrb.linewidth = this.penLineWidth
      const lbrt = this.two.makeLine(x - this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2)
      lbrt.stroke = this.lineColor.leftEar
      lbrt.linewidth = this.penLineWidth
    },
    // 画>
    drawBigSign(x, y) {
      const big = this.two.makePath(x - this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y, x - this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2)
      big.stroke = this.lineColor.leftEar
      big.noFill()
      big.linewidth = this.penLineWidth
      big.closed = false
    },
    // 画]
    drawRightSign(x, y) {
      const big = this.two.makePath(x - this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y - this.tableYSpaceHeight / 2, x + this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2, x - this.tableYSpaceHeight / 2, y + this.tableYSpaceHeight / 2)
      big.stroke = this.lineColor.leftEar
      big.noFill()
      big.linewidth = this.penLineWidth
      big.closed = false
    },
    // 画无反应
    drawNoReactionSign(x, y) {
      const line = this.two.makeLine(0, 0, 0, this.tableYSpaceHeight * Math.sqrt(2))
      line.stroke = this.earType === 1 ? this.lineColor.rightEar : this.lineColor.leftEar
      line.linewidth = this.penLineWidth
      const triangle = this.two.makePath(-(this.tableYSpaceHeight * Math.sqrt(2)) / 4, this.tableYSpaceHeight, 0, this.tableYSpaceHeight * Math.sqrt(2), (this.tableYSpaceHeight * Math.sqrt(2)) / 4, this.tableYSpaceHeight, 0, this.tableYSpaceHeight * Math.sqrt(2) + this.tableYSpaceHeight)
      triangle.stroke = this.earType === 1 ? this.lineColor.rightEar : this.lineColor.leftEar
      triangle.linewidth = this.penLineWidth
      triangle.fill = this.earType === 1 ? this.lineColor.rightEar : this.lineColor.leftEar
      const noReaction = this.two.makeGroup(line, triangle)
      noReaction.translation.set(x, y)
      noReaction.rotation = this.earType === 1 ? Math.PI / 4 : -Math.PI / 4
    },
    // 画信号
    drawSign() {
      if (this.disabled || !this.sign.show) return
      if (this.sign.sign === null) {
        const circle = this.two.makeCircle(0, 0, (this.tableYSpaceHeight * 7) / 12)
        circle.noFill()
        circle.stroke = this.lineColor.sign
        circle.linewidth = this.penLineWidth * 3
        const lineH = this.two.makeLine(-this.tableYSpaceHeight * 1.8, 0, this.tableYSpaceHeight * 1.8, 0)
        lineH.stroke = this.lineColor.sign
        lineH.linewidth = this.penLineWidth * 3
        const lineV = this.two.makeLine(0, -this.tableYSpaceHeight * 1.8, 0, this.tableYSpaceHeight * 1.8)
        lineV.stroke = this.lineColor.sign
        lineV.linewidth = this.penLineWidth * 3
        this.sign.sign = this.two.makeGroup(circle, lineH, lineV)
        this.sign.sign.id = this.drawId.signId
        this.sign.sign.translation.set(this.sign.x, this.sign.y)
      } else {
        this.sign.sign.translation.set(this.sign.x, this.sign.y)
        this.sign.scale = this.sign.direction ? this.sign.scale + 0.015 : this.sign.scale - 0.015
        const nowRadius = (this.sign.scale * this.tableYSpaceHeight * 7) / 12
        if (nowRadius > (this.tableYSpaceHeight * 5) / 6 || nowRadius < (this.tableYSpaceHeight * 7) / 12) this.sign.direction = !this.sign.direction
        this.sign.sign.children[0].radius = nowRadius
      }
    },
    // 取消画信号
    cancelDrawSign() {
      if (this.sign.sign === null) return
      this.sign.sign.remove()
      this.sign.sign = null
    },
    // 移动鼠标
    drawMove(event) {
      const zoom = document.body.style.zoom
      const offsetX = event.offsetX / zoom
      const offsetY = event.offsetY / zoom
      if (offsetX >= this.table.left && offsetY >= this.table.top && offsetX <= this.electroaudiometryWidth - this.table.right && offsetY <= this.electroaudiometryHeight - this.table.bottom) {
        const mouseOn = Tool.checkMouseOnYList(this.ifPreciseDecibelLine, offsetX, offsetY, this.xList, this.yList, this.tableYSpaceHeight, this.tableY1Height, this.penLineWidth)
        this.mouseOnLocation.on = mouseOn.on
        this.mouseOnLocation.frequency = mouseOn.frequency
        const frequencyIndex = this.frequencyFilterList.indexOf(mouseOn.frequency)
        this.mouseOnFrequencyOn = frequencyIndex !== -1
        if (this.mouseOnFrequencyOn) this.mouseOnLocation.decibel = Tool.checkMouseDecibel(offsetY, this.yList, this.tableYSpaceHeight, this.tableY1Height, this.penLineWidth, this.boneGuideList, this.airConductionList, mouseOn)
        else this.mouseOnLocation.decibel = mouseOn.decibel
        if (this.mouseOnLocation.decibel === undefined || this.mouseOnLocation.decibel === null || this.mouseOnLocation.decibel.toString().trim() === '') this.mouseOnLocation.decibel = 0
        if (this.mouseOnLocation.on) this.drawFloatText(offsetX, offsetY)
        else this.cancelDrawFloatText()
      } else this.mouseleave()
    },
    // 画悬浮文字
    drawFloatText(x, y) {
      if (this.floatText === null) {
        const rect = this.two.makeRectangle(0, 0, 90, 40)
        rect.stroke = this.lineColor.floatText
        rect.fill = 'white'
        rect.linewidth = this.penLineWidth / 2
        rect.translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -65 : 65, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -26 : 26)
        const frequency = this.two.makeText('频率:' + this.mouseOnLocation.frequency + 'Hz', 0, 0, this.table.textStyles)
        frequency.alignment = 'left'
        frequency.fill = this.lineColor.text
        frequency.linewidth = this.penLineWidth
        frequency.translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -104 : 24, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -32 : 20)
        const decibel = this.two.makeText('音量:' + this.mouseOnLocation.decibel + 'dB', 0, 0, this.table.textStyles)
        decibel.alignment = 'left'
        decibel.fill = this.lineColor.text
        decibel.linewidth = this.penLineWidth
        decibel.translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -104 : 24, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -16 : 36)
        this.floatText = this.two.makeGroup(rect, frequency, decibel)
        this.floatText.id = this.drawId.floatTextId
        this.floatText.translation.set(x, y)
      } else {
        this.floatText.children[1].value = '频率:' + this.mouseOnLocation.frequency + 'Hz'
        this.floatText.children[2].value = '音量:' + this.mouseOnLocation.decibel + 'dB'
        this.floatText.children[0].translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -65 : 65, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -26 : 26)
        this.floatText.children[1].translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -104 : 24, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -32 : 20)
        this.floatText.children[2].translation.set(x + 20 + 90 + this.penLineWidth / 2 > this.electroaudiometryWidth ? -104 : 24, y + 6 + 40 + this.penLineWidth / 2 > this.electroaudiometryHeight ? -16 : 36)
        this.floatText.translation.set(x, y)
      }
    },
    // 取消绘制悬浮文字
    cancelDrawFloatText() {
      if (this.floatText === null) return
      this.floatText.remove()
      this.floatText = null
    },
    // 鼠标双击
    drawDblClick() {
      if (this.disabled || !this.mouseOnFrequencyOn) return
      for (let i = 0, length = this.airConductionList.length; i < length; i++) {
        if (this.airConductionList[i].frequency === this.mouseOnLocation.frequency) {
          this.airConductionList[i].decibel = this.mouseOnLocation.decibel
          break
        }
      }
      this.$nextTick(() => this.twoReDraw())
    },
    // 鼠标ctrl+左键
    drawCtrlClick() {
      if (this.disabled || !this.mouseOnFrequencyOn) return
      for (let i = 0, length = this.boneGuideList.length; i < length; i++) {
        if (this.boneGuideList[i].frequency === this.mouseOnLocation.frequency) {
          this.boneGuideList[i].decibel = this.mouseOnLocation.decibel
          break
        }
      }
      this.$nextTick(() => this.twoReDraw())
    },
    // 鼠标离开事件
    mouseleave() {
      // 取消绘制悬浮文字
      this.cancelDrawFloatText()
      // 鼠标放置在所有频率线上的重置
      this.mouseOnLocation.on = false
      this.mouseOnLocation.frequency = 0
      this.mouseOnLocation.decibel = 0
      // 鼠标是否放在可标记点频率线上
      this.mouseOnFrequencyOn = false
    },
    // 设置可以描点频率集合
    setFrequencyFilterList(frequencyFilterList) {
      if (frequencyFilterList === undefined || frequencyFilterList === null || frequencyFilterList === null || frequencyFilterList === '') frequencyFilterList = []
      this.frequencyFilterList = []
      Tool.frequencyFilterList(frequencyFilterList, this.frequencyFilterList, this.xList)
      this.$nextTick(() => this.twoReDraw())
    },
    // 设置信号点位置
    setSignMove(sign) {
      Tool.signFilter(this.frequencyFilterList, this.yList, sign)
      this.sign.show = this.disabled ? false : sign.show
      this.sign.frequency = sign.frequency
      this.sign.decibel = sign.decibel
      this.sign.type = sign.type
      this.sign.shield = sign.shield
      if (this.sign.show) {
        Tool.signLocation(this.xList, this.yList, this.sign, this.tableY1Height)
        return
      }
      this.sign.x = 0
      this.sign.y = 0
      this.cancelDrawSign()
    },
    // 确定信号点位置
    setSign() {
      if (this.disabled || !this.sign.show) return
      // 气导、骨导、是否屏蔽，设置值
      Tool.signList(this.sign, this.airConductionList, this.boneGuideList, this.frequencyFilterList)
    },
    // 获取base64
    getImgBase64(width) {
      if (this.two === null) return
      const electroaudiometryClass = document.getElementsByClassName(this.electroaudiometryClass)[0]
      const svgDoc = electroaudiometryClass.getElementsByTagName('svg')[0].cloneNode(true)
      // 去除信号
      if (this.sign.show) {
        const signDoc = svgDoc.getElementById(this.drawId.signId)
        if (signDoc) signDoc.parentNode.removeChild(signDoc)
      }
      // 去除悬浮文字
      if (this.mouseOnLocation.on) {
        const floatTextDoc = svgDoc.getElementById(this.drawId.floatTextId)
        if (floatTextDoc) floatTextDoc.parentNode.removeChild(floatTextDoc)
      }
      svgDoc.setAttribute('viewBox', `0 0 ${this.electroaudiometryWidth} ${this.electroaudiometryHeight}`)
      // 缩放尺寸
      if (width !== undefined && width !== null && width !== 0 && this.electroaudiometryWidth !== undefined && this.electroaudiometryWidth !== null && this.electroaudiometryWidth !== 0) {
        svgDoc.setAttribute('width', width.toString())
        svgDoc.setAttribute('height', (width * this.electroaudiometryHeight) / this.electroaudiometryWidth.toString())
      }
      // svg转xml
      const svgDocXml = new XMLSerializer().serializeToString(svgDoc)
      // svg2base64
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const canvg = Canvg.fromString(ctx, svgDocXml)
      canvg.start()
      return canvas.toDataURL('image/png')
    },
    // 下载图片
    getSaveImg(name, width) {
      if (this.two === null) return
      const electroaudiometryClass = document.getElementsByClassName(this.electroaudiometryClass)[0]
      const svgDoc = electroaudiometryClass.getElementsByTagName('svg')[0].cloneNode(true)
      // 去除信号
      if (this.sign.show) {
        const signDoc = svgDoc.getElementById(this.drawId.signId)
        if (signDoc) signDoc.parentNode.removeChild(signDoc)
      }
      // 去除悬浮文字
      if (this.mouseOnLocation.on) {
        const floatTextDoc = svgDoc.getElementById(this.drawId.floatTextId)
        if (floatTextDoc) floatTextDoc.parentNode.removeChild(floatTextDoc)
      }
      svgDoc.setAttribute('viewBox', `0 0 ${this.electroaudiometryWidth} ${this.electroaudiometryHeight}`)
      // 保存图片
      SaveSvgAsPng.saveSvgAsPng(svgDoc, name, { scale: width ? width / this.electroaudiometryWidth : undefined })
    }
  },
  beforeDestroy() {
    if (this.two) {
      this.two.clear()
      const renderer = this.two.renderer
      if (renderer && renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
      this.two = null
    }
  }
}
</script>

<style lang="less" scoped>
.two-electroaudiometry-index {
  user-select: none !important;
}
.two-electroaudiometry-index-draw {
  width: 100% !important;
  height: 100% !important;
}
</style>
