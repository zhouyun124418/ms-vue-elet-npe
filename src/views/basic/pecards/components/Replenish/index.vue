<template>
  <!-- 补打收据&发票、补开发票 -->
  <el-dialog class="dialog" custom-class="ms-dialog" :title="title" width="960px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" ref="msForm" :model="msForm" label-width="auto" label-position="right" :inline="true">
      <!-- 发票/收据号码 -->
      <el-form-item label="发票号码" v-if="msForm.noType === 1">
        <el-input class="ms-input" v-model="msForm.invoiceNo" @input="$msSystem.debounce(getDataList, 500)" placeholder="请输入" clearable></el-input>
      </el-form-item>
      <el-form-item label="收据号码" v-else>
        <el-input class="ms-input" v-model="msForm.receiptNo" @input="$msSystem.debounce(getDataList, 500)" placeholder="请输入" clearable></el-input>
      </el-form-item>
    </el-form>
    <el-table class="ms-table" ref="msTable" style="width: 100%;" height="100%" row-key="rid" :data="dataList" highlight-current-row @row-click="rowclick" border stripe>
      <template slot="empty">
        <empty-index style="margin:30px !important;" :type="2"></empty-index>
      </template>
      <el-table-column prop="invoiceNo" label="发票号码" header-align="center" align="center" v-if="msForm.noType === 1"></el-table-column>
      <el-table-column prop="receiptNo" label="收据号码" header-align="center" align="center" v-else></el-table-column>
      <el-table-column prop="chargeUnitName" label="缴费单位" header-align="center" align="center"></el-table-column>
      <el-table-column prop="chgAmo" label="收费金额" header-align="center" align="center"></el-table-column>
      <el-table-column prop="chgPer" label="收费人员" header-align="center" align="center"></el-table-column>
      <el-table-column prop="chgTime" label="收费时间" header-align="center" align="center"></el-table-column>
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
    <frprint ref="frprintRef"></frprint>
  </el-dialog>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ReplenishIndex',
  props: {
    // ifPreviewBeforePrint: { type: Boolean, required: true }
  },
  data() {
    return {
      visible: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      title: '',
      msForm: {
        invoiceNo: '',
        receiptNo: '',
        noType: 1 //1、补打发票 2、补打收据 3、补开发票
      },
      dataList: [],
      currentRow: null
    }
  },

  beforeCreate() {},
  mounted() {},
  methods: {
    setShow(noType) {
      switch (noType) {
        case 1:
          this.title = '补打发票'
          break
        case 2:
          this.title = '补打收据'
          break
        case 3:
          this.title = '补开发票'
          break
        default:
          break
      }
      this.msForm = {
        invoiceNo: '',
        receiptNo: '',
        noType
      }
      this.dataList = []
      this.currentRow = null
      this.visible = true
    },
    getDataList() {
      if (this.msForm.invoiceNo || this.msForm.receiptNo) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/findExamCardSendByNo-1',
          this.msForm,
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type === '00') {
              this.dataList = res.examCardSendExpList
            } else {
              this.dataList = []
            }
            this.currentRow = null
            this.$nextTick(() => {
              this.$refs.msTable.setCurrentRow()
            })
          },
          this.error
        )
      } else {
        this.dataList = []
        this.currentRow = null
      }
    },
    rowclick(row) {
      this.currentRow = row
    },
    cancel() {
      this.visible = false
    },
    confirm() {
      if (this.currentRow) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/printExamCardSendByNo-1',
          {
            rid: this.currentRow.rid,
            noType: this.msForm.noType
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type === '00') {
              if (res.report) {
                const dataInfo = {
                  RptDataRefs: res.RptDataRefs || [],
                  rptDatas: res.rptDatas || [],
                  reportCode: res.report?.reportCode,
                  reportFilePath: res.report?.reportFilePath,
                  versionNumber: res.report?.versionNumber || 1
                }
                //报告模板类型
                let reportType = ''
                switch (this.msForm.noType) {
                  case 1:
                    reportType = CodeEnum.REPORT_TYPE_53.key
                    break
                  case 2:
                    reportType = CodeEnum.REPORT_TYPE_54.key
                    break
                  case 3:
                    reportType = CodeEnum.REPORT_TYPE_53.key
                    break
                  default:
                    break
                }
                this.$emit('print', dataInfo, reportType)
              }
              this.visible = false
            }
          },
          this.onError
        )
      } else {
        let mess = ''
        switch (this.msForm.noType) {
          case 1:
            mess = '请选择要补打的发票'
            break
          case 2:
            mess = '请选择要补打的收据'
            break
          case 3:
            mess = '请选择要补开发票的收据'
            break
          default:
            break
        }
        this.$msSystem.message(mess, 'error')
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>
<style lang="less" scoped>
.ms-form {
  padding: 10px;
}
</style>
