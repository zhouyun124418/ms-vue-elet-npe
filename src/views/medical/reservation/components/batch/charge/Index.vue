<template>
  <!-- 收费编辑 -->
  <div class="layout-batch-charge-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="`批量${chargeIndex === 0 ? '增加' : '删除'}收费项目`" width="960px" :visible.sync="chargeVisible" :close-on-click-modal="false" @open="openDialogCharge" @closed="cancel" top="5vh" v-el-drag>
      <div class="layout-batch-charge-index-box">
        <div class="layout-batch-charge-index-box-left">
          <div class="layout-batch-charge-index-box-title">收费项目</div>
          <div class="layout-batch-charge-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <div class="layout-batch-charge-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 100%">
              <el-tree class="ms-tree" ref="chargeTree" :data="chargeList" node-key="rid" :props="defaultProps" show-checkbox @check="getNodeKeys" :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="layout-batch-charge-index-box-right">
          <div class="layout-batch-charge-index-box-title">已选收费项目</div>
          <div class="layout-batch-charge-index-box-right-table">
            <el-form class="ms-form ms-register-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent style="width:100%;height:100%">
              <el-table class="ms-table" style="width: 100%" height="100%" :data="msForm.checkList" border stripe ref="msTable" row-key="rid" :key="timeStamp">
                <!-- 空状态 -->
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
                </template>
                <el-table-column prop="rid" label="收费项目" min-width="200" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                    <span>{{ scope.row.chgitmName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  </template>
                </el-table-column>
                <el-table-column v-if="chargeIndex === 0" prop="settMethod" label="收费方式" min-width="100" header-align="center" align="left">
                  <template slot-scope="scope">
                    <el-select v-if="chargeIndex === 0" class="ms-select" :ref="`selectSettMethod${scope.$index}`" popper-class="ms-select-popper" v-model="scope.row.settMethod" @change="changeSettMethod">
                      <el-option v-for="item in commonJS.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="amouMoney" label="单价" min-width="70" align="center">
                  <template slot-scope="scope">{{ new bigNumber(scope.row.amouMoney || 0).toFormat(2) }}</template>
                </el-table-column>
                <el-table-column v-if="chargeIndex === 0" prop="cnum" label="数量" min-width="70" align="center">
                  <template slot-scope="scope">
                    <el-form-item style="margin-left: 7px" :prop="`checkList.${scope.$index}.cnum`" :rules="rules.cnum">
                      <el-input v-if="!scope.row.ifMefee" class="ms-input ms-input-20" style="width: 50px !important" v-model="scope.row.cnum" maxlength="2" clearable @input="$msValidate.positiveInteger(scope.row, 'cnum')"></el-input>
                      <span v-else>{{ scope.row.cnum }}</span>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column v-if="chargeIndex === 0" label="金额" min-width="60" align="center">
                  <template slot-scope="scope">
                    <span>{{ new bigNumber(scope.row.amouMoney || 0).times(new bigNumber(scope.row.cnum || 0)).toFormat(2) }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" min-width="48" align="center">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form>
          </div>
          <div style="width: 100%; height: 24px"></div>
          <div class="layout-batch-charge-index-box-right-sum">
            合计金额：
            <span>{{ totalAmount }}</span>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="chargeConfirm()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 修改失败弹框 -->
    <batch-failure-index ref="layoutBatchFailure"></batch-failure-index>
  </div>
</template>

<script>
import BatchFailureIndex from '../failure/Index.vue'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import CommonJS from '../../../../js/common'
import Tool from './js/tool'
export default {
  name: 'BatchChargeIndex',
  components: { BatchFailureIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      bigNumber: BigNumber,
      commonJS: CommonJS,
      chargeVisible: false,
      timeStamp: '',
      keyWords: '',
      list: [],
      defaultProps: { children: 'children', label: 'chgitmName' },
      chargeIndex: 0,
      bhkIdList: [],
      chgitmList: [],
      chargeList: [],
      msForm: {
        checkList: []
      },
      rules: {
        cnum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入数量')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      tableDom: null,
      icon2: require('@/assets/ico/disable2.svg')
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['chargeTree'] && this.$refs['chargeTree'].filter(newValue)
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    chargeVisible(newValue) {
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
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    totalAmount() {
      if (!this.msForm.checkList || !this.msForm.checkList.length) return 0
      let total = 0
      this.msForm.checkList.map(item => {
        total = new BigNumber(total).plus(new BigNumber(item.amouMoney || 0).times(new BigNumber(item.cnum || 0))).toFormat(2)
      })
      return total
    }
  },
  created() {},
  mounted() {},
  methods: {
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.msForm.checkList.some((e, i) => {
            if (this.$refs[`selectSettMethod${i}`]) this.$refs[`selectSettMethod${i}`].blur()
          })
        })
      })
    },

    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.chgitmName.indexOf(query) !== -1 || (data.pyxName && data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
    },

    // 打开收费项目编辑
    openDialogCharge() {
      Tool.chgitmAllList(this)
    },

    // 获取选择的收费项目
    getNodeKeys(data) {
      if (data.codeTypeCode) return this.$refs.chargeTree.setChecked(data.rid)
      const index = this.msForm.checkList.findIndex(item => item.rid === data.rid)
      // 勾选
      if (index === -1) {
        // 新增选中的项目组合
        data.cnum = 1
        this.msForm.checkList.push(data)
      } else {
        this.msForm.checkList.splice(index, 1)
      }
    },

    // 修改列表中的收费方式选择
    changeSettMethod() {
      this.timeStamp = new Date().valueOf()
    },

    // 删除收费项目
    deleteFul(val) {
      this.$refs.chargeTree.setChecked(val.rid)
      const index = this.msForm.checkList.findIndex(e => e.rid === val.rid)
      this.msForm.checkList.splice(index, 1)
    },

    // 确认
    chargeConfirm() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          if (!this.msForm.checkList.length) return this.$msSystem.message(`至少选择一个项目`, 'error')
          this.chargeVisible = false
          // 获取选中的项目组合rid、settMethod集合
          Tool.getBhkitmChargeList(this)
          // 新增
          if (this.chargeIndex === 0 && CommonJS.ifEnableNot(this.msForm.checkList, 1)) return this.$msSystem.message(`选择的收费项目停用，不能添加`, 'error')
          if (this.chargeIndex === 0 && !CommonJS.ifEnableNot(this.msForm.checkList, 1)) Tool.batchAddBhkChgitList(this)
          // 删除
          if (this.chargeIndex === 1) Tool.batchDelBhkChgitList(this)
        }
      })
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.msForm.checkList && this.msForm.checkList.splice(0, this.msForm.checkList.length)
      this.chargeVisible = false
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkchgList) {
      this.msForm.checkList = []
      this.chargeIndex = ~~index
      this.bhkIdList = bhkchgList
      this.chargeList = []
      this.chargeVisible = true
    }
  },
  beforeDestroy() {
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    // 清空数组
    this.list && this.list.splice(0, this.list.length)
    this.bhkIdList && this.bhkIdList.splice(0, this.bhkIdList.length)
    this.chgitmList && this.chgitmList.splice(0, this.chgitmList.length)
    this.chargeList && this.chargeList.splice(0, this.chargeList.length)
  }
}
</script>

<style lang="less" scoped>
/deep/.ms-input.ms-input-20 .el-input__inner {
  height: 20px !important;
}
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
.layout-batch-charge-index {
  &-box {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    &-title {
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      line-height: 30px;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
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
      position: relative;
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
        /deep/.ms-select {
          width: 90px !important;
          margin-left: 4px;
          .el-input__inner {
            background: transparent !important;
            border: 0 !important;
            box-shadow: 0 0 transparent !important;
          }
        }
        /deep/.el-table th.el-table__cell > .cell {
          padding: 0 !important;
        }
        /deep/.ms-table .el-table__body tr {
          td:not(:first-child) .cell {
            padding: 0 !important;
          }
        }
      }
      &-sum {
        position: absolute;
        right: 0;
        bottom: 0;
        left: 0;
        height: 27px;
        padding-right: 16px;
        font-size: 12px;
        font-weight: 500;
        line-height: 27px;
        color: #22548c;
        text-align: center;
        text-align: right;
        background: #fff;
        box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.1);
        span {
          font-size: 14px;
          color: red;
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
