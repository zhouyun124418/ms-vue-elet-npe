<template>
  <div class="work-tab-index">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <!-- 问诊情况 -->
      <ms-subtitle title="问诊情况"></ms-subtitle>
      <el-form-item style="margin-top: 10px" label-width="80px" label="症状">
        <symptom-index :disabled="isEdit || ifOut" placeholder="请选择" clearable @eventConfirm="eventSicknessConfirm" :innerWidth="sicknessWidth" class="sickness" ref="sicknessRef" :ifCanSelectAll="true" :ifStrictly="true"></symptom-index>
      </el-form-item>
      <el-form-item v-if="codeEnum.WORK_DURING.key == tab" style="margin-top: 10px" label-width="80px" label="防护措施">
        <el-select :disabled="isEdit || ifOut" class="ms-select" popper-class="ms-select-popper" filterable :style="{ width: sicknessWidth + 'px !important' }" v-model="msForm.mainstdMeasuresExpList" multiple placeholder="请选择" :clearable="true">
          <el-option v-for="item in codeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="codeEnum.WORK_DURING.key == tab" style="margin-top: 10px" label-width="80px" label="健康检查周期">
        <el-input :style="{ width: sicknessWidth + 'px !important' }" :disabled="isEdit || ifOut" class="ms-input" maxlength="500" v-model="msForm.checkCycle" placeholder="请输入"></el-input>
      </el-form-item>
      <el-form-item v-if="codeEnum.WORK_AFTER.key == tab" style="margin-top: 10px" label-width="80px" label="检查时间">
        <el-input :style="{ width: sicknessWidth + 'px !important' }" :disabled="isEdit || ifOut" class="ms-input" maxlength="500" v-model="msForm.checkTimeDesc" placeholder="请输入"></el-input>
      </el-form-item>
      <div style="border-bottom: 1px solid #c6cfde">
        <el-form-item label-width="80px" prop="rslt" label="提醒">
          <el-input :style="{ width: sicknessWidth + 'px !important' }" :disabled="isEdit || ifOut" class="ms-textarea" type="textarea" maxlength="1000" v-model="msForm.exmitmwake.wakeInfo" placeholder=""></el-input>
        </el-form-item>
      </div>
      <!-- 检查内容 -->
      <ms-subtitle title="检查内容">
        <div class="edit-box" @click="addStdcombi" v-if="!isEdit && !ifOut">
          <i class="iconfont icon_op-Edit-F"></i>
          编辑
        </div>
      </ms-subtitle>
      <el-table class="ms-table ms-table-showBottom" :data="msForm.stdcombiList" border stripe :class="{ 'no-border': msForm.jjzsList.length === 0 }">
        <template slot="empty">
          <empty-index :type="2" style="padding:10px 0"></empty-index>
        </template>
        <el-table-column header-align="center" align="left" label="项目组合" width="300px" :resizable="false">
          <template slot-scope="scope">
            <div style="padding-left:8px">{{ scope.row.fkByBhkitmcombiId.bhkitmcombiName }}</div>
          </template>
        </el-table-column>
        <el-table-column width="55" header-align="center" align="center" label="必检" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox :disabled="isEdit || ifOut" v-model="scope.row.isMust" class="ms-checkbox"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column width="55" header-align="center" align="center" label="重点" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox :disabled="isEdit || ifOut" v-model="scope.row.ifImportant" class="ms-checkbox"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column header-align="center" align="center" label="提醒" :resizable="false">
          <template slot-scope="scope">
            <el-input maxlength="1000" :disabled="isEdit || ifOut" class="ms-input" style="width: 100% !important" v-model="scope.row.wakeInfo"></el-input>
          </template>
        </el-table-column>
        <el-table-column header-align="center" align="center" label="操作" width="55" :resizable="false">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="removeStdcombi(scope.row)" :disabled="isEdit || ifOut"></el-button>
          </template>
        </el-table-column>
      </el-table>
      <template v-if="!['1005', '1008', '1009', '1010', '1011'].includes(tab)">
        <!-- 职业禁忌证 -->
        <ms-subtitle title="职业禁忌证">
          <div class="edit-box" @click="addJjzs" v-if="!isEdit && !ifOut">
            <i class="iconfont icon_op-Edit-F"></i>
            编辑
          </div>
        </ms-subtitle>
        <el-table class="ms-table ms-table-showBottom" :data="msForm.jjzsList" :class="{ 'no-border': msForm.jjzsList.length === 0 }" stripe>
          <template slot="empty">
            <empty-index :type="2" style="padding:10px 0"></empty-index>
          </template>
          <el-table-column prop="rslt" header-align="center" align="left" label="职业禁忌证" width="300px" :resizable="false">
            <template slot-scope="scope">
              <div style="padding-left:8px">{{ scope.row.fkByContraindicationId.contraindicationName }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="rslt" header-align="center" align="center" label="关联项目" :resizable="false">
            <template slot-scope="scope">
              <el-select :disabled="isEdit || ifOut" class="ms-select" popper-class="ms-select-popper" style="width: 100% !important" v-model="scope.row.bhkitmcombiIdList" multiple placeholder="请选择" :clearable="true">
                <el-option v-for="item in stdcombiSelectList" :key="item.rid" :label="item.bhkitmcombiName" :value="item.rid"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="rslt" width="55" header-align="center" align="center" label="操作">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="removeJjzs(scope.row)" :disabled="isEdit || ifOut"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <!-- 疑似职业病 -->
      <template v-if="tab !== '1001'">
        <ms-subtitle title="疑似职业病">
          <div class="edit-box" @click="addOccdises" v-if="!isEdit && !ifOut">
            <i class="iconfont icon_op-Edit-F"></i>
            编辑
          </div>
        </ms-subtitle>
        <el-table class="ms-table ms-table-showBottom" :data="msForm.occdisesList" border stripe :class="{ 'no-border': msForm.occdisesList.length === 0 }">
          <template slot="empty">
            <empty-index :type="2" style="padding:10px 0"></empty-index>
          </template>
          <el-table-column prop="rslt" header-align="center" align="left" label="疑似职业病" width="300px" :resizable="false">
            <template slot-scope="scope">
              <div style="padding-left:8px">{{ scope.row.fkByAimpathermaId.aimpathermaName }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="rslt" header-align="center" align="center" label="关联项目" :resizable="false">
            <template slot-scope="scope">
              <el-select :disabled="isEdit || ifOut" class="ms-select" popper-class="ms-select-popper" style="width: 100% !important" v-model="scope.row.bhkitmcombiIdList" multiple placeholder="请选择" :clearable="true">
                <el-option v-for="item in stdcombiSelectList" :key="item.rid" :label="item.bhkitmcombiName" :value="item.rid"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="rslt" width="55" header-align="center" align="center" label="操作" :resizable="false">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="removeOccdises(scope.row)" :disabled="isEdit || ifOut"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </el-form>
    <!-- 检查内容弹窗 -->
    <project-portfolio ref="projectPortfolio" :portfolio-list="deptList" @eventStdcombiConfirm="eventStdcombiConfirm"></project-portfolio>
    <!-- 职业禁忌症弹窗 -->
    <symptom-selection ref="symptomSelection" :symptom-list="symptomList" @confirm="confirmSelect"></symptom-selection>
    <!-- 疑似职业病弹窗 -->
    <symptom-selection ref="doubtSelection" @confirm="confirmSelect" :symptom-list="doubtList"></symptom-selection>
  </div>
</template>

<script>
import ProjectPortfolio from '@/views/basic/maintenance/RegisterDialogCombIndex'
import SymptomSelection from '@/views/basic/maintenance/SymptomSelection'
import SymptomIndex from '@/components/system/symptom/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'BeforeWorkIndex',
  props: {
    tab: {
      type: String,
      default: ''
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    ifOut: {
      type: Boolean,
      default: false
    }
  },
  components: {
    ProjectPortfolio,
    SymptomSelection,
    SymptomIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      sicknessWidth: 0,
      codeEnum: CodeEnum,
      deptList: [], //项目树列表
      stdcombiSelectList: [], //选择的检查内容
      symptomList: [], //职业禁忌症状列表
      symptomSelectList: [], //职业禁忌症选择的症状内容
      doubtList: [], //疑似职业病列表
      doubtSelectList: [], //疑似职业病选择的症状内容
      codeList: [],
      baseCodeList: [],
      msForm: {
        wrkstaCode: '',
        exmitmwake: { wakeInfo: '' },
        askitemsList: [],
        stdcombiList: [],
        jjzsList: [],
        occdisesList: [],
        checkCycle: '',
        checkTimeDesc: '',
        mainstdMeasuresExpList: []
      },
      rules: {},
      jjzsMap: [], //职业禁忌症
      occdisesMap: [] //疑似职业病
    }
  },
  watch: {
    msForm: {
      handler(newObj) {
        // 症状
        const askitemsMap = newObj.askitemsList.map(item => item.fkBySymptomId.symptomCode)
        this.$refs.sicknessRef.setEchoCheckDataCodeList(askitemsMap)
        // 项目组合
        this.stdcombiSelectList =
          newObj.stdcombiList.length > 0
            ? newObj.stdcombiList.map(item => {
                return {
                  rid: item.fkByBhkitmcombiId.rid,
                  bhkitmcombiName: item.fkByBhkitmcombiId.bhkitmcombiName
                }
              })
            : []
        //职业禁忌症列表选中
        this.jjzsMap = newObj.jjzsList.map(item => item.fkByContraindicationId.rid)
        //疑似职业病列表选中
        this.occdisesMap = newObj.occdisesList.map(item => item.fkByAimpathermaId.rid)
      },
      deep: true
    }
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('work-tab-index'), this.sicknessIndexCallback)
    this.getDeptList()
    this.getSymptomList()
    this.getDoubtList()
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PRO_MEASURES.key, this.getCodeSuccess)
  },
  methods: {
    getSSDate() {
      this.codeList = this.baseCodeList
    },
    //自定义危害因素搜素方法
    selectListFilter(val) {
      if (val === '') {
        this.codeList = this.baseCodeList
      } else {
        this.codeList = this.baseCodeList.filter(item => {
          if (item.codeName.indexOf(val) !== -1) {
            return item
          }
        })
      }
    },
    getCodeSuccess(res) {
      let arr = res.filter(it => it.ifEnable && !it.ifDelete)
      this.baseCodeList = arr
      this.codeList = arr
    },
    //获取组合项目列表
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getBhkitmAndChgitmList-1', {}, true, true, res => {
        this.deptList = this.handleTree(res.bhkitmcombiList)
      })
    },
    // 构造树形结构
    handleTree(arr) {
      return arr
        .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
        .map(e => {
          const list = arr
            .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
            .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
            .map(item => {
              item.disabled = false
              return item
            })
          e.children = list
          return e
        })
    },
    //获取职业禁忌症列表
    getSymptomList() {
      this.$msSystem.get(this.api + '/npe/findContraindicationList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.symptomList = res.contraindicationList
      })
    },
    //获取疑似职业禁忌症列表
    getDoubtList() {
      this.$msSystem.get(this.api + '/npe/findAimpatherma-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.doubtList = res.contraindicationList
        this.doubtList.forEach(item => {
          item.contraindicationName = item.aimpathermaName
        })
      })
    },
    // 症状组件自适应
    sicknessIndexCallback(offsetWidth) {
      this.sicknessWidth = offsetWidth - 98
    },
    // 症状确认
    eventSicknessConfirm() {
      this.msForm.askitemsList = []
      const sicknessArr = this.$refs.sicknessRef.getCheckDataList()
      sicknessArr.forEach(ele => {
        this.msForm.askitemsList.push({
          fkBySymptomId: { rid: ele.rid, symptomCode: ele.symptomCode }
        })
      })
    },
    // 检查内容确认
    eventStdcombiConfirm(selectData) {
      this.stdcombiSelectList = selectData
      this.filterStdcombiData(this.stdcombiSelectList)
    },

    // 检查内容编辑
    addStdcombi() {
      this.$refs.projectPortfolio.defaultCheckedKeys = this.stdcombiSelectList.length > 0 ? this.stdcombiSelectList.map(it => it.rid) : []
      this.$refs.projectPortfolio.combVisible = true
    },
    // 检查内容行删除
    removeStdcombi(row) {
      this.msForm.stdcombiList.splice(
        this.msForm.stdcombiList.findIndex(it => it.fkByBhkitmcombiId.rid === row.fkByBhkitmcombiId.rid),
        1
      )
      this.stdcombiSelectList.splice(
        this.stdcombiSelectList.findIndex(it => it.rid === row.fkByBhkitmcombiId.rid),
        1
      )
      this.msForm.jjzsList.length > 0 &&
        this.msForm.jjzsList.forEach(item => {
          if (item.bhkitmcombiIdList) {
            item.bhkitmcombiIdList = item.bhkitmcombiIdList.filter(it => {
              if (it !== row.fkByBhkitmcombiId.rid) {
                return it
              }
            })
          }
        })
      this.msForm.occdisesList.length > 0 &&
        this.msForm.occdisesList.forEach(item => {
          if (item.bhkitmcombiIdList) {
            item.bhkitmcombiIdList = item.bhkitmcombiIdList.filter(it => {
              if (it !== row.fkByBhkitmcombiId.rid) {
                return it
              }
            })
          }
        })
    },
    // 职业禁忌编辑
    addJjzs() {
      this.selectType = 1
      this.$refs.symptomSelection.title = '禁忌证'
      // this.$refs.symptomSelection.selectData = this.jjzsMap
      this.symptomList.forEach(item => {
        if (this.jjzsMap.includes(item.rid)) {
          this.$set(item, 'checked', true)
        } else {
          this.$set(item, 'checked', false)
        }
      })
      this.$refs.symptomSelection.itemVisible = true
    },
    // 职业禁忌行删除
    removeJjzs(row) {
      this.msForm.jjzsList.splice(
        this.msForm.jjzsList.findIndex(it => it.fkByContraindicationId.rid === row.fkByContraindicationId.rid),
        1
      )
    },
    // 疑似职业病编辑
    addOccdises() {
      this.selectType = 2
      this.$refs.doubtSelection.title = '职业病'
      // this.$refs.doubtSelection.selectData = this.occdisesMap
      this.doubtList.forEach(item => {
        if (this.occdisesMap.includes(item.rid)) {
          this.$set(item, 'checked', true)
        } else {
          this.$set(item, 'checked', false)
        }
      })
      this.$refs.doubtSelection.itemVisible = true
    },
    // 疑似职业病删除
    removeOccdises(row) {
      this.msForm.occdisesList.splice(
        this.msForm.occdisesList.findIndex(it => it.fkByAimpathermaId.rid === row.fkByAimpathermaId.rid),
        1
      )
    },
    confirmSelect(selectArr) {
      const selectMap = selectArr.map(it => it.rid)
      if (this.selectType === 1) {
        this.symptomSelectList = this.symptomList.filter(item => {
          if (selectMap.includes(item.rid)) {
            return item
          }
        })
        this.filterSymptomData(this.symptomSelectList)
      } else {
        this.doubtSelectList = this.doubtList.filter(item => {
          if (selectMap.includes(item.rid)) {
            return item
          }
        })
        this.filterDoubtData(this.doubtSelectList)
      }
    },
    //选择的检查内容过滤
    filterStdcombiData(newList) {
      if (this.msForm.stdcombiList.length === 0) {
        newList.forEach(item => {
          this.msForm.stdcombiList.push({
            fkByBhkitmcombiId: { rid: item.rid, bhkitmcombiName: item.bhkitmcombiName },
            isMust: false,
            ifImportant: false,
            wakeInfo: ''
          })
        })
      } else {
        const stdcombiList = this.msForm.stdcombiList.map(item => item.fkByBhkitmcombiId.rid)
        const newListMap = newList.map(item => item.rid)
        stdcombiList.forEach(item => {
          if (!newListMap.includes(item)) {
            this.msForm.stdcombiList.splice(
              this.msForm.stdcombiList.findIndex(it => it.fkByBhkitmcombiId.rid === item),
              1
            )
          }
        })
        newListMap.forEach(item => {
          if (!stdcombiList.includes(item)) {
            this.msForm.stdcombiList.push({
              fkByBhkitmcombiId: { rid: item, bhkitmcombiName: newList.find(it => it.rid === item).bhkitmcombiName },
              isMust: false,
              ifImportant: false,
              wakeInfo: ''
            })
          }
        })
      }
    },
    // 职业禁忌症过滤
    filterSymptomData(newList) {
      if (this.msForm.jjzsList.length === 0) {
        newList.forEach(item => {
          this.msForm.jjzsList.push({
            fkByContraindicationId: { rid: item.rid, contraindicationName: item.contraindicationName },
            bhkitmcombiIdList: []
          })
        })
      } else {
        const jjzsListMap = this.msForm.jjzsList.map(item => item.fkByContraindicationId.rid)
        const newListMap = newList.map(item => item.rid)
        jjzsListMap.forEach(item => {
          if (!newListMap.includes(item)) {
            this.msForm.jjzsList.splice(
              this.msForm.jjzsList.findIndex(it => it.fkByContraindicationId.rid === item),
              1
            )
          }
        })
        newListMap.forEach(item => {
          if (!jjzsListMap.includes(item)) {
            this.msForm.jjzsList.push({
              fkByContraindicationId: { rid: item, contraindicationName: newList.find(it => it.rid === item).contraindicationName },
              bhkitmcombiIdList: []
            })
          }
        })
      }
    },
    // 疑似职业病过滤
    filterDoubtData(newList) {
      if (this.msForm.occdisesList.length === 0) {
        newList.forEach(item => {
          this.msForm.occdisesList.push({
            fkByAimpathermaId: { rid: item.rid, aimpathermaName: item.contraindicationName },
            bhkitmcombiIdList: []
          })
        })
      } else {
        const occdisesListMap = this.msForm.occdisesList.map(item => item.fkByAimpathermaId.rid)
        const newListMap = newList.map(item => item.rid)
        occdisesListMap.forEach(item => {
          if (!newListMap.includes(item)) {
            this.msForm.occdisesList.splice(
              this.msForm.occdisesList.findIndex(it => it.fkByAimpathermaId.rid === item),
              1
            )
          }
        })
        newListMap.forEach(item => {
          if (!occdisesListMap.includes(item)) {
            this.msForm.occdisesList.push({
              fkByAimpathermaId: { rid: item, aimpathermaName: newList.find(it => it.rid === item).contraindicationName },
              bhkitmcombiIdList: []
            })
          }
        })
      }
    }
  }
}
</script>

<style lang="less" scoped>
.work-tab-index {
  width: 100%;
  height: 100%;
  .edit-box {
    display: flex;
    align-items: center;
    font-size: 12px;
    cursor: pointer;
    i {
      color: #2683eb;
    }
  }
}
.el-icon-delete {
  cursor: pointer;
}
/deep/ .ms-table {
  border-bottom: 1px solid #c6cfde !important;
}
.el-table tbody tr {
  pointer-events: none;
}
.el-form-item {
  width: 100%;
}
/deep/ .ms-table-showBottom {
  .el-table__body {
    tr {
      height: 38px;
      td {
        // border-bottom: 1px solid #e3e7ed !important;
        .cell {
          padding: unset !important;
        }
      }
    }
  }
}
/deep/.ms-table {
  &.no-border {
    border-bottom: none !important;
  }
}
</style>
