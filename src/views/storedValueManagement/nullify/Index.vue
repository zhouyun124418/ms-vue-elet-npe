<template>
  <div>
    <!-- 作废 -->
    <el-dialog class="dialog" custom-class="ms-dialog" title="作废票据" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closedialog" v-el-drag top="5vh">
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <el-form class="ms-form" ref="dialogForm" label-width="64px" label-position="right" :model="dialogForm" :inline="true" @submit.native.prevent>
            <div style="margin-top:8px;">
              <!-- 发票/收据号码 -->
              <el-form-item label="票据号码">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="dialogForm.chgNo" placeholder="" @input="$msSystem.debounce(findChgByNo, 500)" clearable></el-input>
                </div>
              </el-form-item>
              <el-table class="ms-table" ref="msTable" style="width: 100%;" height="100%" row-key="rid" :data="tableList" highlight-current-row @row-click="rowclick" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top:40px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="invoiceNo" label="发票号码" header-align="center" align="center"></el-table-column>
                <el-table-column prop="receiptNo" label="收据号码" header-align="center" align="center"></el-table-column>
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
    <el-dialog class="dialog" custom-class="ms-dialog" title="确认作废？" width="530px" :visible.sync="confirmVisible" :close-on-click-modal="false" :append-to-body="true" :modal-append-to-body="false">
      <el-container>
        <el-aside width="100%" style="padding: 20px;border-right:1px solid #C6CFDE;">
          <el-form class="ms-form" ref="confirmForm" label-width="44px" label-position="left" :model="confirmForm" :inline="true">
            <!-- 备注 -->
            <el-form-item
              label="备注"
              prop="refundRmk"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请填写作废备注')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-textarea" type="textarea" :autosize="{ minRows: 4 }" v-model="confirmForm.refundRmk" maxlength="500" placeholder="请输入内容" style="width: 430px !important;"></el-input>
            </el-form-item>
          </el-form>
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="confirmVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="nullifyConfirm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'Zffp',
  props: {
    checked: { type: Boolean, value: false }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      chgNo: '',
      dialogForm: {
        chgNo: ''
      },
      confirmForm: {
        refundRmk: ''
      },
      confirmVisible: false,
      tableList: [],
      currentRow: null
    }
  },

  beforeCreate() {},
  mounted() {},
  methods: {
    nullifyConfirm() {
      this.$refs.confirmForm.validate(valid => {
        if (valid) {
          this.$msSystem.postJson(
            this.api + '/npe/cancelChgNo-1',
            {
              ...this.currentRow,
              refundRmk: this.confirmForm.refundRmk
            },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.confirmForm.refundRmk = ''
                this.$refs.confirmForm.clearValidate()
                this.confirmVisible = false
                this.findChgByNo()
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
            },
            () => {}
          )
        }
      })
    },
    findChgByNo() {
      if (this.dialogForm.chgNo) {
        this.$msSystem.postJson(
          this.api + '/npe/findNoCancelByNo-1',
          {
            noType: 1,
            chgNo: this.dialogForm.chgNo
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
      this.dialogForm.chgNo = ''
      this.tableList = []
      this.currentRow = null
      this.$emit('refresh')
    },
    rowclick(row) {
      this.currentRow = row
    },
    bkCancel() {
      this.dialogVisible = false
    },
    bkConfirm() {
      // this.confirmVisible = true
      if (this.currentRow) {
        this.confirmForm.refundRmk = ''
        this.$refs.confirmForm && this.$refs.confirmForm.clearValidate()
        this.confirmVisible = true
      } else {
        this.$msSystem.message('请选择要作废的记录', 'error')
      }
    }
  },
  beforeDestroy() {}
}
</script>
