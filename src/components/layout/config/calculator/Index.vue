<template>
  <div class="calculator-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="title" :visible.sync="dialogVisible" width="960px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
      <div class="calculator">
        <div class="calculator-left">
          <ms-subtitle title="" slotLayout="left" style="height:32px;line-height:32px">
            <div style="display:flex;flex:1;align-items:center;justify-content: space-between;margin-left:5px;">
              <div @click="testScript" style="display: flex;align-items: center;width: 200px; cursor: pointer">
                <div class="icon select"></div>
                <span style="font-size:12px">运行</span>
              </div>
              <insert-index @eventChange="eventInsertChange"></insert-index>
            </div>
          </ms-subtitle>
          <div class="calculator-content">
            <el-input ref="msTextarea" class="ms-textarea" type="textarea" resize="none" v-model="calculatorContent"></el-input>
          </div>
        </div>
        <div class="calculator-right">
          <config-search-index @dbclick="eventSelectProject" :only-key="onlyKey" ref="configSearchIndex" @eventSelectChange="selectChange" :is-dbclick="true" :menuList="menuList" @menu-click="menuClick" :menuType="2"></config-search-index>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ConfigSearchIndex from '@/components/layout/config/search/Index.vue'
import InsertIndex from './components/Index.vue'

export default {
  name: 'CalculatorIndex',
  components: {
    ConfigSearchIndex,
    InsertIndex
  },
  props: {
    // menuList: {
    //   type: Array,
    //   default: () => []
    // }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      onlyKey: 'uid',
      selectNode: {},
      contentArr: [],
      calculatorContent: '',
      deptList: [],
      menuList: [
        {
          label: '最大值',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '最小值',
          icon: require('@/assets/ico/right-modify.svg')
        },
        {
          label: '临界最大值',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '临界最小值',
          icon: require('@/assets/ico/right-modify.svg')
        }
      ],
      title: ''
    }
  },
  beforeCreate() {},
  created() {},
  mounted() {
    this.getTreeDataList()
  },
  watch: {},
  methods: {
    setShow(str, value) {
      this.title = str
      this.calculatorContent = value || ''
      this.dialogVisible = true
    },
    eventInsertChange(label) {
      this.insertInputTxt(`「${label}」`)
    },
    dialogOpen() {
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setDataList(this.deptList)
        this.$refs.msTextarea.focus()
      })
    },
    //获取科室树形列表
    getTreeDataList() {
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        if (res.deptList.length > 0) {
          res.deptList.forEach(item => {
            this.createKey(item)
          })
        }
        this.deptList = res.deptList
      })
    },
    //给项目添加唯一值
    createKey(obj) {
      if (obj.children === undefined) {
        obj.uid = this.$msSystem.uuid()
        return
      }
      obj.children.forEach(it => {
        this.createKey(it)
      })
    },
    selectChange(node) {
      if (node.children) {
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(this.selectNode?.uid)
        })
        return
      }
      this.selectNode = node
    },
    // 测试脚本运行
    testScript() {
      // 脚本替换处理
      this.flag = true
      const scriptStr = this.handlerScriptReplace()
      if (!scriptStr && this.calculatorContent) {
        this.flag = false
        return this.$msSystem.message('表达式运行报错！', 'error')
      }
      try {
        const res = this.$msBases.scriptStr({}, scriptStr)
        eval(scriptStr)
        this.$msSystem.message('表达式运行成功！', 'success')
      } catch (error) {
        this.flag = false
        this.$msSystem.message('表达式运行报错！', 'error')
      }
    },

    handlerScriptReplace() {
      const scriptStr = this.calculatorContent
      if (!scriptStr) return ''
      // 对脚本进行正则匹配得到包含「」的数组
      const formulaMatch = scriptStr.replace(/「.*?」/g, item => {
        let item1 = ''
        if (item) {
          item1 = item.replace('「', '').replace('」', '')
          if (item1.indexOf('「') !== -1) {
            item1 = '--'
          } else if (item1.indexOf(':') >= 0 && item1.split(':').length > 1 && item1.split(':')[1].trim() !== '') {
            item1 = 1
          } else {
            if (['骨导', '气导', '性别', '年龄', '婚姻状况'].includes(item1)) {
              item1 = 1
            } else {
              item1 = '--'
            }
          }
        }
        return item1
      })
      // 此时得到的脚本为没有特殊符号的脚本，如果有则代表有不完全匹配的情况。
      if (formulaMatch.indexOf('「') != -1 || formulaMatch.indexOf('」') != -1 || formulaMatch.indexOf('--') != -1) return ''
      return formulaMatch
    },

    //右键菜单点击
    menuClick(index, node, label) {
      this.insertInputTxt(`「${label}-${node.data.bhkitmName}:${node.data.bhkitmCode}」`)
    },

    //选择项目
    eventSelectProject(data) {
      const currentNode = this.$refs.configSearchIndex.getNode(data)
      if (currentNode.childNodes && currentNode.childNodes.length > 0) {
        return
      }

      if (!data.bhkitmName) return
      const str = '「' + data.bhkitmName + ':' + data.bhkitmCode + '」'
      this.insertInputTxt(str)

      // this.contentArr.push(str)
    },

    insertInputTxt(insertTxt) {
      const elInput = this.$refs.msTextarea.$el.firstElementChild
      const startPos = elInput.selectionStart
      const endPos = elInput.selectionEnd
      if (startPos === undefined || endPos === undefined) return
      const txt = elInput.value
      const result = txt.substring(0, startPos) + insertTxt + txt.substring(endPos)
      elInput.value = result
      elInput.focus()
      this.$nextTick(() => {
        elInput.selectionStart = startPos + insertTxt.length
        elInput.selectionEnd = startPos + insertTxt.length
      })
      this.calculatorContent = elInput.value
    },

    //确认
    sure() {
      this.testScript()
      if (!this.flag) {
        return
      }
      this.$emit('getCalculatorContent', this.calculatorContent)
      this.dialogVisible = false
    },

    dialogClose() {
      this.contentArr = []
      this.selectNode = {}
      this.calculatorContent = ''
      this.$refs.configSearchIndex.setCurrentNode()
    },
    setCalculatorContent(val) {
      this.calculatorContent = val
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.calculator {
  display: flex;
  width: 100%;
  height: 100%;
  &-left {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 0;
    .calculator-content {
      box-sizing: border-box;
      flex: 1;
      height: 0;
      padding: 8px 12px;
    }
    .calculator-panel {
      box-sizing: border-box;
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      padding: 0 8px;
      background: #f2f7f9;
      border-top: 1px solid #c6cfde;
      .btn-box {
        width: 20%;
        height: 32px;
        padding: 0 4px;
        margin: 8px 0;
        .btn {
          width: 100%;
          height: 100%;
          font-family: 'Harmony Bold', 'Microsoft YaHei', '微软雅黑';
          font-size: 20px;
          font-weight: 600;
          line-height: 32px;
          text-align: center;
          text-shadow: 0 1px 1px 0 rgba(88, 98, 114, 0.4), 0.5px 0 0 0 #a2adc2 inset;
          cursor: pointer;
          background: linear-gradient(180deg, #fff, #f2f7f9);
          border-radius: 4px;
          box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.2);
          &:active {
            background: linear-gradient(180deg, #fff, #f2f7f9);
            background-blend-mode: normal !important;
            box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
          }
          &.disabled {
            color: #c0c4cc;
            cursor: not-allowed !important;
            &:active {
              background: linear-gradient(180deg, #fff, #f2f7f9);
              background-blend-mode: normal;
              box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.2) !important;
            }
          }
        }
        .operate-btn {
          background: linear-gradient(180deg, #fff, #d1e2f2);
        }
      }
    }
  }
  &-right {
    width: 260px;
    // background: #f2f7f9;
    border-left: 1px solid #c6cfde;
    /deep/.config-search-index {
      background: transparent;
      .el-tree {
        background: transparent;
      }
    }
  }
  .icon {
    width: 17px;
    height: 17px;
    margin-right: 3px;
    &.select {
      background: url('../../../../assets/ico/ic_order.svg') center center no-repeat;
    }
  }
  /deep/ .ms-textarea {
    width: 100% !important;
    height: 100% !important;
    textarea {
      height: 100% !important;
      overflow-y: auto !important;
      &::-webkit-scrollbar {
        width: 0 !important;
        background: transparent !important;
      }
    }
  }
}
</style>
