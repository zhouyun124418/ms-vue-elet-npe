<template>
  <el-tooltip placement="top" :disabled="!content">
    <template slot="content">
      <div :style="{ 'max-width': innerWidth + ' !important' }">{{ content }}</div>
    </template>
    <div class="cascader-plan-index">
      <el-cascader :style="{ width: innerWidth + ' !important' }" :ref="planCascader" :key="cascaderKey" class="ms-cascader ms-cascader-plan-cascader" popper-class="ms-cascader-popper" v-model="packageRids" :placeholder="placeholder" :options="packgeList" :props="freeProps" filterable :filter-method="filterNodeMethod" collapse-tags clearable @remove-tag="removeTag"></el-cascader>
    </div>
  </el-tooltip>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'CascaderPlanIndex',
  model: {
    prop: 'values',
    event: 'change'
  },
  props: {
    placeholder: {
      type: String,
      default: '请选择'
    },
    ginsengInfo: {
      type: Object,
      default: () => ({})
    },
    values: {
      type: Array,
      default: () => []
    },
    innerWidth: {
      type: String,
      default: '256px'
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      planCascader: 'planCascader' + this.$msSystem.uuid(),
      peTypeKesList: [],
      freeProps: {
        expandTrigger: 'hover',
        label: 'progName',
        value: 'rid',
        children: 'children',
        multiple: true
      },
      cascaderKey: 1,
      packageRids: [],
      packgeList: [],
      content: ''
    }
  },
  watch: {
    packageRids: {
      handler(v) {
        if (!v) return
        const selectArr = []
        v.map(item => {
          selectArr.push(item && item[item.length - 1])
        })
        // 获取选择的tag内容
        this.getContent()
        this.$emit('change', selectArr)
      },
      deep: true
    },
    ginsengInfo: {
      handler(v) {
        this.getCrptAndCurrencyBhkSchList()
      },
      deep: true
    }
  },
  created() {
    // 获取套餐
    this.getCrptAndCurrencyBhkSchList()
  },
  mounted() {
    // 获取体检类型
    this.peTypeKesList = Tools.parameterList
  },
  methods: {
    // 获取选择的tag内容
    getContent() {
      this.content = ''
      // const arr = this.$refs[this.planCascader].getCheckedNodes()
      const arr = []
      this.packageRids.forEach(it => {
        const obj = this.packgeList.find(item => item.rid == it[0])
        obj.children &&
          obj.children.length > 0 &&
          obj.children.forEach(i => {
            if (i.rid == it[1]) {
              arr.push(i)
            }
          })
      })
      this.content = arr.map(e => e.progName).join('、')
    },
    // 树形节点过滤
    filterNodeMethod({ data }, keyword) {
      if (keyword === undefined || keyword === null || keyword === '') return true
      return data.progName.indexOf(keyword) !== -1 || data.pyxName.toUpperCase().indexOf(keyword.toUpperCase()) !== -1
    },
    // 过滤选中的数据
    filterSelectNode() {
      if (!this.packgeList.length) return
      const selectArr = []
      this.packgeList.map(item => {
        this.packageRids.map(e => {
          if (item.rid === e[0]) {
            if (item.children && item.children.length > 0) {
              item.children.map(i => {
                if (i.rid == e[1]) {
                  selectArr.push(e)
                }
              })
            }
          }
        })
      })
      // 过滤套餐选择
      this.packageRids = [...selectArr]
      ++this.cascaderKey
      if (!this.packageRids.length) {
        this.$refs[this.planCascader] && this.$refs[this.planCascader].panel && this.$refs[this.planCascader].panel.clearCheckedNodes()
      }
    },
    // 获取套餐列表
    getCrptAndCurrencyBhkSchList() {
      // this.$store.commit('ROUTER_LOADING', true)
      const data = {
        crptIdStr: (this.ginsengInfo && this.ginsengInfo.crptId) || null,
        peTypeList: (this.ginsengInfo && this.ginsengInfo.peType) || this.peTypeKesList.map(e => e.key).join(','),
        ifShowDisable: this.ginsengInfo.ifShowDisable !== undefined ? this.ginsengInfo.ifShowDisable : null //是否显示禁用套餐
      }
      this.$msSystem.get(this.api + '/npe/getCrptAndCurrencyBhkSchList-1', data, true, true, this.getCrptAndCurrencyBhkSchListSuccess, this.error)
    },
    getCrptAndCurrencyBhkSchListSuccess(data) {
      // this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        const crpSchList = data.crpSchList || []
        const currencySchList = data.currencySchList || []
        const newArr = crpSchList.concat(currencySchList) || []
        // 获取的套餐数据处理
        this.handlerTree(newArr)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 获取的套餐数据处理
    handlerTree(arr) {
      if (!arr.length) return []
      const temp = []
      arr.map(item => {
        item.progName = item.progName + (item.workStateName ? '/ ' + item.workStateName : '')
        const index = temp.findIndex(e => (e.peTypeList[0] === item.peTypeList[0] && e.peTypeList.length === 1 && item.peTypeList.length === 1) || (e.peTypeList.length > 1 && item.peTypeList.length > 1))
        if (index === -1) {
          temp.push({
            peTypeList: item.peTypeList || [],
            progName: this.peTypeFormatter(item.peTypeList),
            pyxName: this.$msBases.pyCamelChars(this.peTypeFormatter(item.peTypeList)),
            rid: `${item.peTypeList.join(',')}-${item.peTypeList.join(',')}`,
            children: [item],
            isLeaf: true
          })
        } else {
          // 处理子集
          temp[index].children.push(item)
        }
      })
      this.packgeList = [...temp]
      this.filterSelectNode()
    },
    // 体检类型过滤显示
    peTypeFormatter(peTypeList) {
      let str = ''
      for (let i = 0, len = this.peTypeKesList.length; i < len; i++) {
        if (peTypeList.length === 1 && this.peTypeKesList[i].key === peTypeList[0]) {
          str = this.peTypeKesList[i].value
        }
        if (peTypeList.length > 1) {
          str = '混合体检'
        }
      }
      return str
    },
    removeTag(V) {
      this.getContent()
    }
  }
}
</script>

