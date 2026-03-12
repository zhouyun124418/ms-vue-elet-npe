<template>
  <!-- 科室收表 -->
  <div class="retrieve-form-index" style=" height:100%" v-shortkey="sbkeys" @shortkey="sbkeys.length > 0 ? submit() : ''">
    <!-- 提交按钮 -->
    <div class="control-bar-index">
      <action-index ref="actionIndex" :layoutList="[2]" :layoutActionList="layoutActionList" @cx="deptSearch" @tj="submit" @chex="revoke" @lc="viewProcess" @sm="scanning" @eventExit="eventExit"></action-index>
    </div>
    <el-container class="dept-exam-layout">
      <!-- 人员信息 -->
      <dept-search-index-6 ref="deptSearchIndex" @eventTableCurrent="deptSearchTableCurrent" :editing="editingMark" :deptSearchModule="6">
        <template slot="rightSlot">
          <!-- <ms-scrollbar-y style="width: 100%; height:100%"> -->
          <div class="scrollbarRef" style="width:100%;height: 100%;overflow-x: hidden; overflow-y: auto;">
            <div style="height:100%" v-if="showMark">
              <!-- 体检情况 -->
              <ms-headline title="体检情况" />
              <el-form class="ms-form tijian" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
                <div class="phone">
                  <el-form-item v-if="!exveMark" label-width="80px" label="联系电话：" prop="mobileTel" :rules="[{ required: ifRequired, validator: $msValidate.mobilePhone, trigger: ['change', 'blur'] }]">
                    <el-input class="ms-input" v-model="msForm.mobileTel" placeholder="请输入" clearable />
                  </el-form-item>
                  <span v-else style="display: inline-block;margin:7px 0 8px 20px;font-size: 12px;color: #202937;">联系电话：{{ msForm.mobileTel }}</span>
                  <span v-if="personInfo.breakfastName" style="margin-left: 20px;font-size: 12px;color: #202937;">早餐：{{ personInfo.breakfastName || '--' }}</span>
                </div>
                <div style=" height:100%;border-top: 1px solid #D1D6DF" ref="barparent">
                  <el-table class="ms-table" style="width: 100% !important;" max-height="785px" row-key="rid" :data="msForm.dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableRecievHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row :row-style="tableRowClassName">
                    <template slot="empty">
                      <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
                    </template>
                    <el-table-column v-for="(header, index) in tableRecievHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.show">
                      <template slot-scope="scope">
                        <template v-if="header.prop === 'deptName'">
                          <span>{{ scope.row.fkByDeptId.deptName }}</span>
                          <el-tooltip placement="top-start" :disabled="!scope.row.ifNotPaid">
                            <div slot="content">
                              <span>该科室存在未付费项目</span>
                            </div>
                            <img v-show="scope.row.ifNotPaid" :src="danger" class="ms-table-danger-image" />
                          </el-tooltip>
                        </template>
                        <template v-else-if="header.prop === 'zuhe'">
                          <span v-for="(item, index) in scope.row.bhkcombiList" :key="item.rid">
                            <span v-if="item.ifMust" style="color:red">*</span>
                            <span v-if="scope.row.bhkcombiList.length == 1">{{ item.bhkitmcombi.bhkitmcombiName }}</span>
                            <span v-else>
                              <span>{{ item.bhkitmcombi.bhkitmcombiName }}</span>
                              <span v-if="scope.row.bhkcombiList.length - 1 != index">、</span>
                            </span>
                          </span>
                        </template>
                        <template v-else-if="header.prop === 'quexiang'">
                          <!-- 缺项 -->
                          <el-tooltip v-if="scope.row.ifMissItem && (scope.row.ifCollection || scope.row.ifExve)" class="item" content="缺项" placement="bottom">
                            <img :src="quexiang" class="ms-table-img" />
                          </el-tooltip>
                          <!-- 延期、已收表-->
                          <el-tooltip v-if="scope.row.ifDelay && (scope.row.ifCollection || scope.row.ifExve)" class="item" content="延期" placement="bottom">
                            <img :src="yanqi" class="ms-table-img" />
                          </el-tooltip>
                          <!-- 已检查 -->
                          <el-tooltip v-if="!scope.row.ifMissItem && !scope.row.ifDelay && (scope.row.ifCollection || scope.row.ifExve)" class="item" content="已检查" placement="bottom">
                            <img :src="yijiancha" class="ms-table-img" />
                          </el-tooltip>
                          <!-- 缺项、延期选择 未收表、待处理-->
                          <el-form-item v-if="!exveMark && !scope.row.ifCollection && !scope.row.ifExve" :prop="'dataList.' + scope.$index + '.quexiang'" :rules="scope.row.ifExve ? [] : rules.quexiang">
                            <el-select class="ms-select check" popper-class="ms-select-popper" v-model="scope.row.quexiang" placeholder="请选择" :filterable="true" :clearable="true" @change="changeSelect($event, scope.row)">
                              <el-option :label="item" :value="item" v-for="item in missingItemList" :key="item"></el-option>
                            </el-select>
                          </el-form-item>
                        </template>
                        <template v-else-if="header.prop === 'yuanyin'">
                          <!-- 已收表 -->
                          <div v-if="exveMark">
                            <span v-if="scope.row.delayDate">延期日期：{{ tool.formateDate(scope.row.delayDate) }}</span>
                            <i v-if="scope.row.delayDate && scope.row.rmk">，</i>
                            <span>{{ scope.row.rmk }}</span>
                          </div>
                          <!-- 未收表  :rules="rules.delayDate"-->
                          <div v-else-if="!exveMark">
                            <el-form-item v-if="scope.row.quexiang === '延期' && !scope.row.ifDelay && !scope.row.ifMissItem" :prop="'dataList.' + scope.$index + '.delayDate'">
                              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" style="width: 120px !important;margin-right: 8px;" v-model="scope.row.delayDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="pickerOptions"></el-date-picker>
                            </el-form-item>
                            <div v-if="scope.row.quexiang === '延期' && scope.row.ifDelay">
                              <span v-if="scope.row.delayDate">延期日期：{{ tool.formateDate(scope.row.delayDate) }}</span>
                              <i v-if="scope.row.delayDate && scope.row.rmk">，</i>
                              <span>{{ scope.row.rmk }}</span>
                            </div>
                            <el-input v-if="!scope.row.ifCollection && !scope.row.ifExve" class="ms-input" :class="[scope.row.quexiang === '延期' ? 'reasonCalc' : 'reason']" v-model="scope.row.rmk" placeholder="请输入" clearable />
                          </div>
                        </template>
                        <template v-else>
                          <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                        </template>
                      </template>
                    </el-table-column>
                  </el-table>
                  <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableRecievHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
                </div>
              </el-form>
              <!-- 扫描信息 -->
              <ms-headline title="扫描信息" />
              <!-- 高拍仪返回图片 -->
              <div class="dept-exam-layout-info" v-if="(scanFiles && scanFiles.length) || (annexList && annexList.length)">
                <div class="dept-exam-layout-info-wrap" v-for="(item, index) in scanFiles" :key="`scanFiles${index}`">
                  <img class="dept-exam-layout-info-wrap-img" :src="item.url" alt="" @click="reviewImg(index, true)" />
                  <el-button class="ms-button ms-button-sign-delete-20 dept-exam-layout-info-wrap-btn" icon="el-icon-delete" @click="deletFile(index)"></el-button>
                </div>
                <!-- 接口返回详情文件 -->
                <div class="dept-exam-layout-info-wrap" v-for="(item, index) in annexList" :key="`annexList${index}`">
                  <img class="dept-exam-layout-info-wrap-img" :src="`${api + item.annexPath}`" alt="" @click="reviewImg(index, false)" />
                  <!-- <img v-else class="dept-exam-layout-info-wrap-img" src="~@/assets/ico/ic_pdf.svg" alt="" @click="reviewImg(index, false)" /> -->
                  <el-button v-if="!exveMark" class="ms-button ms-button-sign-delete-20 dept-exam-layout-info-wrap-btn" icon="el-icon-delete" @click="deletAnnexList(index)"></el-button>
                </div>
              </div>
              <div v-if="!scanFiles.length && !annexList.length">
                <empty-index v-if="true" style="margin: 20px auto" :type="2"></empty-index>
              </div>
            </div>
            <div v-else>
              <empty-index v-if="true" style="margin: 20px auto" :type="2"></empty-index>
            </div>
          </div>
          <!-- </ms-scrollbar-y> -->
        </template>
      </dept-search-index-6>
    </el-container>
    <!-- 高拍仪组件 -->
    <ms-gpy ref="wsDllGpyRef" :type="1" @message="sacnningFile"></ms-gpy>
    <!-- 查看流程弹框 -->
    <process-index :ref="process"></process-index>
  </div>
