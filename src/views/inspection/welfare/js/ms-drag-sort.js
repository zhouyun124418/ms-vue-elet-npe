class Draggable {
  // 拖拽区域元素
  containerElement = null
  // 拖拽项 class
  targetElement = ''
  // 项元素坐标集合
  rectList = []
  isPointerDown = false
  // 拖拽项
  drag = { element: null, index: 0, firstIndex: 0 }

  // 移动距离
  diff = { x: 0, y: 0 }

  // 是否移动
  isMove = false
  isBeforeMove = false
  referenceElement = null
  lastPointerMove = { x: 0, y: 0 }
  onBeforeMoveStart = null
  onEnd = null
  constructor(options) {
    this.containerElement = options.element
    this.targetElement = options.targetElement
    this.onEnd = options.onEnd
    this.onBeforeMoveStart = options.onBeforeMoveStart
    this.init()
  }
  init() {
    this.getRectList()
    this.bindEventListener()
  }
  getRectList() {
    this.rectList.length = 0
    if (!this.containerElement?.children) return (this.rectList = [])
    for (const item of this.containerElement.children) {
      this.rectList.push(item.getBoundingClientRect())
    }
  }
  findElement(el) {
    if (el.className.split(' ').includes(this.targetElement)) return el
    const parent = el.parentElement
    if (!parent) return
    if (parent.className.split(' ').includes(this.targetElement)) {
      return parent
    }
    return this.findElement(parent)
  }
  onPointerDown(e) {
    const zoom = document.body.style.zoom
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (e.target === this.containerElement) return
    if (e.target.className.includes('el-checkbox__inner')) return
    if (e.target.className.includes('el-icon-delete')) return
    if (e.target.className.includes('iconfont')) return
    if (e.target.tagName === 'SPAN') return
    this.isPointerDown = true
    this.isMove = false
    this.isBeforeMove = true
    this.containerElement.setPointerCapture(e.pointerId)
    this.lastPointerMove.x = e.clientX / zoom
    this.lastPointerMove.y = e.clientY / zoom
    this.drag.element = this.findElement(e.target)
    this.drag.element.style = 'cursor: default;'
    this.drag.element.classList.add('active')
    this.drag.element.click()
    const index = [].indexOf.call(this.containerElement.children, this.drag.element)

    // 现位置
    this.drag.index = index
    // 之前位置
    this.drag.firstIndex = index

    for (const item of this.containerElement.children) {
      item.style.transition = 'transform 50ms'
      item.style.userSelect = 'none'
    }
  }
  onPointerMove(e) {
    if (this.isPointerDown) {
      // 移动之前
      if (this.isBeforeMove) {
        this.isBeforeMove = false
        this.onBeforeMoveStart(isMove => {
          this.isMove = isMove
        })
      }

      if (!this.isMove) return

      const zoom = document.body.style.zoom
      this.diff.x = e.clientX / zoom - this.lastPointerMove.x
      this.diff.y = e.clientY / zoom - this.lastPointerMove.y

      this.lastPointerMove.x = e.clientX / zoom
      this.lastPointerMove.y = e.clientY / zoom

      for (let i = 0; i < this.rectList.length; i++) {
        if (i !== this.drag.index && e.clientY / zoom > this.rectList[i].top && e.clientY / zoom < this.rectList[i].bottom) {
          if (this.drag.index < i) {
            for (let j = this.drag.index; j < i; j++) {
              if (j < this.drag.firstIndex) {
                this.containerElement.children[j].style.transform = 'translate3d(0, 0, 0)'
              } else {
                const x = this.rectList[j].left - this.rectList[j + 1].left
                const y = this.rectList[j].top - this.rectList[j + 1].top
                this.containerElement.children[j + 1].style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
              }
            }
            this.referenceElement = this.containerElement.children[i + 1]
          } else if (this.drag.index > i) {
            for (let j = i; j < this.drag.index; j++) {
              if (this.drag.firstIndex <= j) {
                this.containerElement.children[j + 1].style.transform = 'translate3d(0, 0, 0)'
              } else {
                const x = this.rectList[j + 1].left - this.rectList[j].left
                const y = this.rectList[j + 1].top - this.rectList[j].top
                this.containerElement.children[j].style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
              }
            }
            this.referenceElement = this.containerElement.children[i]
          }
          const x = this.rectList[i].left - this.rectList[this.drag.firstIndex].left
          const y = this.rectList[i].top - this.rectList[this.drag.firstIndex].top
          this.drag.element.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
          this.drag.index = i
          break
        }
      }
    }
  }
  onPointerUp() {
    if (this.isPointerDown) {
      this.isPointerDown = false
      this.drag.element.style = ''
      this.drag.element.classList.remove('active')
      for (const item of this.containerElement.children) {
        item.style.transition = 'none'
        item.style.transform = 'translate3d(0, 0, 0)'
      }
      if (this.drag.index === this.drag.firstIndex) return

      if (this.referenceElement === null) return
      this.containerElement.insertBefore(this.drag.element, this.referenceElement)
      this.onEnd(this.drag.index, this.drag.firstIndex)
    }
  }
  bindEventListener() {
    this.containerElement?.addEventListener('pointerdown', this.onPointerDown.bind(this))
    this.containerElement?.addEventListener('pointermove', this.onPointerMove.bind(this))
    this.containerElement?.addEventListener('pointerup', this.onPointerUp.bind(this))
    window.addEventListener('resize', this.getRectList.bind(this))
  }
  destroy() {
    this.containerElement?.removeEventListener('pointerdown', this.onPointerDown.bind(this))
    this.containerElement?.removeEventListener('pointermove', this.onPointerMove.bind(this))
    this.containerElement?.removeEventListener('pointerup', this.onPointerUp.bind(this))
    window.removeEventListener('resize', this.getRectList.bind(this))
  }
}

export default Draggable
