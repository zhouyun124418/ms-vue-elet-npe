<template>
  <!-- 组合替换 -->
  <div class="register-dialog-replace-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="项目组合替换" width="960px" append-to-body popper-class="register-dialog-replace-index" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="cancel" @open="openDialog" v-el-drag top="5vh">
      <div class="register-dialog-replace-index-dialog">
        <div class="register-dialog-replace-index-dialog-li">
          <div class="register-dialog-replace-index-dialog-title">
            当前套餐项目组合
            <span>
              <i class="register-dialog-replace-index-dialog-title-i" :style="tihuanqian" />
              替换前
            </span>
          </div>
          <div class="register-dialog-replace-index-dialog-li-search">
            <el-input class="ms-input ms-input-append-button" v-model="infoQian" placeholder="关键词检索" clearable @keyup.enter.native="search(1)">
              <el-button slot="append" icon="el-icon-search" @click="search(1)"></el-button>
            </el-input>
          </div>
          <div class="register-dialog-replace-index-dialog-li-table">
            <el-table class="ms-table ms-table-thead" height="100%" style="width: 100%" row-key="rid" :data="qianList" border stripe :key="times">
              <el-table-column label="替换" width="48" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox v-model="scope.row.checked" :disabled="scope.row.ifAfter || scope.row.ifMust || scope.row.ifImportant || scope.row.ifExve || scope.row.ifCollection" @change="qianReplaceChange(scope.row)"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="bhkitmcombiName" label="项目组合" min-width="270" header-align="center" align="left">
                <template slot-scope="scope">
                  <span class="red" v-if="scope.row.ifMust">*</span>
                  {{ scope.row.bhkitmcombiName }}
                </template>
              </el-table-column>
              <el-table-column prop="agreeAmount" label="单价" min-width="81" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.agreeAmount ? scope.row.agreeAmount : scope.row.originalPrice }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div class="register-dialog-replace-index-dialog-li">
          <div class="register-dialog-replace-index-dialog-title">
            可替换项目组合
            <span>
              <i class="register-dialog-replace-index-dialog-title-i" :style="tihuanhou" />
              替换后
            </span>
          </div>
          <div class="register-dialog-replace-index-dialog-li-search">
            <el-input class="ms-input ms-input-append-button" v-model="infoHou" placeholder="关键词检索" clearable @keyup.enter.native="search(2)">
              <el-button slot="append" icon="el-icon-search" @click="search(2)"></el-button>
            </el-input>
          </div>
          <div class="register-dialog-replace-index-dialog-li-table">
            <el-table class="ms-table ms-table-thead" style="width: 100%" height="100%" row-key="rid" :data="houList" border stripe :key="times1">
              <el-table-column label="替换" width="48" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox v-model="scope.row.checked" @change="replaceChange(scope.row)" :disabled="scope.row.disabled || scope.row.ifExve || scope.row.ifCollection"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="bhkitmcombiName" label="项目组合" min-width="250" header-align="center" align="left"></el-table-column>
              <el-table-column prop="originalPrice" label="单价" min-width="81" header-align="center" align="center"></el-table-column>
            </el-table>
          </div>
        </div>
        <div class="register-dialog-replace-index-dialog-bottom">
          <div class="register-dialog-replace-index-dialog-title">替换情况</div>
          <div class="register-dialog-replace-index-dialog-bottom-table">
            <el-table class="ms-table" style="width: 100%" height="100%" row-key="rid" :data="checkedPortfolioList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderRepalceList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 30px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column label="状态" width="48" header-align="center" align="center">
                <template slot-scope="scope">
                  <i class="register-dialog-replace-index-dialog-bottom-table-i" :style="scope.row.ifReplace ? tihuanhou : tihuanqian" />
                </template>
              </el-table-column>
              <el-table-column v-for="(header, index) in tableHeaderRepalceList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'peType'">
                    <span v-if="scope.row.ifBeReplaced">
                      {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
                    </span>
                    <span v-if="scope.row.ifReplace">
                      <el-select class="ms-select" popper-class="ms-select-popper" style="width: 185px !important" multiple collapse-tags placeholder="请选择" v-model="scope.row.peType" @change="changePeType(scope.row, scope.$index)">
                        <el-option v-for="(item, index) in selectTypeList" :key="index" :label="item.label" :value="item.workInfo"></el-option>
                      </el-select>
                    </span>
                  </template>
                  <template v-else-if="header.prop === 'settMethod'">
                    <span>{{ scope.row.settMethod === 3 ? '套餐（' + commonJS.settMethodeFormat(registerSettMethod) + '）' : '' }}</span>
                  </template>
                  <template v-else-if="header.prop === 'amouMoney'">
                    {{ scope.row.ifReplace ? scope.row.originalPrice : scope.row.agreeAmount }}
                  </template>
                  <template v-else>
                    <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="48" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderRepalceList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <div class="register-dialog-replace-index-pay">
          <div class="register-dialog-replace-index-pay-li">
            替换前金额
            <span>¥ {{ sum(0) == '' ? 0 : sum(0) }}</span>
          </div>
          <el-divider direction="vertical" class="ms-divider" />
          <div class="register-dialog-replace-index-pay-li">
            替换后金额
            <span>¥ {{ sum(1) == '' ? 0 : sum(1) }}</span>
          </div>
        </div>
        <el-button class="ms-button ms-button-secondary-28" @click="cancel()">
          取消
        </el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '../../../../../js/common.js'
import Tool from './js/tool'
import ToolsR from '../../../../js/tool'
export default {
  name: 'RegisterDialogReplaceIndex',
  props: {},
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      users: this.$store.state.users,
      toolsR: ToolsR,
      commonJS: CommonJS,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderRepalceList: Tool.tableHeaderRepalceList(),
      infoQian: '',
      infoHou: '',
      basicBhkitmcombiList: [],
      qianList: [],
      houAllList: [],
      houList: [],
      checkedPortfolioList: [],
      alreadyReplace: [],
      sex: '',
      settMethods: [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER],
      workInfoList: [],
      times: new Date().valueOf(),
      times1: new Date().valueOf()
    }
  },
  created() {},
  computed: {
    tihuanhou() {
      return `background: url(${require('@/assets/ico/ic_tihuanhou.svg')}) center center no-repeat`
    },
    tihuanqian() {
      return `background: url(${require('@/assets/ico/ic_tihuanqian.svg')}) center center no-repeat`
    },
    // 获取体检类型显示
    selectTypeList() {
      return Tool.getSelectTypeList(this)
    },
    // 获取vuex中的体检类型
    peTypeList() {
      return this.$store.state.RegisterDialog.registerPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.RegisterDialog.registerIfTransfer
    },
    // 获取vuex中套餐收费方式
    registerSettMethod() {
      return this.$store.state.RegisterDialog.registerSettMethod
    },
    // 从vuex中获取等价项目组合
    equBhkitmcombiList() {
      return this.$store.state.equBhkitmcombiList
    }
  },
  watch: {
    infoQian(n) {
      if (!n.trim()) this.search(1)
    },
    infoHou(n) {
      if (!n.trim()) this.search(2)
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderRepalceList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // 打开弹框
    setShow(workInfoList) {
      this.dialogVisible = true
      this.workInfoList = workInfoList
    },
    // 弹框打开后的回调
    openDialog() {
      Tool.bhkitmAndChgitmList(this)
    },
    // 父组件调用，给qianList赋值
    setPreList(originalList, planSelectList, sex) {
      this.dealData(originalList, planSelectList)
      this.basicBhkitmcombiList = planSelectList
      this.sex = sex
    },
    // 父组件调用，给workInfoList: [],赋值
    setWorkInfoList(workInfoList) {
      this.workInfoList = workInfoList
    },
    // 选中套餐数据处理
    dealData(originalList, planSelectList) {
      const allList = JSON.parse(JSON.stringify(originalList))
      this.qianList = []
      this.alreadyReplace = CommonJS.unique(allList).filter(e => e.ifBeReplaced)
      if (this.alreadyReplace.length > 0) {
        this.alreadyReplace.map(el => {
          this.$set(el, 'checked', true)
          this.$set(el, 'ifBeReplaced', true)
          return el
        })
      }
      this.checkedPortfolioList = this.checkedPortfolioList.concat(this.alreadyReplace)
      this.qianList = JSON.parse(JSON.stringify(planSelectList.filter(e => !e.ifReplace).concat(this.alreadyReplace)))
    },
    // 计算总金额
    sum(n) {
      const array = n === 0 ? this.checkedPortfolioList.filter(e => e.ifBeReplaced) : this.checkedPortfolioList.filter(e => e.ifReplace)
      const priceArr = []
      array.map(e => {
        const a = e.agreeAmount || e.originalPrice
        priceArr.push(a)
      })
      return priceArr.length > 1 ? eval(priceArr.join('+')).toFixed(2) : priceArr.join('+')
    },
    // 搜索关键字
    search(val) {
      if (val == 1)
        this.qianList = this.basicBhkitmcombiList
          .filter(el => !el.ifReplace)
          .concat(this.alreadyReplace)
          .filter(e => e.bhkitmcombiName.indexOf(this.infoQian) != -1 || e.pyxName.toLowerCase().indexOf(this.infoQian.toLowerCase()) != -1)
      else if (val == 2) {
        this.houList = this.houAllList
          .filter(e => this.alreadyReplace.map(el => el.bhkitmcombiCode).indexOf(e.bhkitmcombiCode) == -1)
          .filter(
            e =>
              this.basicBhkitmcombiList
                .filter(e1 => !e1.ifReplace)
                .map(e1 => e1.rid)
                .indexOf(e.rid) == -1
          )
          .filter(e => e.bhkitmcombiName.indexOf(this.infoHou) != -1 || e.pyxName.toLowerCase().indexOf(this.infoHou.toLowerCase()) != -1)
      }
    },
    deleteFul(val) {
      this.qianList.map(e => {
        if (e.bhkitmcombiCode == val.bhkitmcombiCode) {
          this.$set(e, 'checked', false)
          this.$set(e, 'ifBeReplaced', false)
        }
        return e
      })
      this.houList.map(e => {
        if (e.bhkitmcombiCode == val.bhkitmcombiCode) {
          this.$set(e, 'checked', false)
        }
        return e
      })
      this.checkedPortfolioList = this.checkedPortfolioList.filter(e => e.rid != val.rid)
    },
    // 取消替换
    cancel() {
      this.infoQian = ''
      this.infoHou = ''
      this.qianList.forEach(el => {
        this.$set(el, 'checked', false)
      })
      this.houList.forEach(el => {
        if (el.checked) {
          this.$set(el, 'checked', false)
        }
      })
      this.checkedPortfolioList = []
      this.times = new Date().valueOf()
      this.dialogVisible = false
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    submit() {
      const beReplacedList = this.checkedPortfolioList.filter(e => e.ifBeReplaced)
      if (!beReplacedList.length) return this.$msSystem.message('至少选择1个套餐项目组合', 'error')
      const replaceList = this.checkedPortfolioList.filter(e => e.ifReplace)
      if (!replaceList.length) {
        this.checkedPortfolioList = []
        this.qianList.forEach(el => {
          this.$set(el, 'checked', false)
          this.$set(el, 'ifBeReplaced', false)
        })
      }
      if (Number(this.sum(0)) < Number(this.sum(1))) {
        this.$msSystem
          .windowTop()
          .vm.$msgbox({
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            title: '信息提示',
            message: '替换前金额必须大于等于替换后金额！',
            confirmButtonText: '确认',
            showCancelButton: false,
            closeOnClickModal: false,
            type: 'primary'
          })
          .then(() => {})
        return
      }
      this.dialogVisible = false
      // 替换后项目组合
      this.handlerAfterReplace()
    },
    // 父组件调用，获取替换后的项目组合AfterReplaceList
    handlerAfterReplace() {
      const bhkschList = this.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
      const replaceList = []
      const beReplacedList = []
      if (this.checkedPortfolioList && this.checkedPortfolioList.length) {
        this.checkedPortfolioList.map(item => {
          if (item.ifBeReplaced) {
            beReplacedList.push(item.rid)
          } else if (item.ifReplace) {
            delete item.ifBeReplaced
            replaceList.push(item)
          }
        })
      }
      // 处理套餐中的所有项目组合
      bhkschList.map(item => {
        if (!beReplacedList.length || !replaceList.length) {
          item.ifBeReplaced = false
        } else {
          item.ifBeReplaced = replaceList.length && beReplacedList.indexOf(item.rid) !== -1 ? true : false
        }
        return item
      })
      // 设置vuex中套餐中的所有项目组合
      this.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { bhkschList: bhkschList })
      // 设置vuex中的替换的项目组合
      this.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { replaceList: replaceList })
    },
    replaceChange(val) {
      // 选中
      if (val.checked) {
        this.$set(val, 'settMethod', 3)
        this.$set(val, 'ifReplace', true)
        this.$set(val, 'peType', this.selectTypeList.length ? [`${this.selectTypeList[0].peType}-${this.selectTypeList[0].workState || ''}`] : [])
        this.$set(val, 'workInfoList', this.selectTypeList.length ? JSON.parse(JSON.stringify([this.selectTypeList[0]])) : JSON.parse(JSON.stringify([])))
        // 新增
        this.checkedPortfolioList.push(val)
        // 判断是否是等价项目组合
        const equivalent = CommonJS.ifEquivalent(val)
        // 非等价项目组合
        if (!equivalent) return
        // 处理等价项目组合、优先级低的要禁止选择或删除
        Tool.handlerEquivalent(this, val)
      } else {
        // 取消选择
        this.$set(val, 'checked', false)
        this.checkedPortfolioList = this.checkedPortfolioList.filter(e => e.rid != val.rid)
        // 取消被禁选的优先级低的等价项目组合
        Tool.removeDisabledEquivalent(this, val)
      }
    },
    qianReplaceChange(val) {
      if (val.checked) {
        this.$set(val, 'checked', true)
        this.$set(val, 'ifBeReplaced', true)
        this.checkedPortfolioList.unshift(val)
      } else {
        this.$set(val, 'checked', false)
        this.checkedPortfolioList = this.checkedPortfolioList.filter(e => e.rid != val.rid)
      }
    },
    // 选择体检类型
    changePeType(row, index) {
      row.workInfoList = []
      this.selectTypeList.map(item => {
        if (row.peType.indexOf(item.workInfo) !== -1) {
          row.workInfoList.push(JSON.parse(JSON.stringify(item)))
        }
      })
      this.checkedPortfolioList[index].workInfoList = [...row.workInfoList]
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-dialog-replace-index {
  &-dialog {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    &-title {
      display: flex;
      justify-content: space-between;
      justify-items: center;
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      line-height: 30px;
      color: #3953b3;
      text-align: left;
      background: linear-gradient(180deg, #fff, #f2f7f9);
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
      span {
        display: flex;
        align-items: center;
        font-weight: 400;
        color: #202937;
        text-align: left;
      }
      &-i {
        display: inline-block;
        width: 16px;
        height: 16px;
        margin-right: 5px;
      }
    }
    &-li {
      display: flex;
      flex-direction: column;
      width: 50%;
      height: 50%;
      border-left: 1px solid #c6cfde;
      &:first-child {
        border-left: none;
      }
      &-search {
        width: 100%;
        padding: 8px 12px;
        .ms-input {
          width: 100% !important;
        }
      }
      &-table {
        flex: 1;
        height: 0;
        background: rgba(242, 247, 249);
        border-bottom: 1px solid #c6cfde;
        /deep/.ms-table-thead {
          thead tr > th {
            border-top: 1px solid #e3e7ed !important;
          }
        }
        /deep/.el-table th.el-table__cell > .cell {
          padding: 0 !important;
        }
        /deep/.el-checkbox__label {
          display: none;
        }
        &-i {
          display: inline-block;
          width: 15.49px;
          height: 15.49px;
          margin-right: 5px;
          background-size: 100% 100% !important;
        }
        .red {
          position: absolute;
          margin: 2px 0 0 -9px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 400;
          color: #f00;
        }
      }
    }
    &-bottom {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 50%;
      // border-bottom: 1px solid #c6cfde;
      &-table {
        flex: 1;
        width: 100%;
        height: 0;
        background: rgba(242, 247, 249);
        /deep/.ms-table.el-table {
          th.el-table__cell > .cell {
            padding: 0 !important;
          }
          .el-table__cell:first-child > .cell {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          td.el-table__cell > .cell {
            text-overflow: clip !important;
          }
        }
        &-i {
          display: inline-block;
          width: 16px !important;
          height: 16px !important;
          background-size: 100% 100% !important;
        }
        /deep/.ms-select {
          width: 100% !important;
          margin-left: -8px;
          .el-input__inner {
            background: transparent !important;
            border: 0 !important;
            box-shadow: 0 0 transparent !important;
          }
          .el-select__tags {
            flex-wrap: nowrap;
            overflow: hidden;
          }
          .el-select__tags-text {
            display: inline-block;
            max-width: 90px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .el-tag .el-icon-close {
            top: 4px !important;
            right: -1px !important;
            margin-bottom: 8px;
          }
          .el-tag--small {
            padding: 0 2px !important;
          }
          .el-input__icon {
            width: 22px !important;
            font-size: 8px !important;
            line-height: 28px !important;
            color: #6d87a3 !important;
          }
        }
      }
    }
  }
  &-pay {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    float: left;
    height: 28px;
    margin-left: 17px;
    .ms-divider {
      margin: 0 12px;
    }
    &-li {
      font-weight: 500;
      color: #22548c;
      text-align: right;
      span {
        margin-left: 8px;
        font-weight: 500;
        color: #de4b4b;
        text-align: center;
      }
    }
  }
}
</style>

<style lang="less"></style>
