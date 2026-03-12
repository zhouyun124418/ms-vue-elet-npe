<template>
  <div class="notice-management-detail-index">
    <div class="notice-management-detail-index-top">
      <el-form class="ms-form" key="msForm2" ref="msForm2" :model="msForm2" :rules="rules" label-position="right" @submit.native.prevent>
        <div>
          <el-form-item label-width="70px" label="缴费单位" v-if="tabType === 0" prop="payUnit">
            <ms-select-business-input ref="selectBusinessInputRef" :innerWidth="500" :hideSearch="true" @eventInputContentChange="payCostUnitChange" dataNameFiled="crptName" clearable></ms-select-business-input>
          </el-form-item>
          <template v-if="tabType === 1">
            <el-form-item label-width="70px" label="缴费单位">
              <span class="notice-management-detail-index-top-unit">{{ msForm2.payUnit || '无' }}</span>
            </el-form-item>
            <el-divider direction="vertical"></el-divider>
            <el-form-item label-width="55px" label="通知单号">
              <span class="notice-management-detail-index-top-normal">{{ msForm2.chgdhxcod || '无' }}</span>
            </el-form-item>
          </template>
        </div>
        <div style="padding-right: 10%">
          <el-form-item label-width="70px" label="备注" style="width: 100%">
            <el-input class="ms-textarea" type="textarea" :rows="2" resize="none" v-model="msForm2.rmk" placeholder="" maxlength="150" clearable v-if="tabType === 0"></el-input>
            <span v-else class="notice-management-detail-index-top-normal">{{ msForm2.rmk || '无' }}</span>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="80px" label="协议合计：">
            <span class="notice-management-detail-index-top-fee">¥ {{ amountFormat(msForm2.agreeAmount) }}</span>
          </el-form-item>
          <el-divider direction="vertical"></el-divider>
          <el-form-item label-width="70px" label="应收合计：">
            <span class="notice-management-detail-index-top-fee notice-management-detail-index-top-fee-specical">¥ {{ amountFormat(msForm2.amoutReceivable) }}</span>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <ms-subtitle title="收费详情">
      <div>
        <el-checkbox class="ms-checkbox" label="1" v-model="msForm2.ifPrintDetail" @change="showSum" v-if="tabType === 0">是否打印明细</el-checkbox>
      </div>
    </ms-subtitle>
    <div class="notice-management-detail-index-table" :style="tableHight">
      <el-table class="ms-table" row-key="rid" height="100%" :data="showBhkchgList" border stripe>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
        </template>
        <el-table-column prop="fkByChgitmId.chgitmName" header-align="center" align="left" label="收费项目" show-overflow-tooltip :resizable="false"></el-table-column>
        <el-table-column prop="benchPrice" width="100" header-align="center" align="center" label="原价" :resizable="false"></el-table-column>
        <el-table-column prop="cnum" width="100" header-align="center" align="center" label="数量" :resizable="false"></el-table-column>
        <el-table-column prop="agreeAmount" width="100" header-align="center" align="center" label="协议金额" :resizable="false"></el-table-column>
        <el-table-column prop="amoutReceivable" width="100" header-align="center" align="center" label="应收金额" :resizable="false"></el-table-column>
      </el-table>
      <div class="notice-management-detail-index-table-sum">
        合计金额：
        <span>{{ amountFormat(msForm2.amoutReceivable) }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import Tool from '../js/tool.js'
export default {
  name: 'NoticeManagementDetailIndex',
  props: {
    detailIndex: {},
    tabType: { type: Number, value: 0 },
    chargeNames: {}
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm2: {
        payUnit: '',
        chgdhxcod: '',
        benchPrice: '',
        agreeAmount: 0,
        amoutReceivable: 0,
        reduDiscnt: 0,
        reduAmount: '',
        ifPrintDetail: true,
        cnum: 0,
        rmk: '',
        chgdhxBhkList: [],
        chgdhxsubList: [],
        bhkchgIdList: []
      },
      payCostUnitList: [],
      personalList: [],
      showBhkchgList: [],
      notShowPrintDetailList: [],
      showPrintDetailList: [],
      rules: {
        payUnit: [{ validator: this.validatePayTitle, trigger: ['blur', 'change'] }]
      },
      formHeight: 0
    }
  },
  watch: {
    detailIndex: {
      handler(newVal) {
        this.payCostUnitList = []
        this.personalList = []
        this.notShowPrintDetailList = []
        this.showPrintDetailList = []
        this.showBhkchgList = []
        if (this.tabType === 0) {
          // 通知单合成详情
          this.addChgdx(newVal)
        }
        if (this.tabType === 1) {
          if (JSON.stringify(newVal.chgdhx) == '{}') return
          // 通知单查询详情
          Tool.getChgdhxInfo(this, newVal.chgdhx)
        }
      },
      deep: true
    },
    tabType: {
      handler(v) {
        this.msForm2 = {
          payUnit: '',
          chgdhxcod: '',
          benchPrice: '',
          agreeAmount: 0,
          amoutReceivable: 0,
          reduDiscnt: 0,
          reduAmount: '',
          rmk: '',
          ifPrintDetail: true,
          chgdhxBhkList: [],
          chgdhxsubList: []
        }
        this.payCostUnitList = []
        this.personalList = []
        this.notShowPrintDetailList = []
        this.showPrintDetailList = []
        this.showBhkchgList = []
      },
      deep: true
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    tableHight() {
      return `height: calc(100% - ${this.formHeight + 58}px)`
    }
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('notice-management-detail-index-top'), (offWidth, offHeight) => {
      this.formHeight = offHeight
    })
  },
  methods: {
    validatePayTitle: function(rules, value, callback) {
      if (Tool.verifyIsBlank(value)) {
        return callback(new Error('请选择缴费单位'))
      }
      if (value.length > 40) {
        this.msForm2.payUnit = value.slice(0, 40)
      }
      return callback()
    },

    // 通知单合成详情
    addChgdx(newValue) {
      // 数据初始化
      Tool.initDate(this)
    },

    // 缴费单位变化
    payCostUnitChange() {
      this.msForm2.payUnit = this.$refs.selectBusinessInputRef.getInput()
      this.$nextTick(() => {
        this.$refs.msForm2.clearValidate(['payUnit'])
      })
    },

    // 展示合计/明细
    showSum() {
      if (this.msForm2.ifPrintDetail) {
        this.showBhkchgList = this.showPrintDetailList
        this.msForm2.chgdhxsubList = this.showPrintDetailList
      } else {
        this.showBhkchgList = this.notShowPrintDetailList
        this.msForm2.chgdhxsubList = this.showPrintDetailList.concat(this.notShowPrintDetailList)
      }
    },

    // 金额
    amountFormat(val) {
      if (val) {
        const source = val.split('.') //按小数点分成2部分
        source[0] = source[0].replace(new RegExp('(\\d)(?=(\\d{3})+$)', 'ig'), '$1,') //只将整数部分进行都好分割
        return source.join('.') //再将小数部分合并进来
      }
    },

    // 提交
    submitForm() {
      this.$refs['msForm2'].validate(valid => {
        if (valid) {
          if (this.payCostUnitList.length > 1) {
            this.$msSystem
              .windowTop()
              .vm.$confirm('所选人员不是同一个企业，请确认后合成', '信息提示', {
                customClass: 'ms-message-box',
                iconClass: 'iconfont icon_td-Reconfirm-F',
                confirmButtonClass: 'ms-button ms-button-primary-28',
                cancelButtonClass: 'ms-button ms-button-secondary-28',
                confirmButtonText: '确认',
                showCancelButton: true,
                cancelButtonText: '取消',
                closeOnClickModal: false,
                type: 'warning'
              })
              .then(() => {
                this.$emit('commitChgdhx', this.msForm2)
              })
              .catch(() => {})
          } else {
            this.$emit('commitChgdhx', this.msForm2)
          }
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.notice-management-detail-index {
  position: relative;
  width: 100%;
  height: calc(100% - 32px);
  &-top {
    padding: 8px 0;
    background: var(--pageBackGroundColor);
    // border-bottom: 1px solid #c6cfde;
    &-fee {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 16px;
      font-weight: 500;
      line-height: 12px;
      color: #5068a1;
      vertical-align: middle;
    }
    &-fee-specical {
      font-size: 18px;
      font-weight: 600;
      color: rgba(255, 64, 79, 1);
    }
    &-unit {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 600;
      line-height: 12px;
      color: #22548c;
      text-align: left;
    }
    &-normal {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      line-height: 12px;
      text-align: left;
    }
    .el-divider el-divider--vertical {
      margin: 0 12px;
    }
  }
  &-title {
    height: 30px;
    padding: 0 12px;
    font-size: 12px;
    line-height: 30px;
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset;
    &-span {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      color: #3953b3;
    }
  }
  &-table {
    /deep/ .ms-table {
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
.select-crpt-select {
  width: 360px !important;
  &-popper {
    min-width: 340px !important;
    .select-crpt-select-list-no {
      font-weight: 400;
      line-height: 30px;
      color: #999;
      text-align: center !important;
      text-align: left;
      .el-icon-warning {
        color: #faad14;
      }
    }
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
.ms-textarea {
  width: 100% !important;
}
</style>

<style lang="less">
.el-icon-delete::before {
  color: #202937 !important;
}
.el-divider--vertical {
  width: 2px;
}
.el-divider {
  margin: 0 12px;
  background-color: #c6cfde;
}
</style>
