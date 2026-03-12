<template>
  <el-dialog custom-class="ms-dialog" title="缺项处理" width="600px" :visible.sync="qxDialogVisible" :close-on-click-modal="false" @close="cancel()" v-el-drag top="5vh">
    <div class="handle-index-box">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding-top:8px">
        <div>
          <el-form-item label-width="80px" label="处理方式">
            <el-radio-group v-model="msForm.missItemOpType">
              <el-radio class="ms-radio" :label="1">统一处理</el-radio>
              <el-radio class="ms-radio" :label="2">选择项目处理</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="80px" label="项目结果" prop="missResult">
            <el-input style="width:500px !important" class="ms-input" v-model="msForm.missResult" placeholder="请输入" clearable></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="80px" label="备注" prop="rmk">
            <el-input style="width:500px !important" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable maxlength="100"></el-input>
          </el-form-item>
        </div>
        <!-- 选择项目处理 -->
        <div class="ms-popover-select-content" v-if="msForm.missItemOpType === 2">
          <div class="ms-popover-select-content-left">
            <el-table class="ms-table has-height" :ref="tableSortRef" style="width: 100%;" max-height="310" row-key="bhkitmcombiId" :data="dataList" border stripe highlight-current-row @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="54" header-align="center" align="center" :resizable="false">
                <!-- <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                </template> -->
              </el-table-column>
              <el-table-column label="待选项目组合" prop="bhkitmcombiName" min-width="200" header-align="center" align="left" :resizable="false" show-overflow-tooltip></el-table-column>
            </el-table>
            <div class="ms-complex-table-loading" v-if="ifShowLoading">
              <ms-loading :diameter="32" background="#4269f2"></ms-loading>
            </div>
          </div>
          <div class="ms-popover-select-content-right">
            <div class="ms-popover-select-content-right-check">已选（{{ checkDataList.length }}）</div>
            <ms-scrollbar-y style="height: 280px" :ref="checkScrollbarRef">
              <recycle-scroller pageMode :items="checkDataList" key-field="bhkitmcombiId" :item-size="26" :buffer="2000" v-slot="{ item, index, active }">
                <div v-if="active" class="ms-popover-select-content-right-item" :key="index">
                  <el-tooltip :content="item.bhkitmcombiName" placement="top-start" :enterable="false">
                    <div>{{ item.bhkitmcombiName }}</div>
                  </el-tooltip>
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="delet(item)"></el-button>
                </div>
              </recycle-scroller>
            </ms-scrollbar-y>
          </div>
        </div>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel()">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure()">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'RegisterChargeIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      qxDialogVisible: false,
      msForm: {
        missItemOpType: 1,
        missResult: '',
        rmk: ''
      },
      rules: {
        missResult: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      tableSortRef: 'tableQxSort_' + this.$msSystem.uuid(),
      checkScrollbarRef: 'checkQx_' + this.$msSystem.uuid(),
      dataList: [],
      checkDataList: [],
      ifShowLoading: false,
      bhkIdList: []
    }
  },
  watch: {
    'msForm.missItemOpType'(newValue) {
      if (newValue == 2) return this.getCombList()
      this.checkDataList = []
    }
  },
  computed: {},
  created() {},
  mounted() {},
  methods: {
    setShow(missItemDescribe, checkedList) {
      this.qxDialogVisible = true
      this.msForm.missResult = missItemDescribe
      this.msForm.rmk = ''
      this.bhkIdList = checkedList.map(e => e.rid)
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    // 获取缺项项目组合
    getCombList() {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/queryUncompletedBhkitmcombiList-1',
        { bhkIdList: this.bhkIdList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.dataList = data.bhkcombiList || []
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    sure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        const data = Object.assign({}, this.msForm)
        data.checkDataList = this.checkDataList || []
        this.$emit('comfirm', data)
        this.qxDialogVisible = false
      })
    },
    // 全选查询全部数据集合事件
    handleSelectionChange(val) {
      this.checkDataList = val
    },
    // 删除
    delet(item) {
      this.$refs[this.tableSortRef] && this.$refs[this.tableSortRef].toggleRowSelection(item)
    },
    // 取消
    cancel() {
      this.$refs[this.checkScrollbarRef] && this.$refs[this.checkScrollbarRef].scrollTop(-280)
      this.msForm.missItemOpType = 1
      this.dataList.splice(0, this.dataList.length)
      this.checkDataList.splice(0, this.checkDataList.length)
      this.qxDialogVisible = false
    }
  },
  beforeDestroy() {
    this.dataList.splice(0, this.dataList.length)
    this.checkDataList.splice(0, this.checkDataList.length)
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body .el-checkbox .el-checkbox__inner,
/deep/.el-table__header .el-checkbox .el-checkbox__inner {
  width: var(--checkboxInputInnerWidth);
  height: var(--checkboxInputInnerHeight);
  background: var(--checkboxInputInnerBackground);
  border: var(--checkboxInputInnerBorder);
  border-radius: var(--checkboxInputInnerBorderRadius);
  transition: none !important;
}
/deep/.el-table__body .el-checkbox .el-checkbox__input.is-checked .el-checkbox__inner,
/deep/.el-table__header .el-checkbox__input.is-checked .el-checkbox__inner {
  background: var(--radioInputCheckedNotDisabledInnerBackground) !important;
  box-shadow: var(--checkboxBorderedInputCheckedInnerBoxShadow) !important;
  &::after {
    top: var(--checkboxInputCheckedInnerAfterTop) !important;
    left: var(--checkboxInputCheckedInnerAfterLeft) !important;
  }
}
/deep/.el-table__header .el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background: var(--radioInputCheckedNotDisabledInnerBackground) !important;
  box-shadow: var(--checkboxBorderedInputCheckedInnerBoxShadow) !important;
  &::before {
    top: var(--checkboxInputIndeterminateInnerBeforeTop) !important;
  }
}
.ms-popover-select-content {
  display: flex !important;
  height: var(--complexPopoverSelectContentHeight) !important;
  margin-top: var(--complexPopoverSelectContentMarginTop) !important;
  &-left {
    position: relative !important;
    flex: var(--complexPopoverSelectContentLeftFlex) !important;
    width: var(--complexPopoverSelectContentLeftWidth) !important;
    height: 100% !important;
    padding-top: var(--complexPopoverSelectContentLeftPaddingTop) !important;
    background: var(--complexPopoverSelectContentLeftBgColor) !important;
    box-shadow: var(--complexPopoverSelectContentLeftBoxShadow) !important;
    /deep/.ms-table thead tr th .cell {
      line-height: var(--complexPopoverSelectContentLeftTableLineHeight) !important;
    }
    /deep/.ms-table .el-table__body tr td:last-child .cell {
      overflow: hidden !important;
    }
  }
  &-right {
    flex: var(--complexPopoverSelectContentRightFlex) !important;
    width: var(--complexPopoverSelectContentRightWidth) !important;
    height: 100% !important;
    background: var(--complexPopoverSelectContentRightBgColor) !important;
    box-shadow: var(--complexPopoverSelectContentRightBoxShadow) !important;
    &-check {
      width: calc(100% - 1px) !important;
      height: var(--complexPopoverSelectContentRightCheckHeight) !important;
      padding-left: var(--complexPopoverSelectContentRightCheckPaddingLeft) !important;
      margin: var(--complexPopoverSelectContentRightCheckMargin) !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: var(--complexPopoverSelectContentRightCheckFontSize) !important;
      font-weight: var(--complexPopoverSelectContentRightCheckFontWeight) !important;
      line-height: var(--complexPopoverSelectContentRightCheckLineHeight) !important;
      color: var(--complexPopoverSelectContentRightCheckColor) !important;
      background: var(--complexPopoverSelectContentRightCheckBgColor) !important;
      box-shadow: var(--complexPopoverSelectContentRightCheckBoxShadow) !important;
    }
    &-item {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      width: 100% !important;
      height: var(--complexPopoverSelectContentRightItemHeight) !important;
      padding-right: var(--complexPopoverSelectContentRightItemPaddingRight) !important;
      padding-left: var(--complexPopoverSelectContentRightItemPaddingLeft) !important;
      & > div {
        margin-right: var(--complexPopoverSelectContentRightItemDivMarginRight) !important;
        overflow: hidden !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: var(--complexPopoverSelectContentRightItemDivFontSize) !important;
        font-weight: var(--complexPopoverSelectContentRightItemDivFontWeight) !important;
        line-height: var(--complexPopoverSelectContentRightItemDivLineHeight) !important;
        color: var(--complexPopoverSelectContentRightItemDivColor) !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
