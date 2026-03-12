<template>
  <!-- 自定义多选组件 -->
  <div class="multiple-select-index">
    <el-tooltip class="item" :content="inputText" :disabled="inputText === undefined || inputText === null || inputText.trim() === ''" placement="top" slot="reference">
      <div>
        <el-popover ref="pop" popper-class="multiple-select-popover" placement="bottom" :width="popoverWidth" trigger="click" @show="showPopover" @hide="hidePopover" :visible-arrow="false" :popper-options="boundaries">
          <div class="multiple-select-main">
            <div style="flex: 1;height: 0;">
              <ms-scrollbar-y class="multiple-select-main-scrol" style="height:100%">
                <div class="multiple-select-item" v-for="(item, index) in multDataListTemp" :key="index">
                  <div>
                    <el-checkbox class="ms-checkbox" v-model="item.checked" @change="multipleSelectChange"></el-checkbox>
                  </div>
                  <div @click="clickItem(item)">{{ item[defaultProps.lable] }}</div>
                </div>
              </ms-scrollbar-y>
            </div>
            <div class="multiple-select-bottom" v-show="multDataListTemp.length > 0 && allCheck">
              <el-button type="text" @click="allCheckAction(true)">全选</el-button>
              <el-button type="text" @click="allCheckAction(false)">清空</el-button>
            </div>
            <div class="multiple-select-empty" v-if="multDataListTemp.length === 0">无数据</div>
          </div>
          <el-input v-if="!disabled" :name="inputName" class="ms-input multiple-select-input" style="width: 100% !important;" clearable slot="reference" v-model="inputText" readonly :disabled="disabled" :placeholder="placeholder">
            <i slot="suffix" v-if="!inputText" :class="popoverVisible ? 'el-input__icon el-icon-caret-top' : 'el-input__icon el-icon-caret-top multipe-icon-transform'"></i>
            <i slot="suffix" v-if="!!inputText" class="el-input__icon el-icon-error" @click.stop="allCheckAction(false)"></i>
          </el-input>
        </el-popover>
        <el-input v-if="disabled" class="ms-input multiple-select-input" style="width: 100% !important;" v-model="inputText" readonly :disabled="disabled"></el-input>
      </div>
    </el-tooltip>
  </div>
</template>
<script>
export default {
  name: 'multipleSelectIndex',
  props: {
    defaultProps: {
      lable: { type: String, required: false, default: 'lable' },
      value: { type: String, required: false, default: 'value' }
    },
    multDataList: {
      type: Array,
      default: () => []
    },
    value: {
      type: Array,
      default: () => []
    },
    placeholder: { type: String, required: false, default: '' },
    allCheck: { type: Boolean, required: false, default: false },
    disabled: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      inputName: 'multiple_select_' + this.$msSystem.uuid(),
      popoverVisible: false,
      // 展示选中内容的文本
      inputText: '',
      popoverWidth: '200',
      multipleData: [],
      valueTemp: [],
      multDataListTemp: [],
      boundaries: null
    }
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  watch: {
    value(newV) {
      this.valueTemp = newV || []
      this.initMultipleSelect()
    },
    multDataList(newV) {
      this.multDataListTemp = newV || []
      this.initMultipleSelect()
    }
  },
  methods: {
    // 默认选中
    initMultipleSelect() {
      const that = this
      const itemArr = []
      if (that.multDataListTemp) {
        that.multDataListTemp.forEach(item => {
          if (that.valueTemp.indexOf(item[that.defaultProps.value]) !== -1) {
            that.$set(item, 'checked', true)
            itemArr.push(item[that.defaultProps.lable])
          } else {
            that.$set(item, 'checked', false)
          }
        })
      }
      that.$set(that, 'inputText', itemArr.join('、'))
    },
    // 下拉展示前操作
    showPopover() {
      this.popoverWidth = document.getElementsByName(this.inputName)[0].clientWidth
      this.$emit('showPopover')
      this.popoverVisible = true
      setTimeout(() => {
        this.$refs.pop.updatePopper()
      }, 0)
    },
    hidePopover() {
      this.popoverVisible = false
    },
    clickItem(item) {
      this.$set(item, 'checked', !item.checked)
      this.multipleSelectChange()
    },
    // 多选改变事件
    multipleSelectChange() {
      this.valueTemp = []
      const inputlables = []
      if (this.multDataListTemp) {
        this.multDataListTemp.forEach(item => {
          if (item.checked) {
            this.valueTemp.push(item[this.defaultProps.value])
            inputlables.push(item[this.defaultProps.lable])
          }
        })
        this.inputText = inputlables.join('、')
      }
      this.$emit('change', this.valueTemp)
    },
    // 全选/反选
    allCheckAction(tag) {
      this.valueTemp = []
      const inputlables = []
      if (this.multDataListTemp) {
        this.multDataListTemp.forEach(item => {
          item.checked = tag
          if (item.checked) {
            this.valueTemp.push(item[this.defaultProps.value])
            inputlables.push(item[this.defaultProps.lable])
          }
        })
        this.inputText = inputlables.join('、')
      }
      this.$emit('change', this.valueTemp)
    },

    /**
     * 设置组件的下拉值以及回显值
     */
    setMultipSelectDataList(dataList, value) {
      this.multDataListTemp = dataList || []
      this.valueTemp = value || []
      this.initMultipleSelect()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.multiple-select-main {
  // max-height: 243px;
  height: 243px;
  display: flex;
  flex-direction: column;
  &-scrol {
    margin-top: 5px;
    margin-bottom: 5px;
  }
}
.multiple-select-item {
  display: flex;
  // height: 28px;
  padding: 0 8px;
  font-size: 12px;
  font-weight: 400;
  line-height: 30px;
  color: #202937;
  cursor: pointer;
  user-select: none;
  > div:first-child {
    margin-right: 8px;
  }
  > div:last-child {
    width: calc(100% - 20px);
    // overflow: hidden;
    // text-overflow: ellipsis;
    // white-space: nowrap;
  }
}
.multiple-select-item:hover {
  background: #f2f4f8 !important;
}
.multiple-select-bottom {
  height: 38px;
  line-height: 38px;
  text-align: center;
  border-top: 1px solid #d3dce6;
}
.multiple-select-bottom {
  height: 38px;
  line-height: 38px;
  text-align: center;
  border-top: 1px solid #d3dce6;
}
.multiple-select-empty {
  height: 28px;
  font-size: 12px;
  font-weight: 400;
  line-height: 23px;
  color: #999;
  text-align: center;
}
/deep/ .multiple-select-input .el-input__icon {
  line-height: 28px !important;
}
.multiple-select-input .el-icon-caret-top::before {
  color: #9caac2 !important;
}
.multiple-select-input .el-icon-error::before {
  font-size: 12px;
  color: #9caac2 !important;
  cursor: pointer;
}
.multipe-icon-transform {
  transform: rotateZ(180deg);
}
</style>

<style lang="less">
.multiple-select-popover {
  position: fixed !important;
  float: left !important;
  padding: 0 !important;
  margin-top: 2px !important;
}
</style>
