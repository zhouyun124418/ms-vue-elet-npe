<template>
  <!-- 主检常用语维护 -->
  <div class="main-inspection-index">
    <!-- 工具栏 @cx="cx"-->
    <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @xz="add" @eventExit="eventExit"></action-index>
    <div class="main-inspection-index-container">
      <!-- 左侧 -->
      <div class="main-inspection-index-container-left">
        <ms-headline title="随访类型"></ms-headline>
        <config-search-index ref="configSearchIndex" :ifShowSearch="false" :showSwitch="false" :onlyKey="onlyKey" :defaultExpandAll="defaultExpandAll" @eventSelectChange="selectChange" :default-props="defaultProps" :show-switch="true"></config-search-index>
      </div>
      <!-- 右侧 -->
      <div class="main-inspection-index-container-right">
        <ms-headline title="随访内容常用语维护"></ms-headline>
        <div class="content">
          <div class="searchitem">
            <el-input class="ms-input ms-input-append-button searchbtn" v-model="interviewText" placeholder="关键词检索" clearable>
              <el-button slot="append" icon="el-icon-search" @click="getParameterDgnrecpraList(1)"></el-button>
            </el-input>
          </div>
          <!-- 表格 -->
          <div class="tablebox">
            <div>
              <el-table class="ms-table" ref="tableref1" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderList1, column.index, newWidth)" @header-contextmenu="$refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh()" height="100%">
                <template slot="empty">
                  <empty-index :type="2"></empty-index>
                </template>
                <el-table-column v-for="(header, index) in tableHeaderList1" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
                  <template slot-scope="scope">
                    <template v-if="header.prop === 'operation'">
                      <i class="el-icon-edit" style="padding-right:15px;color:#000;cursor:pointer;" @click.prevent="editBhkItmRow(scope.row)"></i>
                      <i class="el-icon-delete" style="color:#000;cursor:pointer;" @click.prevent="deleteBhkItmRow(scope.row)"></i>
                    </template>
                    <template v-else>{{ scope.row[header.prop] }}</template>
                  </template>
                </el-table-column>
              </el-table>
              <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderList1, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort>
            </div>
          </div>
          <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
        <!-- 新增修改弹窗 -->
        <el-dialog custom-class="ms-dialog" top="5vh" title="常用语维护" width="530px" :visible.sync="dialogVisible" @close="closedialog" :close-on-click-modal="false">
          <el-container>
            <el-aside width="100%" style="border-right:1px solid #C6CFDE">
              <el-form class="ms-form" ref="dialogForm" label-width="80px" label-position="right" :model="dialogForm" :inline="true">
                <div style="margin-top:8px;">
                  <!-- 序号 -->
                  <el-form-item
                    label="序号"
                    prop="num"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入序号')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" @input="$msValidate.number(dialogForm, 'num', -1, 0, 0)" v-model="dialogForm.num" placeholder="" clearable></el-input>
                  </el-form-item>
                </div>
                <div>
                  <!-- 随访类型 -->
                  <el-form-item
                    label="随访类型"
                    prop="interviewType"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请选择随访类型')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-radio-group v-model="dialogForm.interviewType">
                      <el-radio v-for="obj in postExamFollowupList" :key="obj.interviewType" class="ms-radio" :label="obj.interviewType">{{ obj.interviewTypeName }}</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </div>
                <!-- 常用语描述 -->
                <el-form-item
                  label="随访常用语"
                  prop="interviewText"
                  style="width:calc(100% - 20px)!important;"
                  :rules="[
                    {
                      required: true,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请输入随访常用语')
                      },
                      trigger: ['change', 'blur']
                    }
                  ]"
                >
                  <el-input class="ms-textarea" type="textarea" style="width:418px!important;" :autosize="{ minRows: 2 }" v-model="dialogForm.interviewText" maxlength="500" placeholder="请输入内容"></el-input>
                </el-form-item>
              </el-form>
            </el-aside>
          </el-container>
          <span slot="footer" class="dialog-footer">
            <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
          </span>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BasicPostExamFollowup',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '7331f2f4d2e9be0d',
      layoutActionList: [
        // { name: 'cx', disabled: false },
        { name: 'xz', disabled: false }
      ],
      postExamFollowupList: [
        { interviewType: 1, interviewTypeName: '首次随访', ifEnable: true },
        { interviewType: 2, interviewTypeName: '非首次随访', ifEnable: true }
      ],
      onlyKey: 'interviewType',
      defaultExpandAll: false,
      defaultProps: {
        key: 'interviewType',
        label: 'interviewTypeName'
      },
      interviewType: '',
      interviewText: '',
      // 列选项数组
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList1: [
        { prop: 'num', label: '序号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'interviewText', label: '常用语', width: '500', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      dialogVisible: false,
      dialogForm: {
        num: '',
        interviewType: 1,
        interviewText: ''
      }
    }
  },
  // 方法集合
  methods: {
    // 查询
    // cx() {
    //   this.getParameterDgnrecpraList(1)
    // },
    // 新增
    add() {
      this.dialogVisible = true
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 点击树节点
    selectChange(node) {
      this.interviewText = ''
      this.interviewType = node.interviewType
      this.getParameterDgnrecpraList(1)
    },
    // 获取主检常用语列表
    getParameterDgnrecpraList(currentPage) {
      this.currentPage = currentPage
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTjInterviewConfigList-1', { currentPage, interviewText: this.interviewText, interviewType: this.interviewType }, true, true, this.getParameterDgnrecpraListSuccess, this.onError)
    },
    getParameterDgnrecpraListSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.tjInterviewConfigList || []
        this.total = data.tjInterviewConfigCount
        this.pageSize = data.pageSize
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 切换分页
    currentChange(currentpage) {
      this.currentPage = currentpage
      this.getParameterDgnrecpraList(this.currentPage)
    },
    // 编辑
    editBhkItmRow(row) {
      this.dialogForm = { ...row }
      this.dialogVisible = true
    },
    // 删除
    deleteBhkItmRow(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否确认删除', '删除随访常用语维护', {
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
            this.api + `/npe/deleteTjInterviewConfig-1?rid=${row.rid}`,
            {},
            true,
            true,
            data => {
              if (data.type === '00') {
                this.getParameterDgnrecpraList(this.currentPage)
                this.$msSystem.message(`${data.mess}`, 'success')
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        })
        .catch(() => {})
    },
    // 新增修改
    submit() {
      this.$refs.dialogForm.validate(val => {
        if (val) {
          if (this.routerLoading) return
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyTjInterviewConfig-1',
            this.dialogForm,
            true,
            true,
            data => {
              if (data.type === '00') {
                this.interviewType = this.dialogForm.interviewType
                this.interviewText = ''
                this.dialogVisible = false
                this.$refs.configSearchIndex.setCurrentNode(this.dialogForm.interviewType)
                this.getParameterDgnrecpraList(1)
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        }
      })
    },
    closedialog() {
      this.$refs.dialogForm.resetFields()
      this.dialogForm = {
        num: '',
        interviewType: 1,
        interviewText: ''
      }
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  async created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.dialogForm.interviewType = this.postExamFollowupList[0].interviewType
    this.interviewType = this.postExamFollowupList[0].interviewType
    this.$nextTick(() => {
      this.$refs.configSearchIndex && this.$refs.configSearchIndex.setDataList(this.postExamFollowupList)
      this.$refs.configSearchIndex && this.$refs.configSearchIndex.setCurrentNode(this.interviewType)
    })
    this.getParameterDgnrecpraList(1)
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey1 = this.$msSystem.uuid()))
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
.main-inspection-index {
  /deep/.config-search-index {
    background: transparent;
  }
  /deep/ .el-tree {
    padding-top: 5px;
    background: transparent;
  }

  width: 100%;
  height: 100%;
  &-container {
    display: flex;
    height: 100%;
    &-left {
      width: 260px;
      height: calc(100% - 85px);
    }
    &-right {
      display: flex;
      flex-direction: column;
      // flex: 1;
      width: calc(100% - 260px);
      .content {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: calc(100% - 100px);
        .searchitem {
          border-bottom: 1px solid #d1d6df;
          .searchbtn {
            width: 466px !important;
            margin: 8px 0 8px 12px;
          }
        }
        .tablebox {
          flex: 1;
          height: 0;
          > div {
            height: 100%;
          }
        }
      }
    }
  }
}
</style>
