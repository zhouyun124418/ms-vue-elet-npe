<template>
  <div class="basic-maintenance-index">
    <!-- 工具栏 -->
    <div class="basic-maintenance-index-top">
      <action-index :layoutActionList="layoutActionList" @qx="eventBack" @bc="eventSaveClick" @xg="eventUpdateClick" @zyfcwh="eventOpenFc" :layoutList="[2]" @eventExit="eventExit" @gx="eventUpdate"></action-index>
    </div>
    <!-- 主体部分 -->
    <div class="basic-maintenance-index-main">
      <!-- 左侧危害因素树 -->
      <div class="basic-maintenance-index-main-aside">
        <ms-headline title="危害因素">
          <div class="tip-box">
            <div class="left-tip">
              <div class="tip" style="background:#FA3B00"></div>
              未维护
            </div>
            <div class="right-tip" style="margin-left:10px">
              <div class="tip" style="background:#0968F3"></div>
              非标准
            </div>
          </div>
        </ms-headline>
        <div style="flex:1;height:0">
          <config-search-index ref="configSearchIndex" @eventSelectChange="selectChange" :show-switch="true" :menuList="menuList" @menu-click="menuClick" :menuType="1"></config-search-index>
        </div>
      </div>
      <!-- 显示内容区域 -->
      <div class="basic-maintenance-index-main-content">
        <!-- 危害因素名称 -->
        <div class="content-tip" v-if="!routerLoading" style="display:flex;align-items:center">
          <el-tooltip :content="badrsn.badrsnName" placement="top-start">
            <span class="badrsn badrsn-name">{{ badrsn.badrsnName }}</span>
          </el-tooltip>
          <span class="badrsn" v-if="badrsn.cas">（CAS: {{ badrsn.cas }}）</span>
          <div v-if="!badrsn.ifStd" style="display:flex;height:100%;margin-left:15px;font-size:12px">
            <span style="margin-right:8px">参考执行标准</span>
            <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="name" dataCodeFiled="code" dataUpCodeFiled="upCode" :innerWidth="400" :maxSelectCount="1" @eventConfirm="eventComplexConfirm" placeholder="请选择" :disabled="isEdit"></ms-complex>
          </div>
        </div>
        <div class="wrksta-box" ref="textAreaRef" v-if="!routerLoading">
          <!-- 在岗状态tab栏 -->
          <div class="wrksta-box-tab">
            <div class="wrksta-box-tab-left">
              <div class="wrksta-box-tab-left-li" :key="item.key" v-for="item in workStateList" :class="{ active: tab == item.key }" @click="tabFul(item.key)">
                {{ item.value }}
                <i v-if="item.disabled" class="iconfont icon_op-Dangerous-F"></i>
              </div>
            </div>
            <div class="wrksta-box-tab-right">
              <el-dropdown :disabled="isEdit || ifOut" class="ms-button-operation-split-32" @command="handleCommand" split-button type="primary" placement="bottom">
                <i class="iconfont icon_op-Replace-F" style="margin-right:4px;color:#2683EB"></i>
                复制到其他在岗状态
                <el-dropdown-menu class="ms-button-operation-split-dropdown-32" style="min-width: 151px" slot="dropdown">
                  <el-dropdown-item :command="item.key" v-for="item in filterStatus(workStateList)" :key="item.key">
                    <div>
                      <span>{{ item.value }}</span>
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
              <el-button :disabled="!isEdit" @click="eventCopyFactors" class="ms-button ms-button-operation-32" style="margin-right: 0">
                <i class="iconfont icon_op-Replace-F" style="margin-right:4px;color:#2683EB"></i>
                复制到其他危害因素
              </el-button>
            </div>
          </div>
        </div>
        <div class="content-wrap" v-show="!routerLoading">
          <ms-scrollbar-y style="height:100%">
            <!-- 内容组件 -->
            <work-tab-index ref="beforeWorkRef" :tab="tab" :is-edit="isEdit" :ifOut="ifOut"></work-tab-index>
          </ms-scrollbar-y>
        </div>
      </div>
    </div>
    <project-portfolio :openType="openType" nodeKey="badrsnCode" ref="projectPortfolio" :dept-list="projectBadrsnList" @eventStdcombiConfirm="eventStdcombiConfirm"></project-portfolio>

    <project-portfolio ref="projectPortfolioOne" :dept-list="badrsnListOne" @eventStdcombiConfirm="eventStdcombiConfirmOne"></project-portfolio>

    <hazard-factors-index ref="hazardFactorsIndex" :select-list="badrsnSelectList"></hazard-factors-index>
    <!-- 标准危害因素更新 -->
    <hazards-index ref="hazardComplex" @eventConfirmCustom="eventHazardsConfirmCustom"></hazards-index>
  </div>
