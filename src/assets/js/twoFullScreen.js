let nowHight = '85%',
  nowWidth = '80%'

const smallHight = '40%',
  smallWidth = '35%'

export default {
  // 绑定
  bind(el, binding, vnode, oldVnode) {
    const resizeEvent = new CustomEvent('drag-resize', {
      detail: '尺寸变化',
      bubbles: false
    })
    // 初始化不最大化
    el.fullscreen = 1

    let isShow = 1

    // eslint-disable-next-line no-unused-vars
    // 获取弹框头部（这部分可双击全屏）
    const dialogHeaderEl = el.querySelector('.el-dialog__header')
    let hasSetBodyHight = false
    // 弹窗
    const dragDom = el.querySelector('.el-dialog')
    el.style.overflow = 'initial'
    dragDom.className += ' el-drag-dialog'
    // 监听浏览器缩放
    const changeResize = () => {
      return (() => {
        if (isShow === 1) {
          dragDom.style.width = nowWidth
          dragDom.style.height = nowHight
        } else if (isShow === 2) {
          // 宽度变化
          dragDom.style.width = '100%'
          dragDom.style.height = '100%'
        } else {
          // 宽度变化
          dragDom.style.width = smallWidth
          dragDom.style.height = smallHight
        }
      })()
    }
    el.changeResize = changeResize
    // 监听浏览器窗口缩放
    window.addEventListener('resize', changeResize, false)
    // 给弹窗加上overflow auto；不然缩小时框内的标签可能超出dialog；
    // dragDom.style.overflow = 'auto'
    // 清除选择头部文字效果
    // eslint-disable-next-line no-new-func
    dialogHeaderEl.onselectstart = new Function('return false')
    // 头部加上可拖动cursor
    dialogHeaderEl.style.cursor = 'move'

    // 获取原有属性 ie dom元素.currentStyle 火狐谷歌 window.getComputedStyle(dom元素, null);
    const sty = dragDom.currentStyle || window.getComputedStyle(dragDom, null)

    // 头部插入最大化最小化元素
    const maxMin = document.createElement('button')
    maxMin.className += ' el-dialog__headerbtn el-full-screen'
    maxMin.innerHTML = '<i class=' + (el.fullscreen === 1 ? '"iconfont icon_maximize"' : el.fullscreen === 0 ? '"iconfont icon_maximize"' : '"iconfont icon_reduction"') + ' onMouseOver="this.style.color=\'#909399\'" onMouseOut="this.style.color=\'inherit\'"></i>'
    dialogHeaderEl.insertBefore(maxMin, dialogHeaderEl.childNodes[1])
    const moveDown = e => {
      // 鼠标按下，计算当前元素距离可视区的距离
      const disX = e.clientX - dialogHeaderEl.offsetLeft
      const disY = e.clientY - dialogHeaderEl.offsetTop
      // body当前宽、高
      const screenWidth = document.body.clientWidth
      const screenHeight = document.body.clientHeight
      // 对话框宽、高
      const dragDomWidth = dragDom.offsetWidth
      const dragDomheight = dragDom.offsetHeight
      // 左右边距
      const minDragDomLeft = dragDom.offsetLeft
      const maxDragDomLeft = screenWidth - dragDom.offsetLeft - dragDomWidth
      // 上下边距
      const minDragDomTop = dragDom.offsetTop
      const maxDragDomTop = screenHeight - dragDom.offsetTop - dragDomheight
      // 获取到的值带px 正则匹配替换
      let styL, styT

      // 注意在ie中 第一次获取到的值为组件自带50% 移动之后赋值为px
      if (sty.left.includes('%')) {
        styL = +document.body.clientWidth * (+sty.left.replace(/\\%/g, '') / 100)
        styT = +document.body.clientHeight * (+sty.top.replace(/\\%/g, '') / 100)
      } else {
        styL = +sty.left.replace(/\px/g, '')
        styT = +sty.top.replace(/\px/g, '')
      }

      document.onmousemove = function(e) {
        // 通过事件委托，计算移动的距离
        let left = e.clientX - disX
        let top = e.clientY - disY

        // 边界处理
        if (-left > minDragDomLeft) {
          left = -minDragDomLeft
        } else if (left > maxDragDomLeft) {
          left = maxDragDomLeft
        }

        if (-top > minDragDomTop) {
          top = -minDragDomTop
        } else if (top > maxDragDomTop) {
          top = maxDragDomTop
        }
        // 移动当前元素
        dragDom.style.left = `${left + styL}px`
        dragDom.style.top = `${top + styT}px`

        // 将此时的位置传出去
        // binding.value({x:e.pageX,y:e.pageY})
      }
      document.onmouseup = function(e) {
        document.onmousemove = null
        document.onmouseup = null
      }
    }
    dialogHeaderEl.onmousedown = moveDown

    // 设置最大化、最小化
    function setMaxMin() {
      if (el.fullscreen == 0) {
        const i = maxMin.querySelector('.icon_reduction')
        i.classList.remove('icon_reduction')
        i.classList.add('icon_maximize')
        maxMin.innerHTML = '<i class="iconfont icon_maximize"></i>'
        dragDom.style.height = nowHight
        dragDom.style.width = nowWidth
        dragDom.style.marginTop = window.innerHeight * 0.07 + 'px'
        el.fullscreen = 1
        dialogHeaderEl.style.cursor = 'move'
        dialogHeaderEl.onmousedown = moveDown
        hasSetBodyHight = false
        isShow = 1
      } else if (el.fullscreen == 2) {
        const i = maxMin.querySelector('.icon_zuixiaohua')
        i.classList.remove('icon_zuixiaohua')
        i.classList.add('icon_reduction')
        maxMin.innerHTML = '<i class="iconfont icon_reduction"></i>'
        dragDom.style.height = smallHight
        dragDom.style.width = smallWidth
        dragDom.style.marginTop = window.innerHeight * 0.15 + 'px'
        el.fullscreen = 0
        dialogHeaderEl.style.cursor = 'move'
        dialogHeaderEl.onmousedown = moveDown
        hasSetBodyHight = false
        isShow = 0
      } else {
        const i = maxMin.querySelector('.icon_maximize')
        i.classList.remove('icon_maximize')
        // i.classList.add('icon_reduction')
        i.classList.add('icon_zuixiaohua')
        dragDom.style.left = 0
        dragDom.style.top = 0
        dragDom.style.height = window.innerHeight + 'px'
        dragDom.style.maxHeight = '100%'
        dragDom.style.width = '100%'
        dragDom.style.marginTop = 0
        el.fullscreen = 2
        dialogHeaderEl.style.cursor = 'initial'
        dialogHeaderEl.onmousedown = null
        if (!hasSetBodyHight) {
          const footerHeight = dragDom.querySelector('.el-dialog__footer') && dragDom.querySelector('.el-dialog__footer').offsetHeight
          if (dragDom.querySelector('.el-dialog__body')) {
            dragDom.querySelector('.el-dialog__body').style.height = 'calc(100% - ' + (dialogHeaderEl.offsetHeight + footerHeight) + 'px)'
          }

          hasSetBodyHight = true
        }
        isShow = 2
      }
      el.dispatchEvent(resizeEvent)
    }
    // 默认最大化
    if (binding.value && binding.value.fullScreen) {
      setMaxMin()
    }
    // 点击放大缩小效果
    maxMin.onclick = setMaxMin
    // 双击头部效果
    dialogHeaderEl.ondblclick = setMaxMin
  },

  // 模板
  componentUpdated(el) {
    const dragDom = el.querySelector('.el-dialog')
    // 宽度变化
    const width = document.body.clientWidth
    const newNowWidth = dragDom.offsetWidth >= width ? width : dragDom.offsetWidth
    const height = document.body.clientHeight
    const newNowHight = dragDom.offsetHeight >= height ? height * 0.9 : dragDom.offsetHeight
    dragDom.style.width = newNowWidth === 0 ? width * 0.8 + 'px' : newNowWidth + 'px'
    dragDom.style.height = newNowHight === 0 ? height * 0.85 + 'px' : newNowHight + 'px'
    nowWidth = newNowWidth === 0 ? '80%' : ((newNowWidth * 100) / width).toFixed(2) + '%'
    nowHight = newNowHight === 0 ? '85%' : ((newNowHight * 100) / height).toFixed(2) + '%'
  },

  // 移除bind时绑定的事件监听器
  unbind(el) {
    window.removeEventListener('resize', el.changeResize)
  }
}
