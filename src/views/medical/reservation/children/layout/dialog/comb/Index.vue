<template>
  <!-- 组合编辑 -->
  <div class="register-dialog-comb-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="编辑项目组合" max-width="90vw" width="960px" :visible.sync="combVisible" :close-on-click-modal="false" @open="openDialogComb" @closed="cancel" append-to-body top="5vh">
      <div class="register-dialog-comb-index-box">
        <div class="register-dialog-comb-index-box-left">
          <div class="register-dialog-comb-index-box-title">待选项目组合</div>
          <div class="register-dialog-comb-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="register-dialog-comb-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="combTree" :data="portfolioList" node-key="bhkitmcombiCode" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <!-- <el-tooltip :content="node.label" placement="top-start" :disabled="!data.upBhkitmcombiCode"> -->
                  <span :title="node.label" class="custom-tree-node-text">{{ node.label }}</span>
                  <!-- </el-tooltip> -->
                  <!-- 停用标记 -->
                  <i v-if="data.ifIncludeNotEnableChgitm" class="custom-tree-node-icon" :style="disabledIcon"></i>
                  <i v-if="!data.ifEnable" class="custom-tree-node-icon" :style="disabled2Icon"></i>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-comb-index-box-right">
          <!-- 职业、放射 在岗状态+危害因素 必检项目组合、选检项目组合 -->
          <div class="register-dialog-comb-index-box-right-top" v-if="peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) !== -1 || peTypes.indexOf(codeEnum.PE_RADIATION.key) !== -1">
            <!-- 必检项目组合 -->
            <div class="tablebox" style="border-right: 1px solid #e3e7ed;">
              <el-table ref="multipleMustTable" class="ms-table ms-table-specical" style="width: 100% !important;" row-key="rid" :data="mustCheckList" border stripe height="100%" @select-all="mustCheckboxAllChange" @select="mustCheckboxChange" highlight-current-row>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column type="selection" width="54" header-align="center" align="center"></el-table-column>
                <el-table-column label="必检项目组合" min-width="260" header-align="center" align="left">
                  <template slot-scope="scope">
                    <span class="red">*</span>
                    <span>{{ scope.row.bhkitmcombiName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 选检项目组合 -->
            <div class="tablebox">
              <el-table ref="multipleSelectTable" class="ms-table" style="width: 100% !important;" row-key="rid" :data="selectCheckList" border stripe height="100%" @select-all="selectCheckboxAllChange" @select="mustCheckboxChange" highlight-current-row>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column type="selection" width="54" header-align="center" align="center"></el-table-column>
                <el-table-column label="选检项目组合" min-width="260" header-align="center" align="left">
                  <template slot-scope="scope">
                    <span>{{ scope.row.bhkitmcombiName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <!-- 已选项目组合 -->
          <div class="register-dialog-comb-index-box-right-bottom">
            <div class="register-dialog-comb-index-box-right-title">
              <div class="register-dialog-comb-index-box-right-title-text">已选项目组合</div>
            </div>
            <div class="register-dialog-comb-index-box-right-bottom-table">
              <el-table class="ms-table" ref="msTable" style="width: 100%" height="100%" row-key="bhkitmcombiCode" :data="allSeclectList" border stripe>
                <!-- 空状态 -->
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
                </template>
                <el-table-column prop="bhkitmcombiCode" label="项目组合" min-width="280" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <span class="red" v-if="scope.row.ifMust">*</span>
                    <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter && !scope.row.ifEqu"></i>
                    <span>{{ scope.row.bhkitmcombiName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                </el-table-column>
                <el-table-column prop="settMethod" label="收费方式" width="105" header-align="center" align="left">
                  <template slot-scope="scope">
                    <span v-if="scope.row.settMethod !== 3">
                      <el-select class="ms-select" popper-class="ms-select-popper" style="width: 90px !important" :ref="`selectSettMethod${scope.$index}`" placeholder="请选择" v-model="scope.row.settMethod">
                        <el-option v-for="item in commonJS.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                      </el-select>
                    </span>
                    <span v-else>套餐（{{ commonJS.settMethodeFormat(reservationSettMethod) }}）</span>
                  </template>
                </el-table-column>
                <el-table-column prop="peType" label="体检类型" width="180" header-align="left" align="left">
                  <template slot-scope="scope">
                    <span v-if="!scope.row.ifAfter || scope.row.ifEqu">
                      {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
                    </span>
                    <span v-if="scope.row.ifAfter && !scope.row.ifEqu">
                      <el-select class="ms-select" popper-class="ms-select-popper" style="width: 185px !important" :ref="`selectPeType${scope.$index}`" multiple :append-to-body="false" placeholder="请选择" v-model="scope.row.peType" @change="changePeType(scope.row, scope.$index)">
                        <el-option v-for="(item, index) in selectTypeList" :key="index" :label="item.label" :value="item.workInfo"></el-option>
                      </el-select>
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="progName" label="操作" min-width="60" align="center">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)" v-if="(scope.row.ifAfter && !scope.row.ifEqu) || (scope.row.ifHazard && !scope.row.ifMust) || (scope.row.ifAfter && scope.row.ifEqu && !scope.row.ifMust && scope.row.settMethod !== codeEnum.PAY_PACKAGE.key)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
import Tool from './js/tool'
export default {
  name: 'ReservationDialogCombIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      commonJS: CommonJS,
      timeStamp: '',
      combVisible: false,
      defaultCheckedKeys: [],
      defaultCheckedKeysP: [],
      defaultProps: { children: 'children', label: 'bhkitmcombiName' },
      keyWords: '',
      portfolioList: [],
      hazardList: [],
      originalList: [],
      checkList: [],
      collapseTags: true,
      tableDom: null,
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg'),
      selectTypeList: [],
      mustCheckList: [],
      selectCheckList: [],
      mustCheckSelectList: [],
      selectCheckSelectList: []
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['combTree'] && this.$refs['combTree'].filter(newValue)
    },
    combVisible(newValue) {
      if (newValue) {
        this.$nextTick(() => {
          this.tableDom = this.$refs.msTable && this.$refs.msTable.bodyWrapper
          this.tableScroll()
        })
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    disabledIcon() {
      return `background: url(${this.icon1}) 100% no-repeat;`
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    // 获取当选人群分类性别
    sex() {
      return this.$store.state.Reservation.reservationUserInfo.sex
    },
    // 获取当前的体检类型
    peTypes() {
      return this.$store.state.Reservation.reservationPeType
    },
    ifTransfer() {
      return this.$store.state.Reservation.reservationIfTransfer
    },
    // 获取当前的在岗状态
    workState() {
      return this.$store.state.Reservation.reservationUserInfo.workState
    },
    // 获取vuex中套餐收费方式
    reservationSettMethod() {
      return this.$store.state.Reservation.reservationSettMethod
    },
    // 获取vuex中的合并后的项目组合
    duplicateList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.duplicateList
    },
    // 从vuex中获取后加的项目组合
    afterList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.afterList
    },
    // 从vuex中获取危害因素项目组合
    hazardsList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.hazardsList
    },
    // 后加的项目组合
    allSeclectList() {
      return CommonJS.unique([...this.checkList, ...this.originalList].sort(CommonJS.dichotomySort('num')))
    },
    // 从vuex中获取原有的危害因素项目组合
    allHazardsList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.allHazardsList
    },
    // 从vuex中获取等价项目组合
    equBhkitmcombiList() {
      return this.$store.state.equBhkitmcombiList
    }
  },
  created() {},
  mounted() {
    // 设置this
    CommonJS.setThat(this)
  },
  methods: {
    // 职业、放射体检类型（根据在岗状态 + 危害因素获取项目组合）
    getHazardList(workInfoList) {
      if (this.peTypes.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && this.peTypes.indexOf(CodeEnum.PE_RADIATION.key) == -1) return
      CommonJS.getHazardCombList(this, workInfoList)
        .then(data => {
          // 根据性别过滤
          const filterArr = CommonJS.filterSexBhkitmList(data || [], this.sex, false)
          this.mustCheckList = filterArr.filter(e => e.ifMust)
          this.selectCheckList = filterArr.filter(e => !e.ifMust)
          this.mustCheckSelectList = CommonJS.getSamePortfolio(this.mustCheckList, this.duplicateList)
          this.selectCheckSelectList = CommonJS.getSamePortfolio(this.selectCheckList, this.duplicateList)
          // 设置table列表选中
          this.setCheckSelection(this.mustCheckSelectList, 'multipleMustTable')
          this.setCheckSelection(this.selectCheckSelectList, 'multipleSelectTable')
        })
        .catch(err => {
          this.mustCheckList = []
          this.selectCheckList = []
        })
    },
    // 必检全线项目组合
    mustCheckboxAllChange(selection) {
      // 获取变化的项目组合
      const { delList, addList } = CommonJS.geChangetList(this.mustCheckSelectList, selection)
      this.mustCheckSelectList = JSON.parse(JSON.stringify(selection))
      this.setCheckTree(delList, false)
      this.setCheckTree(addList, true)
    },

    // 选检全线项目组合
    selectCheckboxAllChange(selection) {
      // 获取变化的项目组合
      const { delList, addList } = CommonJS.geChangetList(this.selectCheckSelectList, selection)
      this.selectCheckSelectList = JSON.parse(JSON.stringify(selection))
      this.setCheckTree(delList, false)
      this.setCheckTree(addList, true)
    },

    // 必检 | 选检选择项目组合
    mustCheckboxChange(selection, row) {
      if (row.ifMust) {
        // 必检
        this.mustCheckSelectList = JSON.parse(JSON.stringify(selection))
      } else {
        // 选检
        this.selectCheckSelectList = JSON.parse(JSON.stringify(selection))
      }
      const index = selection.findIndex(e => e.rid === row.rid)
      // 左侧树组件 勾选 | 取消
      const flag = index !== -1 ? true : false
      this.$refs.combTree.setChecked(row.bhkitmcombiCode, flag)
      // 左侧树列表添加 | 删除
      this.getNodeKeys(row)
    },

    // 控制左侧树勾选|去选
    setCheckTree(selection, flag) {
      selection.forEach(row => {
        // 左侧树组件 勾选 | 取消
        this.$refs.combTree.setChecked(row.bhkitmcombiCode, flag)
        // 左侧树列表添加 | 删除
        this.getNodeKeys(row)
      })
    },

    // 设置选中
    setCheckSelection(arr, refName) {
      if (!arr.length) return
      arr.forEach(row => {
        this.$nextTick(() => {
          this.$refs[`${refName}`] && this.$refs[`${refName}`].toggleRowSelection(row)
        })
      })
    },

    // 取消选择
    clearSelection(refName) {
      this.$refs[`${refName}`] && this.$refs[`${refName}`].clearSelection()
    },
    // 监听列表滚动，隐藏收费方式下拉框
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.allSeclectList.some((e, i) => {
            this.$refs[`selectSettMethod${i}`] && this.$refs[`selectSettMethod${i}`].length && this.$refs[`selectSettMethod${i}`][0].blur()
            this.$refs[`selectPeType${i}`] && this.$refs[`selectPeType${i}`].length && this.$refs[`selectPeType${i}`][0].blur()
          })
        })
      })
    },

    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.bhkitmcombiName.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },

    // 获取选中的节点
    getNodeKeys(data) {
      if (!data.upBhkitmcombiCode) return
      const index = this.checkList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      const index1 = this.allSeclectList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      const idx = this.duplicateList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      // 判断是否是等价项目组合
      const equivalent = CommonJS.ifEquivalent(data)
      // 是否替换原有项目组合中的优先级低的等价项目组合
      const equivalentReplace = CommonJS.ifEquivalentReplace(this, data, this.allSeclectList)
      // 勾选
      if (index === -1 && index1 === -1) {
        // 判断是否有被替换掉的同类型的等价项目组合中优先级低的项目组合
        if (equivalentReplace) {
          // 被优先级高的替换 （套餐或危害因素带出的项目组合保留必检等信息,且体检类型不可被修改）
          data = CommonJS.keepEquivalentAttr(this, data, this.duplicateList)
        }
        // 项目组合编辑（后加）
        if (!equivalentReplace) {
          // 体检类型默认赋值
          data.peType = this.selectTypeList.length ? [`${this.selectTypeList[0].peType}-${this.selectTypeList[0].workState || ''}`] : []
          data.workInfoList = this.selectTypeList.length ? JSON.parse(JSON.stringify([this.selectTypeList[0]])) : JSON.parse(JSON.stringify([]))
        }
        // 必检项目组合 | 选检项目组合勾选
        this.toggleSelection(data, true)
        // 新增选中的项目组合
        if (idx === -1) {
          data.ifAfter = true
          this.checkList.push(JSON.parse(JSON.stringify(data)))
        } else {
          this.originalList.push(this.duplicateList[idx])
        }
        // 等价项目组合
        if (!equivalent) return
        // 处理等价项目组合、优先级低的要禁止选择或删除
        CommonJS.handlerEquivalent(this, data, this.duplicateList, this.portfolioList, this.checkList)
      } else if (index === -1 && index1 !== -1) {
        const index2 = this.originalList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
        // 危害因素项目组合选检项目组合删除
        this.originalList.splice(index2, 1)
        // 必检项目组合 | 选检项目组合取消勾选
        this.toggleSelection(data, false)
      } else if (index !== -1) {
        this.checkList.splice(index, 1)
        // 必检项目组合 | 选检项目组合取消勾选
        this.toggleSelection(data, false)
        // 等价项目组合
        if (!equivalent) return
        // 获取套餐项目组合
        const bhkschList = this.$store.state.Reservation.reservationBhkitmcombi.bhkschList
        // 获取危害因素中的项目组合
        const hazardsList = this.$store.state.Reservation.reservationBhkitmcombi.hazardsList
        // 优先级低的要取消禁选
        CommonJS.removeDisabledEquivalent(this, data, this.portfolioList, bhkschList, hazardsList, this.originalList)
      }
    },

    // 选择体检类型
    changePeType(row) {
      row.workInfoList = []
      this.selectTypeList.map(item => {
        if (row.peType.indexOf(item.workInfo) !== -1) {
          row.workInfoList.push(JSON.parse(JSON.stringify(item)))
        }
      })
    },

    // 接口获取项目组合
    openDialogComb() {
      Tool.bhkitmAndChgitmList(this)
    },

    // 必检 | 选检项目组合勾选 | 取消
    toggleSelection(data, flag) {
      const mustRow = this.mustCheckList.find(e => e.rid === data.rid)
      if (mustRow) return this.$refs['multipleMustTable'].toggleRowSelection(mustRow, flag)
      const selectRow = this.selectCheckList.find(e => e.rid === data.rid)
      if (selectRow) return this.$refs['multipleSelectTable'].toggleRowSelection(selectRow, flag)
    },

    // 删除项目组合
    deleteFul(val) {
      this.$refs.combTree.setChecked(val.bhkitmcombiCode)
      // 必检项目组合 | 选检项目组合取消勾选
      this.toggleSelection(val, false)
      const index = this.checkList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      const index1 = this.allSeclectList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      if (index === -1 && index1 !== -1) {
        const index2 = this.originalList.findIndex(item => item.bhkitmcombiCode === val.bhkitmcombiCode)
        this.originalList.splice(index2, 1)
      } else if (index !== -1) {
        this.checkList.splice(index, 1)
        // 判断是否是等价项目组合
        const equivalent = CommonJS.ifEquivalent(val)
        // 等价项目组合
        if (!equivalent) return
        // 获取套餐项目组合
        const bhkschList = this.$store.state.Reservation.reservationBhkitmcombi.bhkschList
        // 获取危害因素中的项目组合
        const hazardsList = this.$store.state.Reservation.reservationBhkitmcombi.hazardsList
        // 优先级低的要取消禁选
        CommonJS.removeDisabledEquivalent(this, val, this.portfolioList, bhkschList, hazardsList, this.originalList || [])
      }
    },

    // 确认提交
    confirmEdit() {
      if (CommonJS.ifEnableNot(this.checkList, 2)) return this.$msSystem.message(`选择的项目组合已停用，或包含停用收费项目，不能添加`, 'error')
      this.combVisible = false
      this.getAfterBhkitmcombiList()
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.checkList = []
      this.combVisible = false
    },
    // 父组件调用，给套餐项目组合（禁用）,外加的项目组合（回显）赋值
    setShow(workInfoList) {
      this.workInfoList = workInfoList || []
      this.combVisible = true
      this.selectTypeList = CommonJS.getSelectTypeList(this.peTypes, this.workInfoList, this.ifTransfer)
      this.getHazardList(this.workInfoList)
    },

    // 获取后加的项目组合afterBhkitmcombiList
    getAfterBhkitmcombiList() {
      // 处理修改后的危害因素项目组合
      Tool.editHazardsList(this)
      // 获取后加的项目组合
      Tool.portfolioList(this)
    },
    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    // 清空数组
    this.defaultCheckedKeys && this.defaultCheckedKeys.splice(0, this.defaultCheckedKeys.length)
    this.defaultCheckedKeysP && this.defaultCheckedKeysP.splice(0, this.defaultCheckedKeysP.length)
    this.portfolioList && this.portfolioList.splice(0, this.portfolioList.length)
    this.hazardList && this.hazardList.splice(0, this.hazardList.length)
    this.originalList && this.originalList.splice(0, this.originalList.length)
    this.checkList && this.checkList.splice(0, this.checkList.length)
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-tree {
  background: transparent;
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
    }
  }
}
.register-dialog-comb-index {
  &-box {
    display: flex;
    width: 100%;
    height: 100%;
    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
      &-radio {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        &-label {
          font-weight: 500;
          color: #22548c;
          text-align: center;
        }
      }
    }
    &-right-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
      &-text {
        font-size: 12px;
        font-weight: 500;
        line-height: 12px;
        color: #3953b3;
        text-align: left;
      }
      &-Tips {
        font-size: 12px;
        font-weight: 400;
        line-height: 12px;
        color: #58708e;
        text-align: left;
        span {
          color: #f00;
        }
      }
      &-radio {
        display: flex;
        align-content: center;
        justify-content: flex-start;
        &-label {
          font-size: 12px;
          font-weight: 500;
          line-height: 28px;
          color: #22548c;
          text-align: center;
        }
      }
    }
    &-left {
      display: flex;
      flex-direction: column;
      width: 260px;
      height: 100%;
      background: #f2f7f9 !important;
      &-info {
        width: 100%;
        padding: 8px 12px;
        border-bottom: 1px solid #c6cfde;
        .ms-input {
          width: 100% !important;
        }
      }
      &-tree {
        flex: 1;
        height: 0;
        padding-left: 18px;
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      overflow: hidden;
      border-left: 2px solid #e3e7ed;
      &-top {
        display: flex;
        height: 300px;
        max-height: 350px;
        .tablebox {
          width: 50%;
          /deep/.ms-table {
            background: rgba(242, 247, 249);
          }
        }
        /deep/.ms-table.ms-table-specical thead tr th {
          color: red !important;
          background: rgba(255, 0, 140, 0.03) !important;
        }
      }
      &-bottom {
        display: flex;
        flex-direction: column;
        height: calc(100% - 300px);
        &-table {
          flex: 1;
          width: 100%;
          height: calc(100% - 300px);
          background: rgba(242, 247, 249);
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
              top: 2px !important;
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
          /deep/.ms-table {
            background: rgba(242, 247, 249);
            .el-table__body tr:last-of-type td {
              border-bottom: 1px solid #e3e7ed !important;
            }
            .icon_td-Added-F {
              position: absolute;
              top: -7px;
              left: -1px;
              color: #ff984b;
            }
            th.el-table__cell > .cell {
              padding: 0 0 0 4px !important;
            }
            .el-table__body tr td {
              padding: 0 !important;
            }
          }
        }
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
}
</style>

<style lang="less"></style>
