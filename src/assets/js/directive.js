import Vue from 'vue'

import elDrag from './drag.js'
import elDragDialog from './fullScreen'
import elTwoDragDialog from './twoFullScreen'
import elHightLight from './highlight'

//添加标签事件绑定 可以移动弹窗
Vue.directive('el-drag', elDrag)

// 添加标签事件绑定，可以放大、移动弹窗
Vue.directive('el-drag-dialog', elDragDialog)

// 添加标签事件绑定，可以2级放大、移动弹窗
Vue.directive('el-twodrag-dialog', elTwoDragDialog)

// 编辑组件代码高亮
Vue.directive('el-hight-light', elHightLight)
