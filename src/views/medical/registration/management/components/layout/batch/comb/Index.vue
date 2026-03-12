<template>
  <!-- 组合编辑 -->
  <div class="layout-batch-comb-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="`批量${combIndex === 0 ? '增加' : '删除'}项目组合`" width="960px" :visible.sync="combVisible" :close-on-click-modal="false" @open="openDialogComb" @closed="cancel" top="5vh" v-el-drag>
      <div class="layout-batch-comb-index-box">
        <div class="layout-batch-comb-index-box-left">
          <div class="layout-batch-comb-index-box-title">待选项目组合</div>
          <div class="layout-batch-comb-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="layout-batch-comb-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height:100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" :ref="combTree" :data="portfolioList" node-key="bhkitmcombiCode" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <!-- <el-tooltip :content="node.label" placement="top-start" :disabled="!data.upBhkitmcombiCode"> -->
                  <span :title="node.label" class="custom-tree-node-text">{{ node.label }}</span>
                  <!-- </el-tooltip> -->
                  <!-- 停用标记 -->
                  <i v-if="data.ifIncludeNotEnableChgitm" class="custom-tree-node-icon" :style="disabledIcon"></i>
                  <i v-if="!data.ifEnable" class="custom-tree-node-icon" :style="disabled2Icon"></i>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="layout-batch-comb-index-box-right">
          <div class="layout-batch-comb-index-box-right-title">
            <div class="layout-batch-comb-index-box-right-title-text">已选项目组合</div>
            <div class="layout-batch-comb-index-box-right-title-radio" v-if="combIndex === 0 || combIndex === 1">
              <div class="layout-batch-comb-index-box-right-title-radio-label">总金额是否变更：</div>
              <el-radio-group v-model="ifChangeTotal" class="ms-radio-group" style="margin-right: 12px;">
                <el-radio class="ms-radio" :label="true" :value="true">是</el-radio>
                <el-radio class="ms-radio" :label="false" :value="false">否</el-radio>
              </el-radio-group>
              <template v-if="combIndex === 0">
                <div class="layout-batch-comb-index-box-right-title-radio-label">收费方式：</div>
                <el-radio-group v-model="settMethodx" class="ms-radio-group" @change="settMethodxChange">
                  <el-radio class="ms-radio" v-for="item in settMethods" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
                </el-radio-group>
              </template>
            </div>
          </div>
          <div class="layout-batch-comb-index-box-right-table">
            <el-table class="ms-table" ref="msTable" style="width: 100%" height="100%" row-key="bhkitmcombiCode" :key="timeStamp" :data="checkList" border stripe>
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column prop="bhkitmcombiCode" label="项目组合" min-width="300" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span class="red" v-if="scope.row.ifMust">*</span>
                  <span>{{ scope.row.bhkitmcombiName }}</span>
                  <!-- 显示包含停用/停用标记 -->
                  <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  <i v-if="scope.row.ifIncludeNotEnableItem" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                </template>
              </el-table-column>
              <el-table-column v-if="combIndex === 0" prop="settMethod" label="收费方式" width="105" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-select class="ms-select" :ref="`selectSettMethod${scope.$index}`" popper-class="ms-select-popper" v-model="scope.row.settMethod" @change="changeSettMethod">
                    <el-option v-for="item in commonJS.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="progName" label="操作" min-width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 判断是否重新生成条码号 -->
    <el-dialog custom-class="ms-dialog" title="条码生成" width="360px" :visible.sync="barcodeVisible" :show-close="false" :close-on-click-modal="false" top="5vh" v-el-drag>
      <ms-scrollbar-y style="height:100%">
        <el-form class="ms-form" key="msForm" ref="msForm" label-position="right" style="padding: 8px 0 0 20px;">
          <el-form-item label="是否生成新条码号：" style="width:100% !important">
            <el-radio-group class="ms-radio-group" v-model="newBarCode">
              <el-radio class="ms-radio" :label="false">否</el-radio>
              <el-radio class="ms-radio" :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </ms-scrollbar-y>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmBarcode()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 修改失败弹框 -->
    <layout-batch-failure-index ref="layoutBatchFailure"></layout-batch-failure-index>
  </div>
