<template>
  <div class="ms-menu-detail">
    <!-- 基础信息部分 -->
    <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="960px" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag>
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" label-position="right">
        <div class="box">
          <div class="message">
            <div class="mrssageleft"></div>
            <div class="mrssagelright">升级说明</div>
          </div>

          <div class="box-two">
            <div class="mrssageleft"></div>
            <div class="mrssagelright">升级明细完成</div>
          </div>
          <div>
            <el-form-item label-width="60px" label="状态：" style="margin-top:10px">
              <el-checkbox-group class="ms-checkbox-group" v-model="msForm.ifEnables">
                <el-checkbox class="ms-checkbox" :label="true">是</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label-width="150px" label="体检机构：" style="margin-top:10px">
              <el-input class="ms-input ms-input-append-button" v-model="input" placeholder="" clearable>
                <el-button slot="append" icon="el-icon-search"></el-button>
              </el-input>
            </el-form-item>
          </div>
        </div>
        <!-- <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span> -->
      </el-form>
      <div class="tablebox">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'menuTitle'">
                <template v-for="item in scope.row.menuNotice.split('.').length - 1" :row-key="item">{{ '\xa0\xa0\xa0' }}</template>
                <template>{{ scope.row.menuTitle }}</template>
              </template>
              <template v-else-if="header.prop === 'menuType'"></template>
              <template v-else-if="header.prop === 'menuUrl'"></template>
              <template v-else-if="header.prop === 'operation'">
                <!-- <el-button class="ms-button ms-button-text-26" type="text" @click="detail(scope.row)">详情</el-button> -->
                <el-button class="ms-button ms-button-text-26" type="text" @click="edit(scope.row)" v-if="$msValidate.checkbtns(btns[0])">下载离线包</el-button>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <!-- 列表展示部分 -->
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsMenuDetail',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      dialogVisible: false,
      menuTypes: ['目录', '内部菜单', '外部菜单'],
      dataList: [],
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'menuNotice', label: '体检机构', width: '200', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuTitle', label: '联系人', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuCode', label: '是否升级完成', width: '340', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'menuType', label: '最近升级', width: '200', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      msForm: {
        input: '',
        ifEnables: []
      }
    }
  },
  created() {},
  mounted() {
    // this.detail()
  },
  computed: {},
  methods: {
    showDetail(rid) {
      this.dialogVisible = true
      this.rid = rid
      this.detail()
    },
    detail() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        rid: this.rid
      }
      this.$msSystem.get(this.api + '/systematic/getMenu-1', data, true, true, this.detailSuccess, this.error)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.dataList.push({ key: '菜单编号：', value: data.menu.menuNotice })
        this.dataList.push({ key: '菜单标题：', value: data.menu.menuTitle })
        this.dataList.push({ key: '菜单编码：', value: data.menu.menuCode })
        this.dataList.push({ key: '菜单图标：', value: data.menu.menuIcon })
        this.dataList.push({ key: '菜单子图标：', value: data.menu.menuChildIcon })
        this.dataList.push({ key: '菜单类别：', value: this.menuTypes[data.menu.menuType] })
        if (data.menu.menuType !== 0) this.dataList.push({ key: '菜单URL：', value: data.menu.menuUrl })
        this.$store.commit('ROUTER_LOADING', false)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeDialog() {
      this.dataList = []
    }
  }
}
</script>

<style lang="less" scoped>
.box {
  width: 940px;
  margin: 0 auto;
  margin-top: 20px;
  background: rgba(242, 247, 249, 1);
  border-radius: 4px;
}
.message {
  display: flex;
}
.box-two {
  display: flex;
  margin-top: 150px;
}
.mrssageleft {
  width: 3px !important;
  height: 16px !important;
  margin-left: 12px !important;
  background: #f29542 !important;
}
.mrssagelright {
  -webkit-box-flex: 0 !important;
  flex: none !important;
  margin-left: 6px !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  color: var(--subtitleSpanColor) !important;
}
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.el-scrollbar__view {
  height: 100% !important;
}
.ms-menu {
  width: 100%;
  height: 100%;
  .tablebox {
    height: calc(100% - 200px);
  }
  .pagination {
    position: fixed;
    bottom: 0;
    width: 100%;
  }
}
</style>

<style lang="less"></style>
