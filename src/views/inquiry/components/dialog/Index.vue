<template>
  <div class="inquiry-dialog-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="问诊结果修改" width="80%" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" @opened="opened" @closed="closed" v-el-drag-dialog>
      <!-- 问诊组件 -->
      <inquiry-inquiry-index :badrsnList="badrsnList" v-if="!dialogClosed" ref="inquiryInquiryIndexRef" style="height: 75vh !important;" :ifSpecial="true" @eventCx="eventCx" :isFlag="false"></inquiry-inquiry-index>
      <span slot="footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="dialogOk">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import InquiryInquiryIndex from '../inquiry/Index.vue'
export default {
  name: 'InquiryDialogIndex',
  components: { InquiryInquiryIndex },
  data() {
    return {
      bhkId: undefined,
      dialogVisible: false,
      dialogClosed: true,
      badrsnList: [],
      moniType: '',
      crptId: ''
    }
  },
  created() {},
  mounted() {},
  watch: {},
  computed: {},
  methods: {
    // 显示dialog
    setDialog(row) {
      if (row === undefined || row === null || row.rid === undefined || row.rid === null) return
      this.bhkId = row.rid
      this.moniType = row.moniType || ''
      this.crptId = row?.fkByWorkCrptId?.rid ? row?.fkByWorkCrptId?.rid : row?.fkByPerCrptId?.rid || ''
      // 显示dialog
      this.dialogVisible = true
      this.dialogClosed = false
    },
    // 确定
    dialogOk() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].tj(true)
    },
    // dialog打开
    opened() {
      this.$msApiCache.currencyCacheValue(this, '/npe/getBadrsnList-0', false, CodeEnum.HAZARD_FACTORS_TYPE.key, 'badrsnList', this.badrsnListSuccess)
    },
    // 获取所有体检危害因素列表成功
    badrsnListSuccess(badrsnList) {
      this.$nextTick(() => {
        badrsnList?.map(e => {
          if (e.upBadrsnCode && !e.ifStd) {
            e.color = '#2683eb'
          }
          return e
        })
        this.badrsnList = badrsnList
        this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].searchBhkId(this.bhkId, { moniType: this.moniType, crptId: this.crptId })
      })
    },
    // dialog关闭
    closed() {
      this.bhkId = undefined
      this.moniType = ''
      this.crptId = ''
      this.dialogClosed = true
    },
    // 提交成功
    eventCx() {
      // 隐藏dialog
      this.dialogVisible = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.standard-dialog .el-dialog__body {
  height: 0 !important;
}
</style>
