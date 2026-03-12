<template>
  <div class="credit-management-index">
    <div class="credit-management-box">
      <action-index :layoutActionList="layoutActionList" @xz="add" @tj="addChg" @chex="revoke" @cx="eventSearch" :layoutList="[2]" @eventExit="eventModelOut"></action-index>
      <div class="credit-management-box-tab">
        <div class="credit-management-box-tab-li" :class="{ active: tab == '1' }" @click="tabFul('1')">人员减免</div>
        <div class="credit-management-box-tab-li" :class="{ active: tab == '2' }" @click="tabFul('2')">通知单减免</div>
      </div>
      <div class="credit-management-box-content" ref="box">
        <div class="credit-management-box-content-left">
          <keep-alive>
            <credit-management-personal-index ref="financeChargesPersonalRef" @personalList="personalList" v-if="tab === '1'"></credit-management-personal-index>
          </keep-alive>
          <keep-alive>
            <credit-management-notice-index ref="financeChargesNoticeRef" @noticeList="personalList" v-if="tab === '2'"></credit-management-notice-index>
          </keep-alive>
        </div>
        <div class="credit-management-box-content-right" @click="setIfTermShow">
          <credit-management-project-index ref="financeChargesProjectRef" :tabType="tab" :checklist="checkPersonalList" @clearData="clearData" @reLoad="reLoad"></credit-management-project-index>
        </div>
      </div>
    </div>
    <add-person-credit-index @getInfo="getInfo" ref="personCreditIndexRef"></add-person-credit-index>
    <add-notice-credit-index @getInfo="getInfo" ref="noticeCreditIndexRef"></add-notice-credit-index>
  </div>
</template>

<script>
import CreditManagementNoticeIndex from '../notice/Index.vue'
import CreditManagementPersonalIndex from '../personal/Index.vue'
import CreditManagementProjectIndex from '../project/Index'
import AddPersonCreditIndex from '../add/AddPersonCreditIndex.vue'
import AddNoticeCreditIndex from '../add/AddNoticeCreditIndex.vue'
export default {
  name: 'CreditManagementIndex',
  components: {
    CreditManagementNoticeIndex,
    CreditManagementPersonalIndex,
    CreditManagementProjectIndex,
    AddPersonCreditIndex,
    AddNoticeCreditIndex,
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'dd1187af902fbb72',
      tab: '1',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
      ],
      checkPersonalList: [],
      settMethod: 0,
      seletcRow: {},
    }
  },
  watch: {
    checkPersonalList: {
      handler(val) {
        if (val.length > 0) {
          let obj = val[0]
          this.setLayoutActionList({ tj: !obj.ifCanReduceSubmit, chex: !obj.ifCanReduceRevoke })
        } else {
          this.setLayoutActionList({ tj: true, chex: true })
        }
      },
      deep: true,
    },
  },
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.eventModelOut()
    }
  },
  computed: {},
  methods: {
    setLayoutActionList(obj) {
      Object.keys(obj).forEach(it => {
        this.layoutActionList.find(item => item.name == it).disabled = obj[it]
      })
    },
    setIfTermShow() {
      if (this.tab == '1') {
        this.$refs.financeChargesPersonalRef.setIfTermShow()
      }
      if (this.tab == '2') {
        this.$refs.financeChargesNoticeRef.setIfTermShow()
      }
    },
    //返回人员信息
    personalList(newValue) {
      this.$refs.financeChargesProjectRef.isUse = false
      this.checkPersonalList = JSON.parse(JSON.stringify(newValue))
    },
    addChg() {
      this.$refs.financeChargesProjectRef.submitForm()
    },
    clearData(newVal) {
      if (newVal === '1') {
        this.$refs.financeChargesPersonalRef.clear()
      } else {
        this.$refs.financeChargesNoticeRef.clear()
      }
    },
    tabFul(val) {
      if (this.tab === val) {
        return
      }
      let flag = false
      this.tab = val
      this.$nextTick(async () => {
        if (this.tab === '1') {
          flag = this.$refs.financeChargesPersonalRef.getRowStatus()
        } else {
          flag = this.$refs.financeChargesNoticeRef.getRowStatus()
        }
        if (flag) {
          let res = await this.$msSystem
            .windowTop()
            .vm.$confirm('当前存在新增减免未提交,是否切换？', '信息提示', {
              customClass: 'ms-message-box',
              iconClass: 'iconfont icon_td-Reconfirm-F',
              confirmButtonClass: 'ms-button ms-button-primary-28',
              cancelButtonClass: 'ms-button ms-button-secondary-28',
              confirmButtonText: '确认',
              showCancelButton: true,
              cancelButtonText: '取消',
              closeOnClickModal: false,
              type: 'warning',
            })
            .catch(err => err)
          if (res !== 'confirm') {
            return
          }
        }

        this.tab = val
        this.$refs.financeChargesProjectRef.isUse = false
        this.checkPersonalList = []
        if (this.tab == '1') {
          this.$refs.financeChargesPersonalRef.tabSearch()
        } else {
          this.$refs.financeChargesNoticeRef.tabSearch()
        }
      })
    },
    // 撤销
    revoke() {
      this.$refs.financeChargesProjectRef.revoke()
    },
    //新增
    async add() {
      if (!this.layoutActionList[2].disabled && !this.seletcRow.submitDate) {
        let res = await this.$msSystem
          .windowTop()
          .vm.$confirm('是否放弃当前修改？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
        this.reLoad('')
      }
      if (this.tab === '1') {
        this.$refs.personCreditIndexRef.dialogVisible = true
      } else {
        this.$refs.noticeCreditIndexRef.dialogVisible = true
      }
    },
    //获取新增人员减免信息
    getInfo(row, info) {
      this.seletcRow = row
      if (this.tab === '1') {
        this.$refs.financeChargesPersonalRef.setSelectRow({
          submitDate: '',
          personName: row.personName,
          bhkCode: row.bhkCode,
        })
      } else {
        this.$refs.financeChargesNoticeRef.setSelectRow({
          submitDate: '',
          payUnit: row.payUnit,
          chgdhxcod: row.chgdhxcod,
          amoutReceivable: row.amoutReceivable,
        })
      }
      this.checkPersonalList = [
        {
          ...info,
        },
      ]
    },
    //新增提交重新加载
    reLoad(id) {
      if (this.tab == 1) {
        this.$refs.financeChargesPersonalRef.setReload(id)
      } else {
        this.$refs.financeChargesNoticeRef.setReload(id)
      }
    },
    eventSearch() {
      if (this.tab == 1) {
        this.$refs.financeChargesPersonalRef.search()
      } else {
        this.$refs.financeChargesNoticeRef.search()
      }
    },
    // 退出当前模块
    eventModelOut() {
      if (this.layoutActionList[3].disabled) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.credit-management-index {
  width: 100%;
  height: 100%;
  background: #f2f7f9;
  .credit-management-box {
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
