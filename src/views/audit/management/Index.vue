<template>
  <div class="audit-management-index">
    <div class="audit-management-box">
      <action-index :layoutActionList="layoutActionList" @tg="passClick(1)" @th="backClick()" @chex="chexClick" :layoutList="[2]" @eventExit="eventModelOut" @cx="eventSearch"></action-index>
      <div class="audit-management-box-tab">
        <div class="audit-management-box-tab-li" :class="{ active: tab == '1' }" @click="tabFul('1')">人员减免</div>
        <div class="audit-management-box-tab-li" :class="{ active: tab == '2' }" @click="tabFul('2')">通知单减免</div>
      </div>
      <div class="audit-management-box-content" ref="box">
        <div class="audit-management-box-content-left">
          <audit-management-personal-index ref="financeChargesPersonalRef" @getCheckedInfo="getCheckedInfo" v-show="tab === '1'"></audit-management-personal-index>
          <audit-management-notice-index ref="financeChargesNoticeRef" @getCheckedInfo="getCheckedInfo" v-show="tab === '2'"></audit-management-notice-index>
        </div>
        <div class="audit-management-box-content-right">
          <audit-management-project-index ref="financeChargesProjectRef" :tabType="tab" :checked-info="checkedInfo" :chargeNames="chargeNames"></audit-management-project-index>
        </div>
      </div>
    </div>
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="reasondialogClose" v-el-drag @open="reasondialogOpen">
      <el-form class="ms-form" ref="reasonForm" :model="reasonForm" :rules="reasonFormRules">
        <div style="padding:13px 13px 5px 13px">
          <el-form-item prop="backReason" style="width:100%">
            <el-input style="width:100% !important" class="ms-textarea" type="textarea" ref="backReasonRef" v-model="reasonForm.backReason" placeholder="请填写..." maxlength="500" :rows="4" resize="none"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="eventDialogCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import AuditManagementNoticeIndex from '../notice/Index.vue'
