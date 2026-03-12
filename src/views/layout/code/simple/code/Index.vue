<template>
  <div class="ms-code-simple-code">
    <!-- 条件搜索部分 -->
    <el-dialog class="dialogwidth" custom-class="ms-dialog standard-dialog" :title="'码表维护（' + codeTypeName + '）'" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" top="5vh" v-el-drag>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
        <div style="margin-top:8px;">
          <el-form-item label-width="85px" label="码表名称：" prop="codeNameLike">
            <el-input class="ms-input" v-model="msForm.codeNameLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
          </el-form-item>
          <el-form-item label-width="50px" label="状态：" prop="ifEnables">
            <el-checkbox-group class="ms-checkbox-group" v-model="msForm.ifEnables">
              <el-checkbox class="ms-checkbox" :label="true">启用</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="false">停用</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label-width="10px">
            <el-button class="ms-button ms-button-primary-28" type="primary" icon="el-icon-search" @click="search(1)">查询</el-button>
            <el-button class="ms-button ms-button-secondary-28" icon="el-icon-plus" @click="add()" v-if="$msValidate.checkbtns(btns[0])">添加</el-button>
          </el-form-item>
        </div>
      </el-form>
      <!-- 列表展示部分 -->
      <div style="flex:1;height:0">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderList1, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList1" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              <template v-if="header.prop === 'codeName'">
                <template v-for="item in scope.row.codeLevelNo.split('.').length - 1" :row-key="item">{{ '\xa0\xa0\xa0' }}</template>
                <template>{{ scope.row.codeName }}</template>
              </template>
              <template v-else-if="header.prop === 'operation'">
                <el-button class="ms-button ms-button-text-26" type="text" @click="edit(scope.row)" v-if="$msValidate.checkbtns(btns[0])">编辑</el-button>
                <el-button class="ms-button ms-button-text-26" type="text" @click="childAdd(scope.row)" v-if="codeTypeIfTree && $msValidate.checkbtns(btns[0])">子级添加</el-button>
                <el-button class="ms-button ms-button-text-26" :style="scope.row.ifEnable ? 'color: #e72b00 !important;' : ''" type="text" @click="enable(scope.row)" v-if="$msValidate.checkbtns(btns[0])">{{ scope.row.ifEnable ? '停用' : '启用' }}</el-button>
                <el-button v-if="!scope.row.ifEnable && $msValidate.checkbtns(btns[0])" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deletion(scope.row)"></el-button>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderList1, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>

      <!-- 分页器部分 -->
      <span slot="footer" class="dialog-footer" style="display:flex;align-items:center;justify-content:space-between;">
        <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
    <Edit ref="edit" @updateCode="updateCode"></Edit>
  </div>
</template>

<script>
import Edit from './edit/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'MsCodeSimpleCode',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      codeTypeId: '',
      codeTypeCode: '',
      codeTypeName: '',
      codeTypeIfTree: '',
      btns: ['d06b90b5f803e72d'],
      msForm: {
        codeNameLike: '',
        ifEnables: [true]
      },
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList1: [
        { prop: 'codeLevelNo', label: '码表结构层次编码', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'codeNo', label: '码表编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'num', label: '排序', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'codeName', label: '码表名称', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'standardCode', label: '标准编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'operation', label: '操作', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      offsetWidth: 0,
      tablekey: this.$msSystem.uuid()
    }
  },
  components: {
    Edit
  },
  created() {
    this.$emit('breadcrumb', this.codeTypeName, false)
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dialogwidth'), this.callback)
  },
  activated() {
    // if (this.$route.params.fresh) this.search(this.currentPage)
  },
  computed: {
    dialogwidth() {
      if (this.offsetWidth > 1000) {
        return '70%'
      } else {
        return '700px'
      }
    }
  },
  methods: {
    // 监听组件宽高
    callback(offsetWidth, offsetHeight) {
      this.offsetWidth = offsetWidth
    },
    updateCode() {
      this.search(this.currentPage)
    },
    showCode(rid, codeTypeCode, codeTypeName, ifTree) {
      this.dialogVisible = true
      this.tablekey = this.$msSystem.uuid()
      this.codeTypeId = rid
      this.codeTypeCode = codeTypeCode
      this.codeTypeName = codeTypeName
      this.codeTypeIfTree = ifTree
      this.search(this.currentPage)
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey = this.$msSystem.uuid()))
    },
    currentChange(currentPage) {
      this.search(currentPage)
    },
    search(currentPage) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      const data = {
        currentPage: this.currentPage,
        codeTypeCode: this.codeTypeCode,
        codeNameLike: this.msForm.codeNameLike,
        ifEnable: this.msForm.ifEnables.length === 1 ? this.msForm.ifEnables[0] : null
      }
      this.$msSystem.get(this.api + '/systematic/getSimpleCodeList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.simpleCodeList
        this.total = data.simpleCodeCount
        this.pageSize = data.pageSize
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    enable(row) {
      // this.$msSystem
      //   .windowTop()
      //   .vm.$confirm(row.ifEnable ? '确定要停用吗？' : '确定要启用吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
      //   .then(() => {
      this.$store.commit('ROUTER_LOADING', true)

      const data = { rid: row.rid, ifEnable: !row.ifEnable }
      this.$msSystem.post(this.api + '/systematic/modifySimpleCodeState-1', data, true, true, this.enableSuccess, this.error)
      // })
      // .catch(() => {})
    },
    enableSuccess(data) {
      if (data.type === '00') {
        this.search(this.currentPage)
        // let codeTypeCodeList = []
        // for (let key in CodeEnum) {
        //   if (CodeEnum[key].type === 'CODE_TYPE') codeTypeCodeList.push(CodeEnum[key].key)
        // }
        // const codeTypeCodes = codeTypeCodeList.join(',')

        // this.$msApiCache.simpleCodesCache(this, codeTypeCodes)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    deletion(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('确定要删除吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          const data = { rid: row.rid }
          this.$msSystem.post(this.api + '/systematic/deleteSimpleCode-1', data, true, true, this.deletionSuccess, this.error)
        })
        .catch(() => {})
    },
    deletionSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.search(this.currentPage)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    add() {
      this.$refs.edit.showEdit({ codeTypeId: this.codeTypeId, title: '添加', codeTypeCode: this.codeTypeCode })
    },
    edit(row) {
      this.$refs.edit.showEdit({ rid: row.rid, title: '编辑' })
    },
    childAdd(row) {
      this.$refs.edit.showEdit({ parentId: row.rid, codeName: row.codeName, title: `子级添加（${row.codeName}）` })
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeDialog() {
      this.currentPage = 1
      this.$refs.msForm.resetFields()
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__wrap {
  background: rgba(242, 247, 249, 1);
}
</style>

<style lang="less"></style>
