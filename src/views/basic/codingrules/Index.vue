<template>
  <!-- 编码规则配置 -->
  <div class="coding-rules-index">
    <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @cx="search" @eventExit="eventExit"></action-index>
    <div class="coding-rules-index-content">
      <el-input class="ms-input ms-input-append-button searchbtn" v-model="idCodeOrDesc" placeholder="关键词检索" clearable>
        <el-button slot="append" icon="el-icon-search" @click="getCodeRuleList"></el-button>
      </el-input>
      <!-- 表格 -->
      <div class="tablebox">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" height="100%">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'operation'">
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click.native.prevent="editBhkItmRow(scope.row)" :disabled="ifOut"></el-button>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
    </div>
    <ConfigurationDialog ref="configurationdialogref" @getCodeRuleList="getCodeRuleList"></ConfigurationDialog>
  </div>
</template>

<script>
import ConfigurationDialog from './components/configurationdialog.vue'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'BasicCodingRules',
  components: { ConfigurationDialog },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'b12b049cbfdb38ad',
      layoutActionList: [{ name: 'cx', disabled: false }],
      idCodeOrDesc: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'paramTypeStr', label: '编码类型', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bsDesc', label: '说明', width: '500', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ruleDesc', label: '编码规则', width: '500', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      ifOut: false
    }
  },
  // 方法集合
  methods: {
    // 查询
    search() {
      this.getCodeRuleList()
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 获取编码规则集合
    getCodeRuleList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/systematic/getCodeRuleList-1', { idCodeOrDesc: this.idCodeOrDesc }, true, true, this.getCodeRuleListSuccess, this.error)
    },
    getCodeRuleListSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.codeRuleList
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    //编辑编码规则配置
    editBhkItmRow(row) {
      this.$refs.configurationdialogref.dialogVisible = true
      this.$refs.configurationdialogref.rid = row.rid
    },
    // 删除接口标准配置
    deleteBhkItmRow(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否确认删除', '删除编码规则配置', {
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
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/code/deleteCodeRule-1',
            { rid: row.rid },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.getCodeRuleList()
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.error
          )
        })
        .catch(() => {})
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.getCodeRuleList()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.coding-rules-index {
  width: 100%;
  height: 100%;
  &-content {
    height: calc(100% - 82px);
    margin-top: 10px;
    .searchbtn {
      width: 675px !important;
      margin-left: 11px;
    }
    .tablebox {
      width: 100%;
      height: calc(100% - 20px);
      margin-top: 8px;
      border-top: 1px solid #d1d6df;
    }
  }
}
</style>