import AuditManagementPersonalIndex from '../personal/Index.vue'
import AuditManagementProjectIndex from '../project/Index'
export default {
  name: 'AuditManagementIndex',
  components: {
    AuditManagementNoticeIndex,
    AuditManagementPersonalIndex,
    AuditManagementProjectIndex,
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'c7c1ae1cfbeb0c18',
      tab: '1',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
      ],
      checkedInfo: {},
      checkNoticeList: [],
      chargeNames: {},
      dialogVisible: false,
      reasonForm: {
        backReason: '',
      },
      reasonFormRules: {
        backReason: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: 'blur',
          },
        ],
      },
    }
  },
  watch: {
    checkedInfo: {
      handler(obj) {
        this.setLayoutActionList({ tg: !obj.ifCanReduceReview, th: !obj.ifCanReduceReview, chex: !obj.ifCanReduceRevoke })
      },
      deep: true,
    },
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
  },
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },

  methods: {
    setLayoutActionList(obj) {
      Object.keys(obj).forEach(it => {
        this.layoutActionList.find(item => item.name == it).disabled = obj[it]
      })
    },
    eventSearch() {
      if (this.tab == '1') {
        this.$refs.financeChargesPersonalRef.setReload()
      } else {
        this.$refs.financeChargesNoticeRef.setReload()
      }
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    getCheckedInfo(newValue) {
      this.checkedInfo = newValue
    },
    //通过/退回
    passClick(type) {
      if (Object.keys(this.checkedInfo).length === 0) {
        return this.$msSystem.message('至少选择一个减免项!', 'warning')
      }
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      let params = {
        rid: this.checkedInfo.rid,
        drtctg: type,
        chgdhxId: this.checkedInfo.chgdhxId ? this.checkedInfo.chgdhxId : null,
        bhkId: this.checkedInfo.bhkId ? this.checkedInfo.bhkId : null,
        backReason: this.reasonForm.backReason,
      }
      this.$msSystem.post(this.api + '/npe/submitReviewRelief-1', params, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$msSystem.message(res.mess, 'success')
        this.checkedInfo = {}
        if (type === 1 && this.tab == '1') {
          this.$refs.financeChargesPersonalRef.setReload()
        }
        if (type === 1 && this.tab == '2') {
          this.$refs.financeChargesNoticeRef.setReload()
        }
        if (type === 2 && this.tab == '1') {
          this.eventDialogCancel()
          this.$refs.financeChargesPersonalRef.setReload()
        }
        if (type === 2 && this.tab == '2') {
          this.eventDialogCancel()
          this.$refs.financeChargesNoticeRef.setReload()
        }
      })
    },
    //退回
    backClick() {
      if (Object.keys(this.checkedInfo).length === 0) {
        return this.$msSystem.message('至少选择一个减免项!', 'warning')
      }
      this.dialogVisible = true
    },
    //撤销
    chexClick() {
      if (Object.keys(this.checkedInfo).length === 0) {
        return this.$msSystem.message('至少选择一个减免项!', 'warning')
      }
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      let params = {
        rid: this.checkedInfo.rid,
        chgdhxId: this.checkedInfo.chgdhxId ? this.checkedInfo.chgdhxId : null,
        bhkId: this.checkedInfo.bhkId ? this.checkedInfo.bhkId : null,
        settMethod: this.tab === '1' ? this.$refs.financeChargesPersonalRef.selectRow.settMethod : null,
      }
      this.$msSystem.post(this.api + '/npe/revokeReviewRelief-1', params, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$msSystem.message(res.mess, 'success')
        this.$refs.financeChargesPersonalRef && this.$refs.financeChargesPersonalRef.setReload()
        this.$refs.financeChargesNoticeRef && this.$refs.financeChargesNoticeRef.setReload()
      })
    },

    // 弹窗取消
    eventDialogCancel() {
      this.reasonForm.backReason = ''
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['backReason'])
      })
      this.dialogVisible = false
    },
    // 弹窗关闭
    reasondialogClose() {
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['backReason'])
      })
    },
    // 确认
    eventDialogSure() {
      this.$refs.reasonForm.validate(val => {
        if (val) {
          this.passClick(2)
        }
      })
    },

    tabFul(val) {
      if (this.tab === val) {
        return
      }
      this.tab = val
      this.checkedInfo = {}
      if (this.tab === '1') {
        this.$refs.financeChargesPersonalRef && this.$refs.financeChargesPersonalRef.setReload()
      } else {
        this.$refs.financeChargesNoticeRef && this.$refs.financeChargesNoticeRef.setReload()
      }
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.audit-management-index {
  width: 100%;
  height: 100%;
  background: #f2f7f9;
  .audit-management-box {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    &-top-btn-img {
      display: inline-block;
      margin-right: 8px;
      width: 15.49px;
      height: 15.49px;
      background-size: 100% 100% !important;
    }
    &-tab {
      height: 30px;
      display: flex;
      align-items: center;
      background: linear-gradient(180deg, #ffffff, #f2f7f9);
      box-shadow: 0px 4px 13px -9px #c2d0df, 0px 0px 0px 0px #c6cfde inset, 0px -1px 0px 0px #c6cfde inset;
      &-li {
        width: 88px;
        height: 30px;
        font-size: 12px;
        line-height: 30px;
        text-align: center;
        background: #eef2f7;
        cursor: pointer;
        border-bottom: 1px solid #c6cfde;
        border-right: 1px solid #c6cfde;
      }

      .active {
        font-weight: 600;
        background: linear-gradient(180deg, #ffffff, #f2f7f9);
        color: #3953b3;
      }
    }
    &-content {
      display: flex;
      flex: 1;
      height: 0;
      &-left {
        // width: 348px;
        height: 100%;
        border-right: 4px solid #d1d6df;
        position: relative;
      }
      &-right {
        flex: 1;
        width: 0;
        height: 100%;
      }
    }
  }
}
</style>

<style lang="less"></style>
