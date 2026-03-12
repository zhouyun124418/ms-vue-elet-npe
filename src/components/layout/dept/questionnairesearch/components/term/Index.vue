<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item label-width="52px" label="企业名称">
          <unit-index ref="crptRef" :innerWidth="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef"></ms-date-range>
        </el-form-item>

        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search(1)" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="状态">
          <el-radio class="ms-radio" v-model="msForm.ifComplete" :label="true">已完成</el-radio>
          <el-radio class="ms-radio" v-model="msForm.ifComplete" :label="false">未完成</el-radio>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="search(1)">检索</el-button>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import dealDate from '@/components/layout/dept/mixin/dealDate.js'
export default {
  name: 'DeptSearchTermIndex',
  mixins: [dealDate],
  props: {
    bhkCode: { type: String, required: false, default: '' },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        personNameLike: '',
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        peDateStart: '',
        peDateEnd: '',
        ifComplete: false
      },
      currentPage: 1
    }
  },
  watch: {},
  created() {},
  async mounted() {
    this.search(1)
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    search(currentPage) {
      if (currentPage) {
        this.currentPage = currentPage
      }
      // 没有正在编辑中，或者选中的是当前人，无需弹窗提醒
      if (!this.editing || this.checkRow === undefined || this.checkRow === null || this.checkRow.bhkCode === this.bhkCode) {
        return this.confirmSearch()
      }
      // 搜索弹窗确认切换
      this.searchMessageBox('当前人员未保存，切换将清除信息，是否确认切换？')
    },
    // 搜索弹窗确认切换
    searchMessageBox(message) {
      this.$msSystem
        .windowTop()
        .vm.$confirm(message, '信息提示', {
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
          this.$emit('setupdateEditing', true)
          this.confirmSearch()
        })
    },
    confirmSearch() {
      this.$store.commit('ROUTER_LOADING', true)
      const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
      const data = {
        ...this.msForm,
        bhkCode: this.bhkCode,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        currentPage: this.currentPage,
        crptId: crpt ? crpt.rid : undefined
      }
      this.$msSystem.postJson(this.api + '/npe/queryNeedFillList-1', data, true, true, this.deptSearchListSuccess, () => {
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    deptSearchListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        if (!this.bhkCode) return this.$emit('eventSearch', data.bhkList, data.count)
        // 查询不到数据，则提示，未查询到该人员
        if (data.bhkList.length === 0) {
          this.$msSystem.message('未查询到该人员', 'error')
          return
        }
        this.$emit('eventSearch', data.bhkList, data.count)
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  right: 0 !important;
  //top: 74px !important;
  left: 0 !important;
  z-index: 1001 !important;
  padding: 10px 0 !important;
  text-align: center !important;
  background: #f2f7f9 !important;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4) !important;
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
      margin-right: 2px !important;
      font-size: 13px !important;
    }
  }
}
</style>

<style lang="less"></style>
