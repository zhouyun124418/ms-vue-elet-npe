<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item label-width="52px" label="企业名称">
          <unit-index ref="crptRef" :innerWidth="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="合成日期" v-if="deptSearchModule === 1000">
          <ms-date-range ref="hcDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="提交日期">
          <ms-date-range ref="submitDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="审核状态">
          <el-checkbox-group v-model="msForm.drtctgs">
            <el-checkbox class="ms-checkbox" label="0">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" label="1">审核通过</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2">审核退回</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="search(1)">检索</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeptSearchTermIndex',
  props: {
    bhkCode: { type: String, required: false, default: '' },
    chgdhxcod: { type: String, required: false, default: '' },
    deptSearchModule: { type: Number, required: true },
    deptSearchState: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false },
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        personNameLike: '',
        deptSearchState: 2,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        submitDateStart: '', //提交开始日期
        submitDateEnd: '', //提交结束日期
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        makeDateEnd: '', //通知单合成结束日期
        makeDateStart: '', //通知单合成开始日期
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
      currentPage: 1,
    }
  },
  watch: {
    'msForm.deptSearchState'() {
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      this.commonDefaultDate(false)
    },
  },
  created() {},
  mounted() {
    this.defaultRegisterDate()
    this.search()
    this.$refs['submitDateRef'] && this.$refs['submitDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
  },
  methods: {
    // 登记日期赋值
    commonDefaultDate(flag) {
      if (flag) {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      } else {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(null, null)
      }
    },
    // 登记日期默认赋值
    defaultRegisterDate() {
      this.commonDefaultDate(false)
    },
    // 还原查询条件
    resetSearch() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = 2
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.search()
    },
    // 获取单科查询人员列表
    search(currentPage) {
      if (currentPage) {
        this.currentPage = currentPage
      }
      this.noticeCreditSearch()
    },

    //通知单查询
    noticeCreditSearch() {
      let data = {}
      if (this.chgdhxcod) {
        data = {
          chgdhxcod: this.chgdhxcod,
          crpdrt: 2,
          currentPage: this.currentPage,
        }
        this.msForm.crptId = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs['hcDateRef'].setDate(null, null)
        this.$refs['submitDateRef'].setDate(null, null)
      } else {
        const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        data = {
          ...this.msForm,
          currentPage: this.currentPage,
          crptId: crpt ? crpt.rid : undefined,
          chgdhxcod: this.chgdhxcod,
          drtctgs: this.msForm.drtctgs.length > 0 ? this.msForm.drtctgs.join(',') : '',
          makeDateStart: this.$refs['hcDateRef'] && this.$refs['hcDateRef'].getDateStart(),
          makeDateEnd: this.$refs['hcDateRef'] && this.$refs['hcDateRef'].getDateEnd(),
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd(),
          crpdrt: 2,
        }
      }
      for (let key in data) {
        if (data[key] == '') {
          delete data[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.get(this.api + '/npe/getChgdrtList-1', data, true, true, this.searchNoticeSuccess, this.error)
    },
    searchNoticeSuccess(data) {
      if (data.type === '00') {
        this.noticeList = data.chgdrtList || []
        if (this.chgdhxcod !== '' && this.noticeList.length === 0) {
          //根据输入框查询是否有这个体检编号的人
          this.fSearchNoticeCode()
          return
          // return this.$msSystem.message('未查询到通知单信息', 'warning')
        }
        this.$emit('setcurrentpage', false, this.currentPage, this.noticeList[0])
        this.$emit('getCreditNoticeList', this.noticeList, data.count)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    fSearchNoticeCode() {
      this.$msSystem.get(
        this.api + '/npe/getChgdhxReliefList-1',
        {
          currentPage: 1,
          chgdhxcod: this.chgdhxcod,
        },
        true,
        true,
        result => {
          this.$parent.chgdhxcod = ''
          if (result.type !== '00') {
            return this.$msSystem.message(result.mess, 'error')
          }
          if (result.ifSett) {
            return this.$msSystem.message('该通知单已经收费', 'warning')
          }
          if (result.chgdhxReliefCount > 0) {
            this.$msSystem.get(
              this.api + '/npe/getReliefDetail-1',
              {
                ifInReview: false,
                crpdrt: 2,
                chgdhxId: result.chgdhxReliefList[0].rid,
                ifDhk: true,
              },
              true,
              true,
              res => {
                if (res.type !== '00') {
                  return this.$msSystem.message(res.mess, 'error')
                }
                this.$emit('getInfo', result.chgdhxReliefList[0], res.reliefDetail)
              }
            )
          } else {
            this.$msSystem.message('未查询到通知单信息', 'warning')
          }
        }
      )
    },
    // 出弹窗
    error() {
      this.$msSystem.message('人员列表查询失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  //top: 74px !important;
  left: 0 !important;
  right: 0 !important;
  padding: 10px 0 !important;
  text-align: center !important;
  background: #f2f7f9 !important;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4) !important;
  z-index: 1001 !important;

  .ms-form {
    display: flex !important;
    justify-content: center !important;

    .ms-radio + .ms-radio {
      margin-left: 6px !important;
    }
  }

  .ms-button-text-icon-28 {
    margin-top: 0 !important;

    & > :first-child {
      font-size: 13px !important;
      margin-right: 2px !important;
    }
  }
}
</style>

<style lang="less"></style>