</template>

<script>
import ActionIndex from '@/components/layout/action/Index.vue'
import ProcessIndex from '../components/process/Index.vue'
import Tool from './js/tool'
import Tools from '@/assets/js/tools.js'
import sbkey from '@/mixins/sbkey_tjsb.js'

export default {
  name: 'RetrieveFormIndex',
  mixins: [sbkey],
  components: {
    ActionIndex,
    ProcessIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '6d5773cde76a50ef',
      tools: Tools,
      tool: Tool,
      process: 'process' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableRecievHeaderList: Tool.tableHeaderList(),
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now()
        }
      },
      // 面板是否折叠
      collapse: false,
      // 选中人员信息
      personInfo: {},
      //人员列表
      personList: [],
      // 检索条件
      queryParams: {
        resultState: false
      },
      equBhkList: [],
      // table表单
      msForm: {},
      // 缺项
      missingItemList: ['延期', '缺项'],
      // 表单校验
      rules: {
        mobileTel: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入联系电话')
            },
            trigger: ['change', 'blur']
          }
        ],
        quexiang: [
          {
            required: false,
            validator: (rule, value, callback) => {
              const index = rule.field.split('.')[1]
              const item = this.msForm.dataList[index]
              if (item.fkByDeptId.ifSceneDept !== false) {
                return this.$msValidate.message(rule, value, callback, '请选择缺项或延期')
              } else {
                return callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        delayDate: [
          {
            required: false,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择延期日期')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      // 体检信息id
      bhkId: null,
      // 按钮禁用标记
      mark: false,
      // 联系电话是否必填（职业、放射）
      ifRequired: false,
      // 录入完成标记
      exveMark: false,
      // 是否存在人员信息标记
      showMark: false,
      // 切换人员弹框标记
      editingMark: false,
      initBhkInfo: {},
      // 扫描文件
      scanFiles: [],
      fileList: [],
      // 详情文件
      annexList: [],
      // 按钮整合
      layoutActionList: [
        { name: 'cx' },
        { name: 'tj', disabled: false }, //disabled为true表示需要禁用此按钮
        { name: 'chex', disabled: false },
        { name: 'sm', disabled: false },
        { name: 'lc', disabled: false }
      ],
      missDelayDefaultDes: {}
    }
  },
  watch: {
    msForm: {
      handler(newV) {
        // 比较差异
        this.editingMark = Tool.compareDate(this, this.initBhkInfo, newV)
      },
      deep: true
    },
    showMark: {
      handler(v) {
        if (v) {
          this.$nextTick(() => {
            // 表格列选项初始化
            this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableRecievHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
          })
        }
      },
      immediate: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_tijiao.svg')}) center center no-repeat`
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    },

    chexiaoSvg() {
      return `background: url(${require('@/assets/ico/ic_chexiao.svg')}) center center no-repeat`
    },
    message() {
      return require('@/assets/images/graphic_result/xiaoxi.png')
    },
    danger() {
      return require('@/assets/images/graphic_result/ic-weishoufei.svg')
    },
    yanqi() {
      return require('@/assets/images/graphic_result/img_yanqi.png')
    },
    quexiang() {
      return require('@/assets/images/graphic_result/img_quexiang.png')
    },
    yijiancha() {
      return require('@/assets/images/graphic_result/img_yijiancha.png')
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },

  created() {
    // 获取等价项目组合列表（缓存）
    Tool.equBhkitmcombiList(this)
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
  },
  mounted() {
    // this.deptSearch()
    window['eventTabsWillRemove'] = this.eventExit
  },
  methods: {
    // 查询左侧列表
    deptSearch() {
      this.$refs.deptSearchIndex.setSearch()
    },
    // 检索
    deptSearchTableCurrent(row) {
      if (!row) {
        this.showMark = false
        return
      }
      // 检索信息
      Tool.deptSearch(this, row)
    },

    // 选择切换延期/缺项
    changeSelect(value, row) {
      if (value === '缺项') {
        this.$set(row, 'delayDate', '')
        this.$set(row, 'rmk', this.missDelayDefaultDes?.missItemDescribe)
      }
      if (value === '延期') {
        // 选择延期、延期日期默认往后延期一周
        this.$set(row, 'delayDate', Tool.delayWeekDate(this))
        this.$set(row, 'rmk', this.missDelayDefaultDes?.delayDescribe)
      }
    },

    // 获取高拍仪扫描文件
    sacnningFile(result) {
      const base64 =
        'data:image/png;base64,' +
        result
          .trim()
          .replace(/\r\n/g, '')
          .replace(/\n/g, '')
      this.scanFiles.push({
        url: base64
      })
    },

    // 删除高拍仪文件
    deletFile(index) {
      this.scanFiles.splice(index, 1)
    },

    // 删除接口返回的数据
    deletAnnexList(index) {
      this.annexList.splice(index, 1)
    },

    // 扫描（高拍仪扫描文件）
    scanning() {
      // 主窗口高拍仪
      this.$refs['wsDllGpyRef'] && this.$refs['wsDllGpyRef'].openGpy()
    },

    // 图片预览
    reviewImg(index, flag) {
      Tool.reviewImgList(this, index, flag)
    },

    // 收表
    submit() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          // 提交
          if (!this.scanFiles || !this.scanFiles.length) {
            // 收表数据处理
            Tool.preSubmit(this)
            return
          }
          // 获取uid 上传扫描文件
          Tool.uploadUid(this)
        }
      })
    },

    // 收表撤销
    revoke() {
      Tool.undo(this)
    },

    // 查看体检流程
    viewProcess() {
      if (!this.personInfo.rid) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.process] && this.$refs[this.process].setOpenProcessShow({ bhkId: this.personInfo.rid })
      })
    },
    tableRowClassName() {
      return { height: '36px' }
    },
    // 退出当前模块
    eventExit() {
      if (this.editingMark) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', {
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
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {},
  updated() {
    this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
  }
}
</script>

