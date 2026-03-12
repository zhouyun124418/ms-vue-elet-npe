<template>
  <div class="add-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="新增减免" :visible.sync="dialogVisible" :close-on-click-modal="false" width="960px" @open="dialogVisibleOpen" @close="dialogVisibleClose" top="5vh" v-el-drag>
      <div class="add-index-content">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" inline>
          <div>
            <el-form-item label-width="52px" label="企业名称">
              <unit-index ref="crptRef" :innerWidth="256" @eventCrptChange="eventCrptChange"></unit-index>
            </el-form-item>
            <el-form-item label-width="52px" label="通知单号">
              <el-input ref="chgdhxcodInputRef" class="ms-input" style="width: 200px !important;" v-model.trim="msForm.chgdhxcod" placeholder="请输入通知单号" clearable @keyup.enter="fSearch"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="52px" label="合成日期">
              <ms-date-range ref="djDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="52px">
              <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="fSearch">检索</el-button>
            </el-form-item>
          </div>
        </el-form>
        <div class="content-box">
          <div
            style="flex
          :1;height:0"
          >
            <el-table v-show="!routerLoading" class="ms-table" ref="tableRef" :data="tableData" style="width: 100%" height="100%" row-key="rid" border stripe highlight-current-row @current-change="currentChange">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="makeDate" label="合成日期" width="width" align="left" header-align="center">
                <template slot-scope="scope">
                  {{ scope.row.makeDate ? scope.row.makeDate.split(' ')[0] : '' }}
                </template>
              </el-table-column>
              <el-table-column prop="chgdhxcod" min-width="200" label="通知单号" width="width" align="left" header-align="center"></el-table-column>
              <el-table-column prop="payUnit" min-width="300" label="企业名称" width="width" align="left" header-align="center" show-overflow-tooltip></el-table-column>
              <el-table-column prop="amoutReceivable" min-width="100" label="金额" width="width" align="left" header-align="center" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
          <div v-show="!routerLoading" class="page-box">
            <el-pagination class="ms-pagination" @current-change="eventCurrentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
              <span>查询到 {{ total }} 条记录</span>
            </el-pagination>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'AddNoticeCreditIndex',
  components: {},
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: {
        currentPage: 1,
        makeDateStart: '',
        makeDateEnd: '',
        crptId: '',
        chgdhxcod: '',
      },
      total: 0,
      pageSize: 18,
      tableData: [],
      rules: {},
      selectRow: null,
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
  },
  methods: {
    //弹窗打开
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.chgdhxcodInputRef.focus()
        this.$refs['djDateRef'] && this.$refs['djDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        this.fSearch()
      })
    },
    //弹窗关闭
    dialogVisibleClose() {
      this.msForm = {
        currentPage: 1,
        makeDateStart: '',
        makeDateEnd: '',
        crptId: '',
        chgdhxcod: '',
      }
      this.selectRow = null
      this.$refs.crptRef.setEchoCrptId('')
      this.$refs.tableRef.setCurrentRow()
    },
    //选中当前行
    currentChange(row) {
      this.selectRow = row
    },
    eventCrptChange() {
      let obj = this.$refs.crptRef.getCrpt()
      this.msForm.crptId = obj ? obj.rid : ''
    },
    //查询
    fSearch() {
      this.$refs.tableRef.setCurrentRow()
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getChgdhxReliefList-1',
        {
          ...this.msForm,
          makeDateStart: this.$refs.djDateRef.getDateStart(),
          makeDateEnd: this.$refs.djDateRef.getDateEnd(),
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          if (res.ifSett) {
            return this.$msSystem.message('该通知单已经收费', 'warning')
          }
          this.total = res.chgdhxReliefCount
          this.tableData = res.chgdhxReliefList
        }
      )
    },
    //确认按钮
    sure() {
      if (!this.selectRow) {
        return this.$msSystem.message('请选择减免通知单!', 'warning')
      }
      this.$msSystem.get(
        this.api + '/npe/getReliefDetail-1',
        {
          ifInReview: false,
          crpdrt: 2,
          chgdhxId: this.selectRow.rid,
          ifDhk: true,
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$emit('getInfo', this.selectRow, res.reliefDetail)
          this.dialogVisible = false
        }
      )
    },
    //当前页改变
    eventCurrentChange(val) {
      this.msForm.currentPage = val
      this.fSearch()
    },
  },
}
</script>

<style lang="less" scoped>
.add-index-content {
  height: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .ms-form {
    padding: 10px 10px 0 10px !important;
  }
  .content-box {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 0;
    .page-box {
      border-top: 1px solid #c6cfde;
    }
  }
}
</style>
