<template>
  <!-- 补打收据&发票、补开发票 -->
  <el-dialog class="dialog" custom-class="ms-dialog" title="补打发票" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closedialog" v-el-drag top="5vh">
    <el-container>
      <el-aside width="100%" style="border-right:1px solid #C6CFDE">
        <el-form class="ms-form" ref="dialogForm" label-width="64px" label-position="right" :model="dialogForm" :inline="true" @submit.native.prevent>
          <div style="margin-top:8px;">
            <!-- 发票/收据号码 -->
            <el-form-item label="发票号码">
              <div class="instrument-management-search-box-item">
                <el-input class="ms-input " v-model="dialogForm.invoiceNo" placeholder="" @input="$msSystem.debounce(findChgByNo, 500)" clearable></el-input>
              </div>
            </el-form-item>
            <el-table class="ms-table" ref="msTable" style="width: 100%;" height="100%" row-key="rid" :data="tableList" highlight-current-row @row-click="rowclick" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:40px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="invoiceNo" label="发票号码" header-align="center" align="center"></el-table-column>
              <el-table-column prop="chargeUnitName" label="缴费单位" header-align="center" align="center"></el-table-column>
              <el-table-column prop="chgAmo" label="收费金额" header-align="center" align="center"></el-table-column>
              <el-table-column prop="chgPer" label="收费人员" header-align="center" align="center"></el-table-column>
              <el-table-column prop="chgTime" label="收费时间" header-align="center" align="center"></el-table-column>
            </el-table>
          </div>
        </el-form>
      </el-aside>
    </el-container>
    <frprint ref="printerChgRef"></frprint>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="bkCancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="bkConfirm">确认</el-button>
    </span>
  </el-dialog>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'Bkfp',
  props: {
    checked: { type: Boolean, value: false }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      invoiceNo: '',
      dialogForm: {
        invoiceNo: ''
      },
      tableList: [],
      currentRow: null
    }
  },

  beforeCreate() {},
  mounted() {},
  methods: {
    findChgByNo() {
      if (this.dialogForm.invoiceNo) {
        this.$msSystem.postJson(
          this.api + '/npe/findRechgByNo-1',
          {
            noType: 1,
            invoiceNo: this.dialogForm.invoiceNo
          },
          true,
          true,
          data => {
            if (data.type === '00') {
              this.tableList = data.tdTjRechargeList
              this.currentRow = null
              this.$nextTick(() => {
                this.$refs.msTable.setCurrentRow()
              })
            }
          },
          this.onError
        )
      } else {
        this.tableList = []
        this.currentRow = null
      }
    },
    closedialog() {
      this.dialogVisible = false
      this.dialogForm.invoiceNo = ''
      this.tableList = []
      this.currentRow = null
    },
    rowclick(row) {
      this.currentRow = row
    },
    bkCancel() {
      this.dialogVisible = false
    },
    bkConfirm() {
      if (this.currentRow) {
        this.$msSystem.get(
          this.api + '/npe/printRechg-1',
          {
            rid: this.currentRow.rid,
            noType: 1
          },
          true,
          true,
          data => {
            if (data.type === '00') {
              if (data.report) {
                this.dialogVisible = false
                const dataInfo = {
                  RptDataRefs: data.RptDataRefs || [],
                  rptDatas: data.rptDatas || [],
                  reportCode: data.report.reportCode,
                  reportFilePath: data.report.reportFilePath,
                  versionNumber: data.report.versionNumber || 1
                }
                //报告模板类型
                const reportType = CodeEnum.REPORT_TYPE_48.key
                // 先预览-打印
                if (this.checked) return this.$refs.printerChgRef.printFr(dataInfo, reportType)
                // 直接打印
                this.$refs.printerChgRef.printFr(dataInfo, reportType, 1)
              }
            }
          },
          this.onError
        )
      } else {
        this.$msSystem.message('请选择要补开发票的收据', 'error')
      }
    }
  },
  beforeDestroy() {}
}
</script>
