<template>
  <div class="occupational-diseases-index">
    <div class="occupational-diseases-index-tip">
      <el-input class="ms-input ms-input-append-button" v-model="searchValue" @keyup.enter.native="eventSearch" @input="changeSearch" placeholder="请输入关键词" clearable style="width:650px !important">
        <el-button slot="append" icon="el-icon-search" @click="eventSearch"></el-button>
      </el-input>
      <span style="margin-left:15px;font-size:12px;">
        显示停用项
        <el-switch v-model="switchValue" style="margin-left:5px;vertical-align: -6px;"></el-switch>
      </span>
    </div>
    <div class="occupational-diseases-index-table">
      <el-table ref="msTable" class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderListOccupationalDiseases, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :header-cell-style="{ textAlign: 'center' }" highlight-current-row show-overflow-tooltip>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderListOccupationalDiseases" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
          <template slot-scope="scope">
            <template v-if="header.prop === 'ifEnable'">
              <span :style="{ color: !scope.row[header.prop] ? 'rgba(255, 64, 79, 1)' : '' }">
                {{ scope.row['ifEnable'] ? '启用' : '停用' }}
              </span>
            </template>
            <template v-else-if="header.prop === 'contraindicationName'">
              <img v-if="scope.row.ifStd" src="@/assets/ico/ic_GB.svg" style="margin-right:6px; vertical-align: middle;" />
              <span v-html="getName(scope.row)"></span>
            </template>
            <template v-else-if="header.prop === 'caozuo'">
              <div style="width:100%;text-align:left">
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventEdit(scope.row)" :disabled="ifOut"></el-button>
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)" :disabled="ifOut"></el-button>
              </div>
            </template>
            <template v-else>
              {{ scope.row[header.prop] }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderListOccupationalDiseases, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <div class="page-box">
      <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
export default {
  name: 'OccupationalDiseases',
  components: {},
  props: ['totalNum', 'ifOut'],
  data() {
    return {
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      api: this.$store.state.api,
      searchValue: '',
      switchValue: false,
      currentPage: 1,
      pageSize: 18,
      total: 0,
      // 列选项数组
      tableHeaderListOccupationalDiseases: [
        { prop: 'upContraindicationCode', label: '编码层级', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'contraindicationName', label: '职业禁忌证', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifEnable', label: '状态', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'caozuo', label: '操作', width: '80', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: []
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderListOccupationalDiseases', () => (this.tableKey = this.$msSystem.uuid()))
  },
  watch: {},
  methods: {
    changeSearch(e) {
      if (e == '') {
        this.eventSearch()
      }
    },
    getName(row) {
      const arr = row.contraindicationCode.split('.')
      let str = ''
      for (let i = 0; i < arr.length - 1; i++) {
        str += '&nbsp;&nbsp;&nbsp;'
      }
      str += row.contraindicationName
      return str
    },
    eventSearch(flag = true) {
      if (flag) {
        this.currentPage = 1
        this.$refs.msTable.setCurrentRow()
        this.newNum = true
      }
      const param = {
        name: this.searchValue.toUpperCase(),
        showDisabled: this.switchValue,
        currentPage: this.currentPage
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBasicContraindicationList-1', param, true, true, this.onSuccess)
    },
    onSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type == '99') return this.$router.push({ name: 'MsError', params: { mess: res.mess } })
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      this.total = res.tjContraindicationCount
      if (this.newNum) {
        this.$emit('update:totalNum', this.total)
        this.newNum = false
      }
      this.dataList = res.tjContraindicationList
    },
    eventEdit(row) {
      if (row.ifStd && !this.users?.ifSuperAdmin) return this.$msSystem.message('该数据关联职业健康相关标准，不能修改', 'error')
      const obj = {
        rid: row.rid,
        aimpathermaName: row.contraindicationName,
        ifEnable: row.ifEnable,
        num: row.num,
        pyxName: row.pyxName,
        aimpathermaCode: row.contraindicationCode,
        upAimpathermaCode: row.upContraindicationCode,
        judgeExpression: row.judgeExpression,
        rmk: row.rmk
      }
      this.$parent.eventOpenDialog(obj)
    },
    async eventDelete(row) {
      if (row.ifStd) return this.$msSystem.message('该数据关联职业健康相关标准，不能删除', 'error')
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该项吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res != 'confirm') return
      this.$msSystem.get(this.api + '/npe/deleteBasicTjContraindication-1', { rid: row.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
        this.eventSearch()
      })
    },
    currentChange(val) {
      this.currentPage = val
      this.eventSearch(false)
    }
  }
}
</script>

<style lang="less" scoped>
.occupational-diseases-index {
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  height: 0;
  &-tip {
    box-sizing: border-box;
    padding: 8px 12px;
  }
  &-table {
    flex: 1;
    height: 0;
    /deep/.ms-table {
      thead tr:first-child th {
        border-top: 1px solid #c6cfde !important;
      }
    }
  }
}
</style>
