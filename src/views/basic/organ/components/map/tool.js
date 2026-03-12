class CustomerOverly extends TMap.DOMOverlay {
  constructor(options) {
    super(options)
  }

  onInit(options) {
    this.content = options.content
    this.position = options.position
  }

  // 销毁时需要删除监听器
  onDestroy() {
    this.dom = null
  }

  // 创建气泡DOM元素
  createDOM() {
    this.dom = document.createElement('div')
    //设置DOM样式
    this.dom.setAttribute('class', 'dom_overlay_customer')
    this.dom.innerHTML = this.content
    return this.dom
  }

  // 更新
  updateDOM() {
    if (!this.map) {
      return
    }
    // 经纬度坐标转容器像素坐标
    const pixel = this.map.projectToContainer(this.position)
    // 使文本框中心点对齐经纬度坐标点
    const left = pixel.getX() - this.dom.clientWidth / 2 + 'px'
    const top = pixel.getY() - this.dom.clientHeight / 2 + 'px'
    this.dom.style.transform = `translate(${left}, ${top})`
  }

  // 更新内容
  updateContent(content) {
    this.dom.innerHTML = content
  }
}
export default CustomerOverly