</template>

<script>
import Tool from '@/assets/js/tools.js'
import WorkTabIndex from '@/views/basic/maintenance/components/worktab/Index.vue'
import HazardsIndex from './components/hazards/Index.vue'
import ProjectPortfolio from '@/views/basic/maintenance/ProjectPortfolio'
import HazardFactorsIndex from './HazardFactorsDialog.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'BasicMaintenanceIndex',
  components: {
    WorkTabIndex,
    HazardsIndex,
    ProjectPortfolio,
    HazardFactorsIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '150aedbd4d2b3920',
      layoutActionList: [{ name: 'xg', disabled: true }, { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false }, { name: 'bc', disabled: false }, { name: 'gx' }, { name: 'zyfcwh', disabled: false }],
      menuList: [
        {
          label: '新增',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '修改',
          icon: require('@/assets/ico/right-modify.svg'),
          disabled: false
        },
        {
          label: '删除',
          icon: require('@/assets/ico/right-delete.svg'),
          disabled: false
        }
      ],
      tab: '1001',
      badrsn: {}, //选中的危害因素对象
      mainstdList: [],
      formData: [],
      selectStatus: '', //选择需要复制的状态
      isEdit: false, //是否允许编辑false是可以编辑
      badrsnList: [],
      sourceForm: '',
      sourceFormData: '',
      badrsnSelectList: [],
      flag: true, //判断是否是空数据
      ifFinish: false,
      selectStandard: {},
      ifOut: false,
      projectBadrsnList: [],
      openType: 1, //弹窗类型
      badrsnListOne: [],
      codeList: []
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tool.getIfOut(this)
  },

  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.eventExit()
    }
    this.getTreeBadrsnList()
    this.getTreeBadrsnListOne()
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PRO_MEASURES.key, this.getCodeSuccess)
  },
  computed: {
    // 获取在岗状态列表
    workStateList() {
      const list = []
      //获取在岗状态
      Tool.workStateList.forEach(item => {
        if (!this.badrsn.badrsnType || this.badrsn.badrsnType != 4) {
          if (item.key !== '1010' && item.key !== '1011') {
            list.push(item)
          }
        } else {
          if (item.key !== '1009' && item.key !== '1008') {
            list.push(item)
          }
        }
      })
      return list
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    selectStandard: {
      handler(newObj) {
        if (newObj.ifFinish === false) return this.$msSystem.message('当前选择的危害因素暂无监护技术规范，请先进行监护技术规范维护', 'warning')
        if (newObj?.rid && newObj?.rid === this.badrsn?.rid) return
        this.formData = []
        this.workStateList.forEach(item => {
          item.disabled = false
          this.formData.push({
            wrkstaCode: item.key,
            exmitmwake: { wakeInfo: '' }, //提醒
            askitemsList: [], //症状
            stdcombiList: [], //检查内容
            jjzsList: [], //职业禁忌症
            occdisesList: [], //疑似职业病
            checkCycle: '',
            checkTimeDesc: '',
            mainstdMeasuresExpList: []
          })
        })
        this.getStandardDetail(newObj)
      },
      deep: true,
      immediate: true
    },
    // 监视选中危害因素
    badrsn: {
      handler(newVal) {
        this.formData = []
        this.workStateList.forEach(item => {
          item.disabled = false
          this.formData.push({
            wrkstaCode: item.key,
            exmitmwake: { wakeInfo: '' }, //提醒
            askitemsList: [], //症状
            stdcombiList: [], //检查内容
            jjzsList: [], //职业禁忌症
            occdisesList: [], //疑似职业病
            checkCycle: '',
            checkTimeDesc: '',
            mainstdMeasuresExpList: []
          })
        })
        this.getDetail()
        this.tab = '1001'
        this.ifFinish = newVal.ifFinish
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        if (this.ifOut) return Tool.disabledLayoutActionBtn(this.layoutActionList)
        if (newVal.ifFinish) {
          this.layoutActionList = [{ name: 'xg', disabled: false }, { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true }, { name: 'bc', disabled: true }, { name: 'gx' }, { name: 'zyfcwh', disabled: false }]
          this.isEdit = true
        } else {
          this.layoutActionList = [{ name: 'xg', disabled: true }, { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false }, { name: 'bc', disabled: false }, { name: 'gx' }, { name: 'zyfcwh', disabled: false }]
          this.isEdit = false
        }
      },
      deep: true
    }
  },
  methods: {
    getCodeSuccess(res) {
      this.codeList = res
    },
    getBadrsnMainList() {
      this.$msSystem.get(this.api + '/npe/getBadrsnMainList-1', {}, true, true, res => {
        if (res.type != '00') return this.$msSystem.message(res.mess, 'error')
        res.badrsnMainList.forEach(item => {
          item['name'] = item.badrsnName
        })
        this.$refs.projectPortfolio.defaultData = res.badrsnMainList
        this.projectBadrsnList = this.badrsnList.filter(it => it.badrsnCode == '0001')
        this.$refs.projectPortfolio.itemVisible = true
        this.$refs.projectPortfolio.title = '危害因素'
      })
    },
    //更新
    async eventUpdate() {
      this.$refs.hazardComplex && this.$refs.hazardComplex.setLinearDataList(this.linearDataList)
    },
    // 标准危害因素修改
    eventHazardsConfirmCustom(checkList) {
      if (!checkList.length) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/batchUpdateMainstd-1', { badrsnIdList: checkList.map(e => e.rid) }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type != '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
        this.badrsn = { ...this.badrsn }
      })
    },
    //选择复制的危害因素
    eventCopyFactors() {
      this.$refs.projectPortfolioOne.itemVisible = true
      this.$refs.projectPortfolioOne.title = '危害因素'
    },
    eventOpenFc() {
      this.getBadrsnMainList()
    },
    getTreeBadrsnListOne() {
      this.$msSystem.get(this.api + '/npe/getTreeBadrsnList-1', { ifStd: false }, true, true, result => {
        if (result.type == '00') {
          this.badrsnListOne = result.badrsnList
        }
      })
    },
    // 获取树形危害因素
    getTreeBadrsnList() {
      this.$msSystem.get(this.api + '/npe/getTreeBadrsnList-1', {}, true, true, result => {
        if (result.type == '00') {
          this.badrsnList = result.badrsnList
          this.getLinearDataList()
          //过滤出一二级数据
          const arr = []
          for (let i = 0; i < this.badrsnList.length; i++) {
            if (this.badrsnList[i].badrsnType !== 4) {
              arr.push(this.badrsnList[i])
              if (this.badrsnList[i].children !== undefined) {
                for (let j = 0; j < this.badrsnList[i].children.length; j++) {
                  arr.push(this.badrsnList[i].children[j])
                }
              }
            }
          }
          this.badrsnSelectList = arr
          this.$refs.configSearchIndex.setDataList(result.badrsnList)
          if (result.badrsnList.length > 0) {
            if (Object.keys(this.badrsn).length > 0) {
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(this.badrsn.name)
                this.$refs.complexRef && this.$refs.complexRef.setLinearDataList(this.linearDataList)
                if (this.badrsn?.rid) {
                  this.$refs.complexRef && this.$refs.complexRef.setExcludeCodeList([this.badrsn.rid])
                }
                if (this.selectStandard?.code) {
                  this.$refs.complexRef && this.$refs.complexRef.setEchoCheckDataCodeList([this.selectStandard.code])
                }
              })
            } else {
              for (let i = 0; i < result.badrsnList.length; i++) {
                if (result.badrsnList[i].children && result.badrsnList[i].children.length > 0) {
                  const arr = result.badrsnList[i].children
                  for (let j = 0; j < arr.length; j++) {
                    if (arr[j].ifEnable) {
                      this.$nextTick(() => {
                        this.$refs.configSearchIndex.setCurrentNode(arr[j].name)
                        this.selectChange(arr[j], true)
                      })
                      return
                    }
                  }
                } else {
                  //放射因素可选
                  if (result.badrsnList[i].badrsnType === 4) {
                    this.$refs.configSearchIndex.setCurrentNode(result.badrsnList[i].name)
                    this.selectChange(result.badrsnList[i], true)
                  }
                  return
                }
              }
            }
          }
        }
      })
    },
    getLinearDataList() {
      this.linearDataList = []
      this.getItem(this.badrsnList, this.linearDataList)
      this.badrsnList.forEach(item => {
        const obj = this.linearDataList.findIndex(it => {
          return it.code !== it.upCode && it.upCode == item.badrsnCode
        })
        if (obj == -1) {
          this.linearDataList.splice(
            this.linearDataList.findIndex(it => it.code == item.badrsnCode),
            1
          )
        }
      })
    },
    getItem(item, arr) {
      item.forEach(it => {
        if (it.upBadrsnCode == '' || it.ifStd) {
          arr.push({ rid: it.rid, pyxName: it.pyxName, name: it.name, code: it.badrsnCode, upCode: it.upBadrsnCode ? it.upBadrsnCode : it.badrsnCode, ifFinish: it.ifFinish })
        }
        if (it.children && it.children.length > 0) {
          this.getItem(it.children, arr)
        }
      })
    },
    // 选中危害因素
    selectChange(data, flag = false) {
      this.selectStandard = {}
      this.selectStandard.ifFinish = data.ifFinish

      if (flag) {
        this.badrsn = data
        return
      }
      if (this.badrsn.name === data.name) {
        return
      }
      if (!this.isEdit) {
        if (this.sourceForm === this.$msSm.md5(JSON.stringify(this.formData))) {
          this.badrsn = data
          return
        }
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前监护技术规范未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.badrsn = data
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.badrsn.name)
          })
        return
      }
      this.badrsn = data
    },
    getStandardDetail(obj) {
      if (!obj?.code) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/findMainstdList-1',
        {
          badrsnId: obj.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'warning')
          this.mainstdList = res.mainstd.mainstdList
          if (this.mainstdList.length > 0) {
            const mainstdWrkstaCodeArr = this.mainstdList.map(item => item.wrkstaCode)
            this.formData.forEach(item => {
              if (mainstdWrkstaCodeArr.includes(item.wrkstaCode)) {
                const obj = this.mainstdList.find(it => it.wrkstaCode === item.wrkstaCode)
                item.exmitmwake = obj.exmitmwake ? obj.exmitmwake : { wakeInfo: '' }
                item.askitemsList = obj.askitemsList ? obj.askitemsList : []
                item.stdcombiList = obj.stdcombiList ? obj.stdcombiList : []
                item.jjzsList = obj.jjzsList ? obj.jjzsList : []
                item.occdisesList = obj.occdisesList ? obj.occdisesList : []
                item.checkCycle = obj.checkCycle ? obj.checkCycle : ''
                item.checkTimeDesc = obj.checkTimeDesc ? obj.checkTimeDesc : ''
                item.mainstdMeasuresExpList = obj.mainstdMeasuresExpList ? obj.mainstdMeasuresExpList.map(it => it.measuresCode) : []
              }
            })
          }
          this.$nextTick(() => {
            const selectTab = this.formData.find(it => it.wrkstaCode === this.tab)
            this.$refs.beforeWorkRef.msForm = selectTab
            this.$refs.complexRef && this.$refs.complexRef.setLinearDataList(this.linearDataList)
            this.$refs.complexRef && this.$refs.complexRef.setExcludeCodeList([this.badrsn.badrsnCode])
            this.$refs.complexRef && this.$refs.complexRef.setEchoCheckDataCodeList([this.selectStandard.code])
          })
        }
      )
    },
    // 获取技术规范详情
    getDetail() {
      if (!this.badrsn?.rid) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/findMainstdList-1',
        {
          badrsnId: this.badrsn.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'warning')
          this.selectStandard.code = res.mainstd.badrsn.refBadrsnCode || ''
          this.mainstdList = res.mainstd.mainstdList
          if (this.mainstdList.length > 0) {
            const mainstdWrkstaCodeArr = this.mainstdList.map(item => item.wrkstaCode)
            this.formData.forEach(item => {
              if (mainstdWrkstaCodeArr.includes(item.wrkstaCode)) {
                const obj = this.mainstdList.find(it => it.wrkstaCode === item.wrkstaCode)
                item.exmitmwake = obj.exmitmwake ? obj.exmitmwake : { wakeInfo: '' }
                item.askitemsList = obj.askitemsList ? obj.askitemsList : []
                item.stdcombiList = obj.stdcombiList ? obj.stdcombiList : []
                item.jjzsList = obj.jjzsList ? obj.jjzsList : []
                item.occdisesList = obj.occdisesList ? obj.occdisesList : []
                item.checkCycle = obj.checkCycle ? obj.checkCycle : ''
                item.checkTimeDesc = obj.checkTimeDesc ? obj.checkTimeDesc : ''
                item.mainstdMeasuresExpList = obj.mainstdMeasuresExpList ? obj.mainstdMeasuresExpList.map(it => it.measuresCode) : []
              }
            })
            this.sourceFormData = JSON.stringify(this.formData)
            this.sourceForm = this.$msSm.md5(JSON.stringify(this.formData))
          }
          this.$nextTick(() => {
            const selectTab = this.formData.find(it => it.wrkstaCode === this.tab)
            this.$refs.beforeWorkRef.msForm = selectTab
            this.$refs.complexRef && this.$refs.complexRef.setLinearDataList(this.linearDataList)
            if (res.mainstd.badrsn.badrsnCode) {
              this.$refs.complexRef && this.$refs.complexRef.setExcludeCodeList([res.mainstd.badrsn.badrsnCode])
            }
            if (res.mainstd.badrsn.refBadrsnCode) {
              this.$refs.complexRef && this.$refs.complexRef.setEchoCheckDataCodeList([res.mainstd.badrsn.refBadrsnCode])
            }
          })
        }
      )
    },
    // 切换状态
    tabFul(val) {
      if (this.tab === val) {
        return
      }
      this.tab = val
      this.$nextTick(() => {
        this.$refs.beforeWorkRef.msForm = this.formData.find(it => it.wrkstaCode === this.tab)
      })
    },
    filterStatus(list) {
      return list.filter(item => {
        return item.key !== this.tab
      })
    },
    //保存
    eventSaveClick() {
      this.workStateList.forEach(item => {
        item.disabled = false
      })

      let paramsData = JSON.parse(JSON.stringify(this.formData))
      paramsData.forEach(item => {
        if (item.stdcombiList.length === 0) {
          if (item.jjzsList.length !== 0 || item.occdisesList.length !== 0 || item.askitemsList.length !== 0 || item.exmitmwake.wakeInfo !== '') {
            const index = this.workStateList.findIndex(it => it.key === item.wrkstaCode)
            this.workStateList[index].disabled = true
            this.$forceUpdate()
          }
        }

        if (item.wrkstaCode == CodeEnum.WORK_DURING.key) {
          if (item.mainstdMeasuresExpList.length > 0) {
            let arr = []
            item.mainstdMeasuresExpList.forEach(it => {
              let obj = this.codeList.find(i => i.codeNo == it)
              arr.push({
                measuresName: obj.codeName,
                measuresCode: obj.codeNo
              })
            })
            item.mainstdMeasuresExpList = [...arr]
          }
        }
      })
      if (this.workStateList.findIndex(it => it.disabled) !== -1) return this.$msSystem.message('有未完成项!', 'warning')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyMainstd-1',
        {
          badrsn: {
            refBadrsnCode: this.selectStandard?.code ? this.selectStandard.code : '',
            rid: this.badrsn.rid
          },
          mainstdList: paramsData
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'warning')
          this.$msSystem.message(res.mess, 'success')
          this.layoutActionList = [{ name: 'xg', disabled: false }, { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true }, { name: 'bc', disabled: true }, { name: 'gx' }]
          this.isEdit = true
          this.$refs.configSearchIndex.searchValue = ''
          this.getTreeBadrsnList()
        }
      )
    },
    //修改
    eventUpdateClick() {
      if (this.badrsn.ifStdGb && !this.users.ifSuperAdmin) return this.$msSystem.message('该数据关联职业健康相关标准，不能修改！', 'error')
      this.layoutActionList = [{ name: 'xg', disabled: true }, { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false }, { name: 'bc', disabled: false }, { name: 'gx' }]
      this.isEdit = false
    },
    // 选择复制的岗位状态
    async handleCommand(val) {
      this.selectStatus = val
      const currentFormData = this.formData.find(item => item.wrkstaCode === this.tab)
      const selectFormData = this.formData.find(item => item.wrkstaCode === this.selectStatus)
      const str = this.$msSm.md5(
        JSON.stringify({
          wrkstaCode: selectFormData.wrkstaCode,
          exmitmwake: { wakeInfo: '' }, //提醒
          askitemsList: [], //症状
          stdcombiList: [], //检查内容
          jjzsList: [], //职业禁忌症
          occdisesList: [] //疑似职业病
        })
      )
      if (str !== this.$msSm.md5(JSON.stringify(selectFormData))) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('该岗位已有维护,是否覆盖？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
      }

      this.$msSystem.message('复制成功!', 'success')
      selectFormData.exmitmwake.wakeInfo = currentFormData.exmitmwake.wakeInfo
      selectFormData.askitemsList = [...JSON.parse(JSON.stringify(currentFormData.askitemsList))]
      selectFormData.stdcombiList = [...JSON.parse(JSON.stringify(currentFormData.stdcombiList))]
      switch (this.tab) {
        case '1001':
          if (this.selectStatus === '1002') {
            selectFormData.jjzsList = [...currentFormData.jjzsList]
          }
          break
        case '1002':
          if (this.selectStatus !== '1001') {
            selectFormData.occdisesList = [...currentFormData.occdisesList]
          } else {
            selectFormData.jjzsList = [...currentFormData.jjzsList]
          }
          break
        default:
          if (this.selectStatus !== '1001') {
            selectFormData.occdisesList = [...currentFormData.occdisesList]
          }
      }
    },
    //选择复制的危害因素
    eventStdcombiConfirm(selectData) {
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyBadrsnMain-1',
        {
          badrsnMainList: [...selectData]
        },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'warning')
          this.$msSystem.message(res.mess, 'success')
        }
      )
    },
    eventStdcombiConfirmOne(selectData) {
      this.stdcombiSelectList = selectData
      this.$msSystem.postJson(
        this.api + '/npe/copyMainstd-1',
        {
          badrsn: {
            rid: this.badrsn.rid
          },
          badrsnIdList: this.stdcombiSelectList.map(item => item.rid)
        },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'warning')
          this.$msSystem.message(res.mess, 'success')
          this.getTreeBadrsnList()
        }
      )
    },
    //撤销
    eventBack() {
      const obj = { ...this.badrsn }
      this.badrsn = {}
      this.badrsn = { ...obj }
    },
    //右键菜单点击
    menuClick(index, node) {
      this.faterNode = {}
      this.findFaterNode(node)
      switch (index) {
        case 0:
          this.$refs.hazardFactorsIndex.dialogVisible = true
          this.$refs.hazardFactorsIndex.msForm.upBadrsnCode = this.faterNode.data.badrsnCode
          break
        case 1:
          this.$refs.hazardFactorsIndex.msForm = JSON.parse(
            JSON.stringify({
              upBadrsnCode: this.faterNode.data.badrsnCode,
              badrsnType: this.faterNode.data.badrsnType,
              cas: node.data.cas ? node.data.cas : '',
              badrsnName: node.data.badrsnName,
              num: node.data.num,
              ifEnable: node.data.ifEnable,
              ifStd: node.data.ifStd,
              ifStdGb: node.data.ifStdGb,
              define: node.data?.define || '',
              healthHarm: node.data?.healthHarm || '',
              rmk: node.data?.rmk || '',
              pyxName: node.data.pyxName,
              rid: node.data.rid,
              badrsnCode: node.data?.badrsnCode || ''
            })
          )
          this.$refs.hazardFactorsIndex.dialogVisible = true
          break
        case 2:
          // 删除危害因素
          this.$msSystem
            .windowTop()
            .vm.$confirm('请确认是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              // 删除
              const rid = node?.data?.rid
              if (!rid) return
              this.deletHzarads(rid)
            })
            .catch(() => {})
          break
      }
    },
    // 删除危害因素
    deletHzarads(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/npe/deleteBadrsn-1', { rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
        this.badrsn = {}
        this.getTreeBadrsnList()
      })
    },
    //当前选中危害因素的父类
    findFaterNode(node) {
      if (node.level === 1) {
        this.faterNode = node
      } else {
        this.faterNode = node.parent
      }
    },
    //重新刷新
    reload(obj) {
      this.badrsn = Object.assign(this.badrsn, obj)
      this.badrsn.name = obj.badrsnName
      this.badrsn.ifFinish = this.ifFinish
      this.getTreeBadrsnList()
    },
    eventComplexConfirm() {
      const arr = this.$refs.complexRef.getCheckDataList()
      if (arr.length > 0) {
        this.selectStandard = arr[0]
      } else {
        this.selectStandard = {}
      }
    },
    eventExit() {
      if (this.sourceForm === this.$msSm.md5(JSON.stringify(this.formData))) {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      } else {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-maintenance-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    &-aside {
      display: flex;
      flex-direction: column;
      /deep/.config-search-index {
        background: transparent;
      }
      /deep/ .el-tree {
        background: transparent;
      }
      .tip-box {
        display: flex;
        align-items: center;
        height: 100%;
        font-size: 10px;
        > div {
          display: flex;
          align-items: center;
          height: 100%;
        }
        .tip {
          width: 8px;
          height: 8px;
          margin-right: 3px;
        }
      }
    }
    &-content {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      .content-tip {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        width: 100%;
        height: 45px;
        padding: 0 12px;
        font-size: 12px;
        line-height: 45px;
        border-bottom: 1px solid #c6cfde;
        .badrsn-name {
          display: inline-block;
          max-width: 55%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .badrsn {
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-weight: 500;
          color: #22548c;
        }
      }
      .wrksta-box {
        &-tab {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          overflow-x: auto;
          background: linear-gradient(180deg, #fff, #f2f7f9);
          box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
          &-left {
            display: flex;
            flex-shrink: 0;
            &-li {
              position: relative;
              height: 30px;
              padding: 0 10px;
              font-size: 12px;
              line-height: 30px;
              text-align: center;
              cursor: pointer;
              background: #eef2f7;
              border-right: 1px solid #c6cfde;
              border-bottom: 1px solid #c6cfde;
              .iconfont {
                position: absolute;
                top: -7px;
                right: 2px;
                font-size: 14px;
                color: #fe4066;
              }
            }
            .active {
              font-weight: 600;
              color: #3953b3;
              background: linear-gradient(180deg, #fff, #f2f7f9);
            }
          }
          &-right {
            display: flex;
            flex-shrink: 0;
            align-items: center;
            height: 30px;
            padding-right: 12px;
            padding-bottom: 2px;
            padding-left: 12px;
          }
        }
      }
      .content-wrap {
        flex: 1;
        height: 0;
      }
    }
    /deep/.ms-button-operation-split-32 {
      button {
        height: 24px !important;
      }
    }
    /deep/.ms-button-operation-32 {
      height: 24px !important;
    }
  }
}
</style>
