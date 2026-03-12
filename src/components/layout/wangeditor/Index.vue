<template>
  <div id="wangeditor_id" class="ms-wangeditor" :class="{ disablestyle: disable }">
    <slot />
  </div>
</template>

<script>
import Wangeditor from 'wangeditor'
export default {
  name: 'MsWangeditor',
  props: {
    height: {
      type: Number,
      default: 500,
    },
    placeholder: {
      type: String,
      default: '请输入',
    },
    uploadImgMaxSize: {
      type: Number,
      default: 10,
    },
    uploadImgAccept: {
      type: Array,
      default: () => ['jpg', 'jpeg', 'png', 'gif', 'bmp'],
    },
    uploadImgMaxLength: {
      type: Number,
      default: 5,
    },
    disable: {
      type: Boolean,
      default: false,
    },
    disabledMenus: {
      type: Array,
      default: () => ['head', 'bold', 'fontSize', 'italic', 'underline', 'strikeThrough', 'indent', 'lineHeight', 'fontColor', 'foreColor', 'fontName', 'backColor', 'link', 'list', 'todo', 'justify', 'quote', 'emoticon', 'image', 'video', 'table', 'splitLine', 'undo', 'redo', 'code'],
    },
  },
  data() {
    return {
      // idVariable: 'wangeditor_' + this.$msSystem.uuid(),
      editor: null,
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initWangeditor()
    })
  },
  watch: {
    disable: {
      handler(newV) {
        if (newV) {
          this.$nextTick(() => {
            this.editor.disable()
          })
        } else {
          this.editor.enable()
        }
      },
    },
  },
  methods: {
    initWangeditor() {
      this.editor = new Wangeditor(`#wangeditor_id`)
      // 菜单栏删除上传视频 配置菜单栏，设置不需要的菜单
      this.editor.config.excludeMenus = this.disabledMenus
      // 配置全屏功能按钮是否展示
      this.editor.config.showFullScreen = false
      // 设置编辑区域高度为 500px
      this.editor.config.height = this.height
      // 使用 placeholder
      this.editor.config.placeholder = this.placeholder
      this.editor.config.zIndex = 1
      // 上传图片
      // 限制图片大小
      this.editor.config.uploadImgMaxSize = this.uploadImgMaxSize * 1024 * 1024
      // 限制图片类型 默认['jpg', 'jpeg', 'png', 'gif', 'bmp']
      this.editor.config.uploadImgAccept = this.uploadImgAccept
      // 限制一次最多能传几张图片
      this.editor.config.uploadImgMaxLength = this.uploadImgMaxLength
      // base64 保存图片 uploadImgShowBase64（base64 格式）和 uploadImgServer（上传图片到服务器）两者不能同时使用！！！
      // editor.config.uploadImgServer = '/upload-img'
      this.editor.config.uploadImgShowBase64 = true
      // 关闭样式过滤。
      this.editor.config.pasteFilterStyle = false
      // 忽略粘贴内容中的图片
      this.editor.config.pasteIgnoreImg = true
      // 配置 onchange 回调函数
      this.editor.config.onchange = this.changeHtml
      // 自定义弹出框
      this.editor.config.customAlert = str => {
        this.$msSystem.message(str, 'error')
      }
      // 创建
      this.editor.create()
      // 禁用编辑器 解除禁用
      if (this.disable) {
        this.editor.disable()
      } else {
        this.editor.enable()
      }
    },
    changeHtml(newHtml) {
      this.$emit('change', newHtml)
      if (newHtml) return
      if (newHtml === '') return
      this.editor.txt.html('')
    },
    setHtml(content) {
      this.$nextTick(() => {
        this.editor.txt.html(content)
      })
    },
    getHtml() {
      return this.editor.txt.html()
    },
    getText() {
      return this.editor.txt.text()
    },
  },
  beforeDestroy() {
    if (!this.editor) return
    this.editor.destroy()
    this.editor = null
  },
}
</script>

<style lang="less" scoped>
/deep/.w-e-text {
  i {
    font-style: italic !important;
  }
  ul li {
    list-style: square;
  }
  ol li {
    list-style: decimal;
  }
}
.disablestyle {
  /deep/.w-e-toolbar,
  /deep/.w-e-text {
    /* 改为透明 */
    background-color: #f2f7f9 !important;
    cursor: not-allowed;
  }
}
/* 滚动条的宽度 */
/deep/.w-e-content-mantle::-webkit-scrollbar,
/deep/.w-e-text::-webkit-scrollbar {
  width: 8px !important;
  height: 8px !important;
}

/* 滚动条的滑块 */
/deep/.w-e-content-mantle::-webkit-scrollbar-thumb,
/deep/.w-e-text::-webkit-scrollbar-thumb {
  background-color: #d8d8d8 !important;
  border-radius: 18px !important;
}

/deep/.w-e-content-mantle::-webkit-scrollbar-thumb:hover,
/deep/.w-e-text::-webkit-scrollbar-thumb:hover {
  background-color: #b3b3b3 !important;
}

/deep/.w-e-text-container .placeholder {
  color: #aaaaaa !important;
}

/* table 样式 */
table {
  border-top: 1px solid #ccc;
  border-left: 1px solid #ccc;
}

table td,
table th {
  border-bottom: 1px solid #ccc;
  border-right: 1px solid #ccc;
  padding: 3px 5px;
}

table th {
  border-bottom: 2px solid #ccc;
  text-align: center;
}

/* blockquote 样式 */
blockquote {
  display: block;
  border-left: 8px solid #d0e5f2;
  padding: 5px 10px;
  margin: 10px 0;
  line-height: 1.4;
  font-size: 100%;
  background-color: #f1f1f1;
}

/* code 样式 */
code {
  display: inline-block;
  *display: inline;
  *zoom: 1;
  background-color: #f1f1f1;
  border-radius: 3px;
  padding: 3px 5px;
  margin: 0 3px;
}

pre code {
  display: block;
}

/* ul ol 样式 */
ul,
ol {
  margin: 10px 0 10px 20px;
}
</style>

<style lang="less"></style>
