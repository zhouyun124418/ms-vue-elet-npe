<template>
  <div class="dropdowneditor-index">
    <MsWangeditor ref="testMsWangeditor" placeholder="请输入" :height="height" @change="changeEditor" :class="{ 'text-error': error, 'text-disable': disable }" />
  </div>
</template>

<script>
import MsWangeditor from '@/components/layout/wangeditor/Index.vue'

export default {
  name: 'DropdowneditorIndex',
  components: {
    MsWangeditor,
  },
  props: {
    height: {
      type: Number,
      default: 500,
    },
    disable: {
      type: Boolean,
      default: false,
    },
    error: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      templateText: '',
      htmlElement: [],
    }
  },
  watch: {
    disable() {
      this.$nextTick(() => {
        this.setSelectDisable()
      })
    },
  },
  computed: {},
  mounted() {},
  methods: {
    setTemplate(templateStr) {
      this.templateText = templateStr
      this.initTemplate()
    },
    // 模版初始化
    initTemplate() {
      this.htmlElement = this.parseTemplate(this.templateText, 0)
      this.initEditor()
    },
    // 追加模版
    appendTemplate(templateStr) {
      let editorDetail = JSON.parse(this.getEditorDetail())
      let elements = this.parseTemplate(templateStr, this.htmlElement.length)
      this.$nextTick(() => {
        editorDetail.htmlElement = editorDetail.htmlElement.concat(elements)
        let htmlInfo = editorDetail.htmlInfo
        let newHtmlInfo = this.generateHtml(elements)
        if (htmlInfo.endsWith('</p>')) {
          editorDetail.htmlInfo = htmlInfo.substring(0, htmlInfo.length - 4) + newHtmlInfo.substring(3)
        } else {
          editorDetail.htmlInfo = htmlInfo + newHtmlInfo
        }
        this.setEditorDetail(JSON.stringify(editorDetail))
      })
    },
    // 解析模版方法抽离
    parseTemplate(template, elementNum) {
      let elements = []
      let regex = /\[(.+?)\]/g
      let arr1 = template.match(regex)
      if (arr1) {
        let start = 0
        for (let i = 0; i < arr1.length; i++) {
          let str = arr1[i]
          let strIndexStart = template.indexOf(str)
          let strIndexEnd = strIndexStart + str.length
          // 普通文本部分
          let text = template.substring(start, strIndexStart)
          elements.push({
            type: 0,
            index: elementNum++,
            text: text,
          })
          elements.push({
            type: 1,
            index: elementNum,
            text: this.makeSelect(str, elementNum),
          })
          elementNum++
          start = strIndexEnd
        }
        let textEnd = template.substring(start, template.length)
        elements.push({
          type: 0,
          index: elementNum++,
          text: textEnd,
        })
      } else {
        elements.push({
          type: 0,
          index: elementNum++,
          text: template,
        })
      }
      return elements
    },
    // 生成文本编辑器内容
    initEditor() {
      this.$refs.testMsWangeditor.setHtml(this.generateHtml(this.htmlElement))
      this.$nextTick(() => {
        this.setSelectDisable()
      })
    },
    // 根据element 生成html
    generateHtml(elements) {
      let htmlDiv = '<p>'
      for (let i = 0; i < elements.length; i++) {
        let element = elements[i]
        htmlDiv += element.text
      }
      htmlDiv += '</p>'
      return htmlDiv
    },
    // 生成下拉框
    makeSelect(options, index) {
      let arr2 = options
        .replace('[', '')
        .replace(']', '')
        .split('|')
      let selectHtml = '<select id="select' + index + '" class="ms-select-drop">'
      for (let i = 0; i < arr2.length; i++) {
        let str = arr2[i]
        selectHtml += '<option>' + str + '</option>'
      }
      selectHtml += '</select>'
      return selectHtml
    },
    // 获取文本编辑器文本
    getText() {
      let htmlDiv = this.$refs.testMsWangeditor.getHtml()
      htmlDiv = htmlDiv.replaceAll(' disabled="disabled"', '')
      for (let i = 0; i < this.htmlElement.length; i++) {
        let element = this.htmlElement[i]
        if (element.type === 1) {
          let select = this.getSelectElement('select' + element.index)
          if (select) {
            let str = select.options[select.selectedIndex].text
            htmlDiv = htmlDiv.replace(element.text, str)
          }
        }
      }
      htmlDiv = htmlDiv
        .replaceAll('<p>', '')
        .replaceAll('</p>', '')
        .replaceAll('<br/>', '\n')
      return htmlDiv
    },
    // 获取编辑器回显信息
    getEditorDetail() {
      let data = {
        htmlInfo: this.$refs.testMsWangeditor.getHtml(),
        htmlElement: this.htmlElement,
      }
      let selectDataList = []
      for (let i = 0; i < this.htmlElement.length; i++) {
        let element = this.htmlElement[i]
        if (element.type === 1) {
          let select = this.getSelectElement('select' + element.index)
          if (select) {
            selectDataList.push(select.selectedIndex)
          }
        }
      }
      data.selectDataList = selectDataList
      return JSON.stringify(data)
    },
    // 根据详情信息回显
    setEditorDetail(editorDetail) {
      if (editorDetail) {
        let data = JSON.parse(editorDetail)
        this.$refs.testMsWangeditor.setHtml(data.htmlInfo)
        this.htmlElement = data.htmlElement
        let selectDataList = data.selectDataList
        this.$nextTick(() => {
          let dataIndex = 0
          for (let i = 0; i < this.htmlElement.length; i++) {
            let element = this.htmlElement[i]
            if (element.type === 1 && dataIndex < selectDataList.length) {
              let select = this.getSelectElement('select' + element.index)
              if (select) {
                select.options[selectDataList[dataIndex]].selected = true
              }
              dataIndex++
            }
          }
          this.setSelectDisable()
        })
      } else {
        this.setTemplate('')
      }
    },
    getSelectElement(id) {
      let doc = document.getElementsByClassName('w-e-content-mantle')[0]
      if (doc) {
        return document.querySelector('div.w-e-content-mantle select[id=' + id + ']')
      } else {
        return document.getElementById(id)
      }
    },
    setSelectDisable() {
      // 输入框禁用
      let editor = document.getElementsByClassName('w-e-text')
      if (editor) {
        for (let i = 0; i < editor.length; i++) {
          editor[i].setAttribute('contenteditable', this.disable ? 'false' : 'true')
        }
      }
      // 选择禁用
      for (let i = 0; i < this.htmlElement.length; i++) {
        let element = this.htmlElement[i]
        if (element.type === 1) {
          let select = this.getSelectElement('select' + element.index)
          if (select) {
            if (this.disable) {
              select.setAttribute('disabled', 'disabled')
              select.removeEventListener('change', this.changeEditor)
            } else {
              select.removeAttribute('disabled')
              select.addEventListener('change', this.changeEditor)
            }
          }
        }
      }
    },
    changeEditor() {
      this.$emit('change', this.getEditorDetail())
    },
  },
}
</script>

<style lang="less">
.ms-select-drop {
  -webkit-appearance: none;
  font-size: 12px;
  padding: 0 7px;
  border: none;
  color: #3a8ee6;
  font-weight: bold;
}

.ms-select-drop option {
  color: black;
  background: #dedede;
  line-height: 10px;
  font-size: 12px;
}

.ms-wangeditor p {
  //font-size: 12px !important;
}

.w-e-toolbar {
  display: none;
}

.w-e-text-container {
  border-radius: 4px;
  border-top: 1px solid #c9d8db !important;
}

.w-e-text-container p {
  color: #202937 !important;
  font-size: 12px !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
}

.w-e-text p {
  color: #202937 !important;
  font-size: 12px !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
}

.w-e-text-container .placeholder {
  font-size: 12px !important;
}

.text-error .w-e-text-container {
  border-color: #ff404f !important;
}

.text-disable .w-e-text {
  background: rgb(237, 237, 237);
  cursor: not-allowed;
  user-select: none;
}
</style>
