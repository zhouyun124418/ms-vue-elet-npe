<template>
  <div class="selecteditor-index">
    <div class="ms-wangeditor-index">
      <el-button class="ms-button ms-button-24" style="margin-left: 5px;" type="primary" @click="gettext()">提交</el-button>
      <el-divider class="ms-divider" />
      <div class="ms-box">
        <MsWangeditor ref="testMsWangeditor" placeholder="请输入" :uploadImgMaxSize="4" :uploadImgAccept="['jpg', 'jpeg', 'png', 'gif', 'bmp']" :uploadImgMaxLength="5" :disable="false" />
      </div>
    </div>

  </div>
</template>

<script>
import MsWangeditor from '@/components/layout/wangeditor/Index.vue'
export default {
  name: 'SelecteditorIndex',
  components: {
    MsWangeditor,
  },
  props: {},
  data() {
    return {
      options: [],
    }
  },
  computed: {},
  methods: {
    // 模板回显到富文本中
    setdate(textsource) {
      let attr = textsource
      let regex = /\[(.+?)\]/g
      let arr1 = attr.match(regex)
      if (arr1) {
        for (let i = 0; i < arr1.length; i++) {
          let str1 = attr.replace(arr1[i], '|')
          attr = str1
        }
        let arr2 = attr.split('|')
        let arr3 = arr1
          .map(item => item.substr(1))
          .map(item => item.substring(0, item.length - 1))
          .map(item => item.split('|'))
        this.options = arr3
        let options = []

        arr2.forEach((item, index) => {
          if (index == 0) {
            options.push({
              text: item,
            })
          } else {
            options.push({
              option: arr3[index - 1],
              text: item,
            })
          }
        })
        let showtext = `
          <div style="height:28px;line-height:28px;font-size: 12px;">
              ${options.map((obj, index) => {
                return `${
                  obj.option
                    ? `<div style="display:inline-block;position:relative;">
                    <input readonly id="showselectname${index}" onclick=${'onchange' + index}() style="text-decoration: underline;margin:0px 2px; cursor:pointer;color:#3953B3!important;border:none;"></inp>
                    <ul id="appNamelist${index}" style="display:none;position:absolute;top:15px;left:-20px;background:#ffffff;cursor:pointer;box-shadow: 0px 1px 8px 0px rgba(182,182,182,0.40);z-index:100;">
                          ${obj.option &&
                            obj.option.map((item, ide) => {
                              return `<option id="item${'' + index + ide}" style="height:28px;line-height:28px;font-size:12px;padding:0px 8px;" onclick="click${'' + index + ide}()">${item}</option>`
                            })}
                        </ul>
                      </div>
                      `
                    : ''
                }${obj.text ? `<span>${obj.text}</span>` : '<span></span>'}`
              })}
          </div>
        `
        showtext = showtext.replaceAll('\n', '')
        showtext = showtext.replaceAll('>,<', ' ><')
        showtext = showtext.replace(/>[\t\s]*</gm, '><')
        this.$refs.testMsWangeditor.setHtml(showtext)
        // select选中选项的集合
        window.checked = []
        // 初始化select选中选项的集合
        arr3.forEach((item, index) => {
          window.checked[index] = item[0]
        })
        this.$nextTick(() => {
          window.checked.forEach((item, index) => {
            document.getElementById(`showselectname${index + 1}`).value = item
            document.getElementById(`showselectname${index + 1}`).style.width = item.length * 12 + 'px'
          })
        })
        options.forEach((item, index) => {
          let itemlength = 0
          item.option &&
            item.option.forEach((ite, ide) => {
              if (ite.length > itemlength) {
                itemlength = ite.length
              }
              item.length = itemlength
              let change = 'onchange' + (ide + 1)
              let click = 'click' + index + ide
              // 给select绑定事件
              window[change] = function() {
                let parentNode = document.getElementById(`showselectname${ide + 1}`).parentNode
                if (parentNode.childNodes[0].nodeType == 3) {
                  let spannode = document.createElement('span')
                  let spantext = parentNode.childNodes[0].textContent
                  spannode.innerText = spantext
                  parentNode.before(spannode)
                  parentNode.childNodes[0].remove()
                }
                window.clearstyle()
                if (document.getElementById(`appNamelist${ide + 1}`).style.display == 'block') {
                  document.getElementById(`appNamelist${ide + 1}`).style.display = 'none'
                  event.stopPropagation()
                } else {
                  if (window.appNamelist) {
                    document.getElementById(window.appNamelist).style.display = 'none'
                  }
                  window.appNamelist = `appNamelist${ide + 1}`
                  document.getElementById(`appNamelist${ide + 1}`).style.display = 'block'
                  event.stopPropagation()
                }
              }
              // 给select每个下拉选项绑定点击事件
              window[click] = function() {
                let val = document.getElementById(`${'item' + index + ide}`).innerHTML
                document.getElementById(`appNamelist${index}`).style.display = 'none'
                document.getElementById(`showselectname${index}`).value = val
                window.checked[index - 1] = document.getElementById(`showselectname${index}`).value
                document.getElementById(`showselectname${index}`).style.width = val.length * 12 + 'px'
                window.clearstyle()
                event.stopPropagation()
              }
              // 鼠标悬浮事件
              this.$nextTick(() => {
                if (document.getElementById(`${'item' + index + ide}`)) {
                  document.getElementById(`${'item' + index + ide}`).onmouseover = function() {
                    this.style.color = '#3953B3'
                    this.style.background = '#e9f3ff'
                  }
                  document.getElementById(`${'item' + index + ide}`).onmouseout = function() {
                    this.style.color = ''
                    this.style.background = ''
                  }
                }
              })
            })
        })
        options.forEach((item, index) => {
          if (item.length) {
            this.$nextTick(() => {
              // document.getElementById(`appNamelist${index}`).style.width = item.length * 14 + 'px'
            })
          }
        })
      } else {
        this.$refs.testMsWangeditor.setHtml(attr)
      }
    },
    // 返回的文本数据
    gettext() {
      // [江苏|浙江|安徽]省，[南京|苏州|无锡]市，[新吴|滨湖|惠山]区
      let option = this.options.map(item => {
        return item.join('')
      })
      let text = this.$refs.testMsWangeditor.getText().replaceAll(' ', '')
      let html = this.$refs.testMsWangeditor.getHtml()
      option.length > 0 &&
        option.forEach((item, index) => {
          text = text.replace(item, window.checked[index])
        })
      return { text, html }
    },
    setdisplay() {
      if (document.getElementById(window.appNamelist) && document.getElementById(window.appNamelist).style.display == 'block') {
        document.getElementById(window.appNamelist).style.display = 'none'
      }
      window.clearstyle()
    },
    // keydown事件
    setkeydown() {
      if (window.event.keyCode == 8) {
      }
      // 向上
      if (document.getElementById(window.appNamelist) && document.getElementById(window.appNamelist).style.display == 'block') {
        let showselect = document.getElementById(window.appNamelist).childNodes
        let previoussibling = document.getElementById(window.appNamelist).previousSibling
        if (window.event.keyCode == 38) {
          if (window.num !== null) {
            window.oldnum = window.num
            window.num--
            showselect[window.oldnum].style.backgroundColor = ''
            if (window.num < 0) {
              window.num = showselect.length - 1
            }
            showselect[window.num].style.backgroundColor = '#e9f3ff'
          } else {
            window.num = showselect.length - 1
            showselect[window.num].style.backgroundColor = '#e9f3ff'
          }
        }
        //向下
        if (window.event.keyCode == 40) {
          if (window.num !== null) {
            window.oldnum = window.num
            window.num++
            showselect[window.oldnum].style.backgroundColor = ''
            if (window.num >= showselect.length) {
              window.num = 0
            }
            showselect[window.num].style.backgroundColor = '#e9f3ff'
          } else {
            window.num = 0
            showselect[window.num].style.backgroundColor = '#e9f3ff'
          }
        }
        // enter
        if (window.event.keyCode == 13) {
          document.getElementById(window.appNamelist).style.display = 'none'
          previoussibling.value = showselect[window.num].innerText
          previoussibling.style.width = showselect[window.num].innerText.length * 12 + 'px'
        }
        window.checked.forEach((item, index) => {
          if (document.getElementById(`showselectname${index + 1}`)) {
            window.checked[index] = document.getElementById(`showselectname${index + 1}`).value
          }
        })
      }
    },
    setkeyup() {
      if (window.event.keyCode == 8) {
        let ullist = document.getElementsByTagName('ul')
        let inputlist = document.getElementsByTagName('input')
        for (let i = 0; i < ullist.length; i++) {
          if (!ullist[i].previousSibling) {
            window.appNamelist = ''
            ullist[i].remove()
          }
        }
        for (let i = 0; i < inputlist.length; i++) {
          if (!inputlist[i].nextSibling) {
            window.appNamelist = ''
            inputlist[i].remove()
          }
        }
      }
    },
  },
  beforeCreate() {},
  created() {},
  mounted() {
    // 清除样式
    ;(window.clearstyle = function() {
      if (document.getElementById(window.appNamelist)) {
        document.getElementById(window.appNamelist).childNodes.forEach(item => {
          item.style.backgroundColor = ''
        })
      }
      window.num = null
      window.oldnum = 0
    }),
      window.addEventListener('click', this.setdisplay)
    window.num = null
    window.oldnum = 0
    window.addEventListener('keydown', this.setkeydown)
    window.addEventListener('keyup', this.setkeyup)
  },
  update() {},
  beforeDestroy() {
    window.removeEventListener('click', this.setdisplay)
    window.removeEventListener('keydown', this.setkeydown)
    window.removeEventListener('keyup', this.setkeyup)
  },
}
</script>

<style lang="less" scoped>
/deep/.ms-divider.el-divider.el-divider--horizontal {
  height: 0px !important;
  margin: 0px !important;
}
</style>