<style lang="less" scoped>
.retrieve-form-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .ms-table-img {
    width: 15px;
    height: 15px;
    vertical-align: middle;
  }
  .ms-table-danger-image {
    display: inline-block;
    width: 14px !important;
    height: 14px !important;
    margin: 0 5px;
    vertical-align: middle;
    cursor: pointer;
  }
}
/deep/.dept-search-index-right {
  height: 100% !important;
  border-left: 2px solid rgba(209, 214, 223, 1);
}
// 扫描图片展示
.dept-exam-layout-info {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  padding: 12px 12px 12px 4px;
  &-wrap {
    position: relative;
    width: 99px;
    height: 139px;
    margin-left: 8px;
    &-img {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      box-shadow: rgba(0, 0, 0, 0.5) 0 0 5px;
      object-fit: cover;
    }
    &-btn {
      position: absolute;
      top: 0;
      right: 0;
      z-index: 10;
      font-size: 16px !important;
    }
  }
}
/deep/.el-table__body tr.current-row > td {
  background-color: #ffd479 !important;
}
/deep/.content {
  display: flex !important;
}
/deep/.prsn {
  margin-right: 5px;
}
/deep/.ms-input.reasonCalc,
.ms-input.reasonCalc .el-input__inner {
  width: calc(100% - 128px) !important;
}
/deep/.ms-input.reason,
.ms-input.reason .el-input__inner {
  width: 100% !important;
}
/deep/.phone {
  margin: 10px 0;
}
/deep/.connect {
  margin-right: 5px;
  font-size: 12px;
  color: #202937;
}
/deep/.ms-select.check,
/deep/.ms-select.check .el-input .el-input__inner {
  width: 72px !important;
}
/deep/ .el-main {
  // margin-left: 5px;
  padding: 0 !important;
}
/deep/.dept-exam-layout {
  height: 100% !important;
  /deep/ .el-aside {
    height: 100% !important;
    border-right: 1px #c6cfde solid !important;
    box-shadow: 0 0 8px 1px rgba(92, 107, 131, 0.26), 1px -1px 0 0 #c6cfde inset, 0 1px 0 0 #c6cfde inset;
  }
  /deep/ .el-main {
    padding: 0 !important;
  }
}
/deep/.ms-form.tijian .el-form-item {
  margin-bottom: 0 !important;
}
/deep/ .left-panel {
  border-right: 1px #c6cfde solid !important;
  box-shadow: 0 0 8px 1px rgba(92, 107, 131, 0.26), 1px -1px 0 0 #c6cfde inset, 0 1px 0 0 #c6cfde inset;
}
</style>

<style lang="less"></style>