<style lang="less" scoped>
.cascader-plan-index {
  white-space: nowrap !important;
  /deep/.ms-cascader.ms-cascader-plan-cascader {
    // width: 256px !important;
    user-select: none !important;
    .el-input {
      .el-input__inner {
        width: 100% !important;
        height: 28px !important;
        overflow: hidden !important;
        line-height: 28px !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
    }
  }
}
/deep/.ms-cascader {
  height: 28px !important;
  line-height: 28px !important;
  user-select: none !important;
  .el-input {
    .el-input__inner {
      height: 28px !important;
      padding: 0 26px 0 8px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 26px !important;
      color: #202937 !important;
      background: #fcfdff !important;
      border: 1px solid #c6cfde !important;
      border-radius: 4px !important;
      &:hover {
        border-color: #2683eb !important;
      }
      &:focus {
        border-color: #2683eb !important;
        outline: none !important;
        box-shadow: 0 0 6px 0 rgba(0, 98, 255, 0.3) !important;
      }
    }
    .el-input__suffix {
      // height: 28px !important;
      right: 0 !important;
      width: 26px !important;
      .el-icon-circle-close {
        line-height: 26px !important;
        transition: none !important;
        &::before {
          font-size: 12px !important;
          color: #a7acb3 !important;
          content: '' !important;
        }
      }
      .el-icon-arrow-down {
        line-height: 28px !important;
        transform: rotateZ(180deg);
        &::before {
          font-size: 15px !important;
          color: #9caac2 !important;
          content: '' !important;
        }
        &.is-reverse {
          transform: rotateZ(0);
        }
      }
    }
  }
  .el-cascader__tags {
    flex-wrap: unset !important;
    align-items: center !important;
    margin-left: 3px !important;
    overflow: auto !important;
    &::-webkit-scrollbar {
      height: 0 !important;
    }
    .el-cascader__search-input {
      margin: 2px 0 2px 6px !important;
      &::placeholder {
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        color: #999 !important;
      }
    }
    .el-tag {
      &.el-tag--info {
        height: 20px !important;
        padding: 0 6px !important;
        line-height: 20px !important;
        color: #202937 !important;
        background: #f2f4f8 !important;
        border: 0.5px solid #d8d8d8 !important;
        .el-tag__close {
          color: white !important;
          background: #a7acb3 !important;
        }
        .el-icon-close {
          transform: scale(0.65) !important;
        }
      }
    }
    .el-cascader__input {
      width: 0 !important;
      margin-left: 6px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      color: #202937 !important;
    }
  }
}

// 下拉选择器-菜单
/deep/.ms-cascader-popper {
  min-width: 340px !important;
  user-select: none !important;
  &.el-popper[x-placement^='bottom'] {
    margin-top: 2px !important;
    margin-bottom: 0 !important;
  }
  &.el-popper[x-placement^='top'] {
    margin-top: 0 !important;
    margin-bottom: 2px !important;
  }
  .popper__arrow {
    border-width: 0 !important;
    &::after {
      border-width: 0 !important;
    }
  }
}
/deep/.el-cascader .el-tag {
  max-width: 140px;
}
</style>

<style lang="less">
.ms-cascader-popper {
  .el-checkbox {
    height: 28px !important;
    margin-right: 0 !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #000 !important;
    user-select: none !important;
    .el-checkbox__input {
      .el-checkbox__inner {
        width: 16px !important;
        height: 16px !important;
        background: #fff !important;
        border: var(--checkboxInputInnerBorder) !important;
        border-radius: 2px !important;
        transition: none !important;
      }
      &.is-checked:not(.is-disabled) .el-checkbox__inner,
      &.is-indeterminate:not(.is-disabled) .el-checkbox__inner {
        background: var(--checkboxInputCheckedNotDisabledInnerBackground) !important;
        box-shadow: var(--checkboxInputCheckedNotDisabledInnerBoxShadow) !important;
        &::after {
          top: 2px !important;
          left: 5px !important;
        }
      }
      &.is-indeterminate:not(.is-disabled) .el-checkbox__inner::before {
        top: 6px !important;
      }
    }
  }
  .el-cascader-node,
  .el-cascader__suggestion-item,
  .el-cascader__empty-text {
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
  }
}
</style>
