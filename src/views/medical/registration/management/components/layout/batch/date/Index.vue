<template>
  <!-- 登记日期、体检日期批量修改 -->
  <div class="layout-batch-date-index">
    <!-- 判断是否重新生成条码号 -->
    <el-dialog custom-class="ms-dialog" title="日期修改" width="360px" :visible.sync="dateVisible" :show-close="false" :close-on-click-modal="false" top="5vh" v-el-drag>
      <ms-scrollbar-y style="height:100%">
        <el-form class="ms-form" key="msForm" ref="msForm" label-position="right" style="padding: 8px 0 0 20px;">
          <el-form-item label-width="90px" :label="labelTitle" style="padding-top:10px;">
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noOverToday()"></el-date-picker>
          </el-form-item>
        </el-form>
      </ms-scrollbar-y>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 修改失败弹框 -->
    <layout-batch-failure-index ref="layoutBatchFailure" @refresh="refresh"></layout-batch-failure-index>
  </div>
</template>

<script>
import LayoutBatchFailureIndex from '../failure/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
export default {
  name: 'LayoutBatchDateIndex',
  props: {},
  components: { LayoutBatchFailureIndex },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      dateVisible: false,
      bhkIdList: [], // 体检信息ID集合
      dateIndex: 1,
      msForm: {
        date: '',
        flwcntConcList: []
      }
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    labelTitle() {
      return this.dateIndex === 1 ? '修改登记日期至' : '修改体检日期至'
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 批量获取日期修改
    getBatchUpdate() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getMultipleFlwcntConcAndDgnList-1',
        {
          bhkIdList: this.bhkIdList
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.msForm.flwcntConcList = res.flwcntConcList || []
          this.dateVisible = true
        }
      )
    },
    // 确认提交
    confirm() {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const params = {
        bhkIdList: this.bhkIdList
        // flwcntConcList: this.msForm.flwcntConcList
      }
      if (this.dateIndex === 1) {
        params.rcdDate = this.$msSystem.formatDate(this.msForm.date, 'YYYY-MM-DD')
      } else {
        params.peDate = this.$msSystem.formatDate(this.msForm.date, 'YYYY-MM-DD')
      }
      this.$msSystem.postJson(
        `${this.api}/npe/updateMultiplePeAndRcdDateList-1`,
        params,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          this.dateVisible = false
          if (data.type == '00') {
            if (!data.errorMessages || !data.errorMessages.length) {
              this.$msSystem.message(`${data.mess}`, 'success')
              this.$emit('refresh')
              return
            }
            this.$refs.layoutBatchFailure.setShow(7, data.errorMessages)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 取消
    cancel() {
      this.msForm.date = ''
      this.msForm.flwcntConcList = []
      this.dateVisible = false
    },

    refresh() {
      this.$emit('refresh')
    },

    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkIdList) {
      this.msForm.date = ''
      this.dateIndex = ~~index
      this.bhkIdList = bhkIdList
      this.dateVisible = true
      // 批量获取日期修改
      // this.getBatchUpdate()
    }
  },
  beforeDestroy() {
    this.msForm.date = ''
    this.bhkIdList && this.bhkIdList.splice(0, this.bhkIdList.splice)
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