</template>

<script>
import LayoutBatchFailureIndex from '../failure/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
import Tool from './js/tool'
export default {
  name: 'LayoutBatchCombIndex',
  components: { LayoutBatchFailureIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      combTree: 'msCamera' + this.$msSystem.uuid(),
      timeStamp: '',
      combVisible: false,
      barcodeVisible: false,
      combIndex: 0,
      defaultCheckedKeys: [],
      defaultProps: { children: 'children', label: 'bhkitmcombiName' },
      keyWords: '',
      originalList: [],
      portfolioList: [],
      checkList: [],
      bhkIdList: [], // 体检信息ID集合
      bhkitmcombiList: [], // 项目组合集合
      tableDom: null,
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg'),
      newBarCode: false,
      settMethodx: CodeEnum.PAY_PREPAID.key,
      settMethods: [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER],
      ifChangeTotal: true
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs[`${this.combTree}`] && this.$refs[`${this.combTree}`].filter(newValue)
    },
    combVisible(newValue) {
      if (newValue) {
        this.$nextTick(() => {
          this.tableDom = this.$refs.msTable && this.$refs.msTable.bodyWrapper
          this.tableScroll()
        })
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    disabledIcon() {
      return `background: url(${this.icon1}) 100% no-repeat;`
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {},
  mounted() {},
  methods: {
    settMethodxChange(e) {
      this.checkList.forEach(item => {
        item.settMethod = e
      })
      this.timeStamp = new Date().valueOf()
    },
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.checkList.some((e, i) => {
            if (this.$refs[`selectSettMethod${i}`]) this.$refs[`selectSettMethod${i}`].blur()
          })
        })
      })
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.bhkitmcombiName.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },

    // 获取选中的节点
    getNodeKeys(data) {
      if (!data.upBhkitmcombiCode) return this.$refs[`${this.combTree}`] && this.$refs[`${this.combTree}`].setChecked(data.rid)
      const index = this.checkList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      // 判断是否是等价项目组合
      const equivalent = CommonJS.ifEquivalent(data)
      // 勾选
      if (index === -1) {
        // 新增选中的项目组合

        this.checkList.push({
          ...data,
          settMethod: this.settMethodx
        })
        // 等价项目组合
        if (!equivalent) return
        // 处理等价项目组合、优先级低的要禁止选择或删除
        CommonJS.handlerEquivalentBatch(this, data, this.portfolioList, this.checkList, this.combTree)
      } else {
        this.checkList.splice(index, 1)
        // 等价项目组合
        if (!equivalent) return
        // 优先级低的要取消禁选
        CommonJS.removeDisabledEquivalentBatch(this, data, this.portfolioList)
      }
    },

    // 修改列表中的收费方式选择
    changeSettMethod() {
      this.timeStamp = new Date().valueOf()
    },

    // 接口获取项目组合
    openDialogComb() {
      Tool.bhkitmAndChgitmList(this)
    },

    // 删除项目组合
    deleteFul(val) {
      this.$refs[`${this.combTree}`].setChecked(val.bhkitmcombiCode)
      const index = this.checkList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      this.checkList.splice(index, 1)
      // 判断是否是等价项目组合
      const equivalent = CommonJS.ifEquivalent(val)
      // 等价项目组合
      if (!equivalent) return
      // 优先级低的要取消禁选
      CommonJS.removeDisabledEquivalentBatch(this, val, this.portfolioList)
    },

    // 确认提交
    async confirmEdit() {
      // 获取选中的项目组合rid、settMethod集合
      Tool.getBhkitmcombiList(this)
      if (!this.bhkitmcombiList.length) return this.$msSystem.message(`至少选择一个项目组合`, 'error')
      // 新增
      if (this.combIndex === 0 && CommonJS.ifEnableNot(this.checkList, 2)) return this.$msSystem.message(`选择的项目组合已停用，或包含停用收费项目，不能添加`, 'error')
      if (this.combIndex === 0 && !CommonJS.ifEnableNot(this.checkList, 2)) {
        try {
          const { ifNewBarcode } = await CommonJS.ifRegenerateBarCode(this, this.bhkIdList, this.bhkitmcombiList)
          this.newBarCode = false
          if (!ifNewBarcode) return Tool.batchAddCombiList(this)
          this.combVisible = false
          // 弹框选择是否重新生成条码号
          this.barcodeVisible = true
        } catch (message) {
          this.$msSystem.message(message, 'error')
        }
      }
      // 删除
      if (this.combIndex === 1) Tool.batchDelCombiList(this)
    },

    // 新增加的项目组合是否重新生成条码号
    confirmBarcode() {
      this.barcodeVisible = false
      Tool.batchAddCombiList(this)
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.checkList = []
      this.combVisible = false
      this.settMethodx = CodeEnum.PAY_PREPAID.key
    },

    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkIdList) {
      this.combIndex = ~~index
      this.bhkIdList = bhkIdList
      this.combVisible = true
      this.ifChangeTotal = true
      this.portfolioList = []
      this.settMethodx = CodeEnum.PAY_PREPAID.key
    }
  },
  beforeDestroy() {
    // 清空数组
    this.defaultCheckedKeys && this.defaultCheckedKeys.splice(0, this.defaultCheckedKeys.splice)
    this.originalList && this.originalList.splice(0, this.originalList.splice)
    this.portfolioList && this.portfolioList.splice(0, this.portfolioList.splice)
    this.checkList && this.checkList.splice(0, this.checkList.splice)
    this.bhkIdList && this.bhkIdList.splice(0, this.bhkIdList.splice)
    this.bhkitmcombiList && this.bhkitmcombiList.splice(0, this.bhkitmcombiList.splice)
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-tree {
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
    }
  }
}
.layout-batch-comb-index {
  &-box {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
      &-radio {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        &-label {
          font-weight: 500;
          color: #22548c;
          text-align: center;
        }
      }
    }
    &-left {
      display: flex;
      flex-direction: column;
      width: 260px;
      height: 100%;
      // background: #f2f7f9 !important;
      &-info {
        width: 100%;
        padding: 8px 12px;
        border-bottom: 1px solid #c6cfde;
        .ms-input {
          width: 100% !important;
        }
      }
      &-tree {
        flex: 1;
        height: 0;
        padding-left: 18px;
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 2px solid #e3e7ed;
      &-table {
        flex: 1;
        width: 100%;
        height: 0;
        // border-bottom: 1px solid #d3dce6;
        .red {
          position: absolute;
          margin: 2px 0 0 -9px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 400;
          color: #f00;
        }
        /deep/.ms-select {
          width: 100% !important;
          margin-left: -8px;
          .el-input__inner {
            background: transparent !important;
            border: 0 !important;
            box-shadow: 0 0 transparent !important;
          }
          .el-select__tags {
            flex-wrap: nowrap;
            overflow: hidden;
          }
          .el-select__tags-text {
            display: inline-block;
            max-width: 90px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .el-tag .el-icon-close {
            top: 2px !important;
            right: -1px !important;
            margin-bottom: 8px;
          }
          .el-tag--small {
            padding: 0 2px !important;
          }
          .el-input__icon {
            width: 22px !important;
            font-size: 8px !important;
            line-height: 28px !important;
            color: #6d87a3 !important;
          }
        }
        /deep/.ms-table {
          th.el-table__cell > .cell {
            padding: 0 0 0 4px !important;
          }
          .el-table__body tr td {
            padding: 0 !important;
          }
        }
      }
      &-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 30px;
        padding: 0 12px;
        font-size: 12px;
        font-weight: 500;
        color: #3953b3;
        text-align: left;
        box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
        &-text {
          font-size: 12px;
          font-weight: 500;
          line-height: 12px;
          color: #3953b3;
          text-align: left;
        }
        &-Tips {
          font-size: 12px;
          font-weight: 400;
          line-height: 12px;
          color: #58708e;
          text-align: left;
          span {
            color: #f00;
          }
        }
        &-radio {
          display: flex;
          align-content: center;
          justify-content: flex-start;
          &-label {
            font-size: 12px;
            font-weight: 500;
            line-height: 28px;
            color: #22548c;
            text-align: center;
          }
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
