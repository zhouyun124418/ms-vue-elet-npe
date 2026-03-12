<template>
  <div class="basic-tag-index">
    <div class="basic-tag-index-toolbar">
      <action-index :layoutActionList="layoutActionList" @xz="eventOperateClick(0)" @xg="eventOperateClick(1)" :layoutList="[2]" @eventExit="eventExit" @sc="eventDelete" @cx="eventSearch(1)"></action-index>
    </div>
    <div class="basic-tag-index-main">
      <div class="basic-tag-index-main-aside">
        <el-input class="ms-input ms-input-append-button" v-model="msForm.contentLike" @keyup.enter.native="eventSearch(1)" placeholder="请输入标签名或拼音简称" clearable style="width:650px !important">
          <el-button slot="append" icon="el-icon-search" @click="eventSearch(1)"></el-button>
        </el-input>
      </div>
      <div class="basic-tag-index-main-section">
        <div class="tablebox">
          <el-table class="ms-table" ref="msTableRef" style="width: 100%;" row-key="rid" height="100%" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" highlight-current-row @current-change="eventTableChange" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
            <template slot="empty">
              <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template slot-scope="scope">
                <template v-if="header.prop === 'labelCode'">{{ scope.row.upLabelCode && scope.row.upLabelCode !== '-1' ? `${scope.row.upLabelCode}.${scope.row.labelCode}` : scope.row.labelCode }}</template>
                <template v-else-if="header.prop === 'labelType'">
                  <span>{{ scope.row.labelType | filterLableType }}</span>
                </template>
                <template v-else-if="header.prop === 'labelColor'">
                  <div class="color-block" :style="{ background: scope.row.labelColor }"></div>
                </template>
                <template v-else-if="header.prop === 'rmk'">
                  <div style="width:100%; text-align:left">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventOperateClick(1, scope.row)" :disabled="ifOut"></el-button>
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)" :disabled="ifOut"></el-button>
                  </div>
                </template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <!-- 编辑标签 -->
    <edit-tag-index ref="EditTagIndex"></edit-tag-index>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import EditTagIndex from './components/EditTag.vue'
export default {
  name: 'BasicTagIndex',
  components: { EditTagIndex },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: '52371e5ecfd02116',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'sc', disabled: true }
      ],
      // 列选项数组
      tableHeaderList: Tool.tableHeadList(),
      msForm: {
        contentLike: '',
        currentPage: 1
      },
      total: 0,
      pageSize: 18,
      dataList: [],
      tagList: [],
      selectRow: null,
      ifOut: false
    }
  },
  watch: {
    selectRow: {
      handler(val) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
        if (!val) {
          this.layoutActionList[2].disabled = true
          this.layoutActionList[3].disabled = true
          return
        }
        this.layoutActionList[2].disabled = false
        this.layoutActionList[3].disabled = false
      },
      deep: true
    }
  },
  filters: {
    filterLableType(type) {
      let typeName = ''
      switch (type) {
        case 1:
          typeName = '人员'
          break
        case 2:
          typeName = '套餐'
          break
        case 3:
          typeName = '企业'
          break
        default:
          typeName = ''
      }
      return typeName
    }
  },
  beforeCreate() {},
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    // 外出体检禁用 新增、修改、取消、保存、删除按钮
    if (this.ifOut) {
      Tools.disabledLayoutActionBtn(this.layoutActionList)
    }
    // 获取所有标签
    Tool.getAllTagList(this)
    this.eventSearch(1)
  },
  mounted() {
    // 设置_this
    Tool.setThat(this)
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    // 搜索
    eventSearch(page) {
      this.msForm.currentPage = page
      // 查询
      Tool.searchTagList(this)
    },

    //新增、修改
    eventOperateClick(type, row) {
      if (row !== undefined && row !== null) {
        this.selectRow = row
      }
      this.$nextTick(() => {
        this.$refs.EditTagIndex && this.$refs.EditTagIndex.setShow(type, this.total, this.tagList)
      })
    },

    //删除
    async eventDelete(row) {
      if (row !== undefined && row !== null) {
        this.selectRow = row
      }
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除体检信息？', '信息提示', {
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
          Tool.deleteTagId(this)
        })
    },
    //当前页码改变
    currentChange(val) {
      this.eventSearch(val)
    },
    //选中当前行
    eventTableChange(currentRow) {
      this.selectRow = currentRow
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-tag-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    &-aside {
      box-sizing: border-box;
      padding: 12px;
    }
    &-section {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 100%;
      height: 0;
      border-top: 1px solid #c6cfde;
      .tablebox {
        flex: 1;
        height: 0;
      }
    }
  }
}
.color-block {
  width: 16px;
  height: 16px;
  margin: 0 auto;
  border-radius: 2px;
}
</style>
<style lang="less"></style>
