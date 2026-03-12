<template>
  <div class="print-model-set">
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @xz="eventAdd" @cx="eventSearch"></action-index>
    <div class="print-model-set-filter">
      <el-input class="ms-input ms-input-append-button" v-model="searchValue" @keyup.enter.native="eventSearch" placeholder="请输入关键词" clearable style="width:650px !important">
        <el-button slot="append" icon="el-icon-search" @click="eventSearch"></el-button>
      </el-input>
    </div>
    <div class="print-model-set-content">
      <el-table ref="msTable" class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row>
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
          <template slot-scope="scope">
            <template v-if="header.prop == 'reportType'">{{ reportTypeName(scope.row.reportType) }}</template>
            <template v-else-if="['ifDefault', 'ifPrint', 'ifExport'].includes(header.prop)">{{ scope.row[header.prop] ? '是' : '否' }}</template>
            <template v-else-if="header.prop === 'caozuo'">
              <div style="width:100%;text-align:left">
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventEdit(scope.row)"></el-button>
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)"></el-button>
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-download" @click="eventDownload(scope.row)"></el-button>
              </div>
            </template>
            <template v-else>
              {{ scope.row[header.prop] }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <!-- <div class="print-model-set-foot">
      <span style="font-size:12px;margin-left:15px;">
        显示停用项
        <el-switch v-model="switchValue" style="margin-left:5px;vertical-align: -6px;" @change="eventSearch"></el-switch>
      </span>
    </div> -->
    <ModelSetDialog ref="modelSetRef" :tip-title="tipTitle" :type-list="typeList" :deptList="deptList" :bhkitmList="bhkitmList"></ModelSetDialog>
  </div>
</template>

<script>
import ModelSetDialog from '@/views/basic/printmodel/components/ModelSetDialog'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'BasicPrintModelSet',
  components: { ModelSetDialog },
  data() {
    return {
      menuCode: 'a94c12a27e21cf41',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      file: this.$store.state.file,
      api: this.$store.state.api,
      layoutActionList: [{ name: 'cx' }, { name: 'xz' }],
      switchValue: false,
      searchValue: '',
      tableHeaderList: [
        { prop: 'reportType', label: '报表类型', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, initShow: false },
        { prop: 'reportName', label: '报表名称', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifDefault', label: '是否默认', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        // { prop: 'ifPrint', label: '用于打印', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        // { prop: 'ifExport', label: '用于导出', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'caozuo', label: '操作', width: '110', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      typeList: [],
      tipTitle: '打印模板新增',
      deptList: [],

      bhkitmList: [] // 项目组合列表
    }
  },
  computed: {
    reportTypeName() {
      return type => {
        const res = this.typeList.find(e => e.key == type)?.value
        return res
      }
    }
  },
  created() {
    // 获取项目组合列表
    this.$msApiCache.currencyCacheValue(this, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', bhkitmList => {
      this.bhkitmList = bhkitmList
    })
  },
  mounted() {
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    this.getTypeList()
    this.getDeptList()
    this.eventSearch()
  },
  methods: {
    getTypeList() {
      this.$msSystem.get(this.api + '/npe/getPrintTypeList-1', {}, true, true, res => {
        this.typeList = res.printTypeList
      })
    },
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.deptList = data.deptList
          this.getFlatData()
        }
      })
    },
    //生成遍层级项目结构
    getFlatData() {
      const arr = []
      this.deptList.forEach(item => {
        arr.push({ rid: item.rid, pyxName: item.pyxName, name: item.name, code: item.rid + '', upCode: item.rid + '' })
        if (item.children?.length > 0) {
          item.children.forEach(it => {
            arr.push({ rid: it.rid, pyxName: it.pyxName, name: it.name, code: it.rid + '', upCode: item.rid + '' })
          })
        }
      })
      this.deptList = [...arr]
    },
    eventAdd() {
      this.tipTitle = '打印模板新增'
      this.$refs.modelSetRef.dialogVisible = true
    },
    eventDownload(row) {
      const suff = row.reportFilePath.split('.')[1]
      this.$msSystem.downloadUrlFile(row.reportName + '.' + suff, this.file + row.reportFilePath)
    },
    eventSearch() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getParameterPrintList-1',
        {
          reportNameLike: this.searchValue,
          ifShowAll: this.switchValue
        },
        true,
        true,
        this.onSuccess,
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    onSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      this.dataList = res.parameterPrintList
      this.$nextTick(() => {
        this.$refs.msTable.setCurrentRow()
        this.$refs.msTable.bodyWrapper.scrollTop = 0
      })
    },
    eventEdit(row) {
      this.tipTitle = '打印模板编辑'
      this.$refs.modelSetRef.msForm.rid = row.rid
      this.$refs.modelSetRef.dialogVisible = true
    },
    async eventDelete(row) {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该项吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res != 'confirm') return
      this.$msSystem.get(this.api + '/npe/deleteParameterPrint-1', { rid: row.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
        this.eventSearch()
      })
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.print-model-set {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-filter {
    box-sizing: border-box;
    padding: 8px 12px;
  }
  &-content {
    flex: 1;
    width: 100%;
    height: 0;
    border-top: 1px solid #c6cfde;
  }
  &-foot {
    display: flex;
    align-items: center;
    height: 35px;
    border-top: 1px solid #c6cfde;
  }
}
</style>
