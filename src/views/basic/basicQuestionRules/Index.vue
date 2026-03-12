<template>
  <div class="basic-questionnaire-index">
    <!-- 工具栏 -->
    <div class="basic-questionnaire-index-toolbar">
      <action-index :layoutActionList="layoutActionList" @xz="add" @xg="edit" @quxiao="undoMaubtebabce" @bc="save" @sc="deleteMautebabce" :layoutList="[2]" @eventExit="eventExit"></action-index>
    </div>
    <div class="basic-questionnaire-index-main">
      <!-- 左侧树 -->
      <div class="basic-questionnaire-index-main-aside">
        <config-search-index only-key="rid" :default-props="defaultProps" @eventSelectChange="selectChange" @switchChange="switchChange" ref="configSearch" :show-switch="true"></config-search-index>
      </div>
      <div class="basic-questionnaire-index-main-content">
        <empty-index v-if="!questionsRulesForm.rid && !isAdd" style="margin-top: 50px !important" :type="2"></empty-index>
        <template v-else>
          <ms-tab-more ref="msTabs" style="line-height: 30px" :key="keyIndex" :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
          <!-- 规则维护 -->
          <maubtebabce-rules-index ref="maubtebabceRulesRef" v-show="activeIndex === 0" :isEdit="isEdit"></maubtebabce-rules-index>
          <!-- 危害因素维护 -->
          <maubtebabce-hazards-index ref="maubtebabceHazardsRef" v-show="activeIndex === 1" :isEdit="isEdit" @save="save"></maubtebabce-hazards-index>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import MaubtebabceHazardsIndex from './components/MaintenanceHazards'
import MaubtebabceRulesIndex from './components/MaintenanceRules'
export default {
  name: 'BasicQuestionRules',
  components: { MaubtebabceHazardsIndex, MaubtebabceRulesIndex },
  data() {
    return {
      menuCode: '4969106d6313d642',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: false }
      ],
      defaultProps: {
        children: [],
        label: 'sicksiftRuleName'
      },
      isAdd: false,
      isEdit: true,
      keyIndex: 1,
      rulesInfo: {},
      rulesBackInfo: {},
      originalForm: {},
      questionsRulesForm: {
        rid: '',
        num: '',
        sicksiftRuleName: '',
        sicksiftRuleCode: '',
        priorityLevel: 2,
        sex: '',
        ageStart: '',
        ageEnd: '',
        ifAgHazard: '',
        maritalStatus: '',
        ifEnable: true,
        sicknesIdList: [], // 关联疾病id集合
        hisSicknesIdList: [], // 历史疾病id集合
        bhkitmIdList: [], // 历史项目id集合
        sicksiftBhkcombiExpList: [], // 关联项目组合
        questionnaireList: [] // 问卷列表
      },
      switchFlag: false,
      activeIndex: 0,
      contentList: ['规则维护', '危害因素维护'],
      treeData: []
    }
  },
  watch: {
    // 新增
    isAdd(newValue) {
      this.layoutActionList.map(e => {
        if (['xz', 'xg', 'sc'].includes(e.name)) {
          e.disabled = newValue
        } else if (['quxiao', 'bc'].includes(e.name)) {
          e.disabled = !newValue ? true : false
        }
      })
    },
    // 修改
    isEdit(newValue) {
      // 修改按钮禁用/取消
      this.layoutActionList.map(e => {
        if (['xz', 'xg', 'sc'].includes(e.name)) {
          e.disabled = !newValue ? true : false
        } else if (['quxiao', 'bc'].includes(e.name)) {
          e.disabled = newValue
        }
      })
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {
    this.getSicksiftRuleList()
  },
  mounted() {
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  methods: {
    // 初始化菜单按钮
    initLayoutActionList() {
      this.layoutActionList.map(e => {
        if (e.name === 'xz') {
          e.disabled = false
        } else {
          e.disabled = true
        }
      })
    },
    // 获取疾病筛查规则维护列表
    getSicksiftRuleList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdTjSicksiftRuleList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.isAdd = false
            this.treeData = data.tdTjSicksiftRuleList || []
            // 设置左侧列表数据
            this.hanlderLeftTree()
          } else {
            this.isAdd = false
            this.treeData = []
            this.isEdit = false
            this.initLayoutActionList()
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },
    // 获取右侧-疾病筛查规则维护详情
    getSicksiftRuleInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdTjSicksiftRule-1',
        { rid: this.rulesInfo.rid },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.originalForm = JSON.parse(JSON.stringify(data.tdTjSicksiftRule || {}))
            this.questionsRulesForm = Object.assign(this.questionsRulesForm, data.tdTjSicksiftRule)
            this.activeIndex = 0
            this.keyIndex++
            this.$nextTick(() => {
              this.$refs.maubtebabceRulesRef && this.$refs.maubtebabceRulesRef.setShow(this.questionsRulesForm)
              this.$refs.maubtebabceHazardsRef && this.$refs.maubtebabceHazardsRef.setShow(this.questionsRulesForm)
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },
    eventActive(idx) {
      if (this.activeIndex == idx) return
      this.activeIndex = idx
      // this.$nextTick(() => {
      //   if (idx == 0) return this.$refs.maubtebabceRulesRef && this.$refs.maubtebabceRulesRef.setShow(this.questionsRulesForm)
      //   if (idx == 1) return this.$refs.maubtebabceHazardsRef && this.$refs.maubtebabceHazardsRef.setShow(this.questionsRulesForm)
      // })
    },

    // 新增
    add() {
      if (!this.isEdit && !this.compareParameterConfig()) return this.bouncedPromptInfo(null, 3)
      // 新增模板
      this.addConfigInfo()
    },
    // 修改
    edit() {
      this.isEdit = false
    },
    // 取消修改
    undoMaubtebabce() {
      const data = this.isAdd ? this.rulesBackInfo : this.rulesInfo
      // 刷新页面
      this.switchSetData(data)
    },
    // 保存
    save(flag) {
      if (this.routerLoading) return
      this.$msSystem.throttle(() => {
        // 优化校验提示
        if (this.activeIndex == 1 && !this.$refs.maubtebabceRulesRef.submitValidate()) return this.$msSystem.message('请确认筛查规则的基本信息是否漏填！', 'error')
        // 规则维护必填验证 | 问卷必填校验
        if (!this.$refs.maubtebabceRulesRef.submitValidate() || !this.$refs.maubtebabceHazardsRef.submitValidate()) return
        // 处理提交数据
        const data = this.handlerSubmitData(flag)
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/que/addOrModifyTdTjSicksiftRule-1',
          data,
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type == '00') {
              this.$msSystem.message(res.mess, 'success')
              // 刷新列表
              this.getSicksiftRuleList()
              // 关闭问卷弹框
              this.$refs.maubtebabceHazardsRef.close()
            } else {
              this.$msSystem.message(res.mess, 'error')
            }
          },
          this.error
        )
      }, 2000)
    },
    // 删除
    async deleteMautebabce() {
      if (!this.rulesInfo.rid) return
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除？', '信息提示', {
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
        .catch(err => err)
      if (res !== 'confirm') return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/que/deleteTdTjSicksiftRule-1',
        { rid: this.rulesInfo.rid },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.$msSystem.message(data.mess, 'success')
            this.rulesInfo = {}
            this.rulesBackInfo = {}
            this.initForm()
            // 更新列表
            this.getSicksiftRuleList()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.error
      )
    },
    // 新增模板
    addConfigInfo() {
      this.isAdd = true
      this.isEdit = false
      // 按钮初始化
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
      // 初始化form
      this.initForm()
      // 保存新增之前的数据
      this.rulesBackInfo = Object.assign({}, this.rulesInfo)
      // 获取疾病筛查规则维护最新序号
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getMaxRuleNum-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.questionsRulesForm.num = data.maxNum
            this.activeIndex = 0
            this.keyIndex++
            this.$nextTick(() => {
              this.$refs.maubtebabceRulesRef && this.$refs.maubtebabceRulesRef.setShow(this.questionsRulesForm)
            })
            // 左侧模板数据添加“新增模板”
            this.addLeftTreeData()
          }
        },
        this.error
      )
    },
    // 左侧模板数据新增“新增模板”
    addLeftTreeData() {
      const obj = {
        sicksiftRuleName: '新增筛查规则维护',
        rid: '0000',
        pyxName: '',
        ifEnable: true,
        children: []
      }
      this.treeData.unshift(obj)
      this.$nextTick(() => {
        // 设置左侧列表数据
        this.$refs.configSearch.setDataList(this.treeData)
        // 设置被选中的数据
        this.$refs.configSearch.setCurrentNode(obj.rid)
        this.rulesInfo = JSON.parse(JSON.stringify(obj))
      })
    },
    selectChange(data, flag = false) {
      // if (this.rulesInfo?.sicksiftRuleName === data.sicksiftRuleName) return
      // 弹框提示 保存当前结论模板信息
      if (!this.isEdit && !flag && !this.compareParameterConfig()) return this.bouncedPromptInfo(data, 1)
      // 赋值
      this.switchSetData(data)
    },
    // 左侧仪器停用项目
    switchChange(flag) {
      this.switchFlag = flag
      // 赋值
      this.hanlderLeftTree()
    },
    // 左侧模板切换赋值
    switchSetData(data) {
      if (JSON.stringify(data) === '{}') {
        // 初始化form
        this.initForm()
        // 清除校验
        if (this.isAdd) {
          this.treeData.splice(0, 1)
          this.hanlderLeftTree()
        }
        return
      }
      // 确认删除新增模板信息
      if (this.isAdd && data.rid) {
        this.treeData.splice(0, 1)
        // 设置数选中
        this.$nextTick(() => {
          this.$refs.configSearch.setDataList(this.treeData)
          if (data.rid !== '0000') this.$refs.configSearch.setCurrentNode(data.rid)
        })
      }
      this.isAdd = false
      this.isEdit = true
      this.rulesInfo = JSON.parse(JSON.stringify(data))
      this.$refs.maubtebabceHazardsRef && this.$refs.maubtebabceHazardsRef.setClear()
      // 获取右侧模板数据详情
      this.getSicksiftRuleInfo()
    },
    // 处理提交数据
    handlerSubmitData(flag) {
      const rulesDataForm = this.$refs.maubtebabceRulesRef.getData()
      const hazardsData = this.$refs.maubtebabceHazardsRef.getData(flag)
      const data = {
        rid: rulesDataForm.rid,
        num: rulesDataForm.num,
        sicksiftRuleName: rulesDataForm.sicksiftRuleName,
        sicksiftRuleCode: rulesDataForm.sicksiftRuleCode,
        priorityLevel: rulesDataForm.priorityLevel,
        sex: rulesDataForm.sex,
        ageStart: rulesDataForm.ageStart,
        ageEnd: rulesDataForm.ageEnd,
        ifAgHazard: rulesDataForm.ifAgHazard,
        maritalStatus: rulesDataForm.maritalStatus,
        ifEnable: rulesDataForm.ifEnable,
        sicknesIdList: rulesDataForm.sicknesIdList || [],
        sicksiftBhkcombiExpList: this.handlerBhkcombList(rulesDataForm.sicksiftBhkcombiExpList || []),
        hisSicknesIdList: hazardsData.hisSicknesIdList || [],
        bhkitmIdList: hazardsData.bhkitmIdList || [],
        questionnaireList: hazardsData.questionnaireList || []
      }
      return data
    },
    // 处理关联项目组合提交数据
    handlerBhkcombList(arr) {
      if (!arr.length) return []
      const newArr = []
      arr.map(e => {
        newArr.push({
          bhkcombiType: e.bhkcombiType,
          fkByBhkitmcombiId: {
            rid: e.fkByBhkitmcombiId?.rid || e.rid
          }
        })
      })
      return newArr
    },
    // 设置左侧列表数据展示
    hanlderLeftTree() {
      // 设置数组件页面渲染数据
      this.$nextTick(() => {
        this.$refs.configSearch && this.$refs.configSearch.setDataList(this.treeData)
      })
      const rid = this.rulesInfo && this.rulesInfo.sicksiftRuleName && this.rulesInfo.sicksiftRuleName.includes('新增') ? this.questionsRulesForm.rid : this.rulesInfo && this.rulesInfo.rid ? this.rulesInfo.rid : null
      if (!rid || !this.questionsRulesForm.ifEnable) {
        // 默认展示第一个(过滤掉停用的)
        let index = null
        if (this.treeData && this.treeData.length) {
          if (!this.switchFlag) {
            // 不包括停用
            index = this.treeData.findIndex(e => e.ifEnable)
          } else {
            // 包含停用
            index = this.treeData.findIndex(e => e.rid)
          }
        }
        // 没有要展示的
        if (index === -1 || index === null) {
          this.$refs.configSearch.setCurrentNode('')
          this.initForm()
          this.rulesInfo = {}
          this.rulesBackInfo = {}
          this.isAdd = false
          this.isEdit = true
          // 菜单栏按钮控制
          this.initLayoutActionList()
          return
        }
        this.handlerLeftShow(index)
      } else {
        let index = null
        if (this.rulesInfo && this.rulesInfo.sicksiftRuleName && this.rulesInfo.sicksiftRuleName.includes('新增')) {
          index = this.treeData.findIndex(e => e.sicksiftRuleName == this.questionsRulesForm.sicksiftRuleName)
        } else {
          index = this.treeData.findIndex(e => e.rid == this.rulesInfo.rid)
        }
        if (index === -1) return
        this.handlerLeftShow(index)
      }
    },
    // 左侧列表选中展示
    handlerLeftShow(index) {
      this.$nextTick(() => {
        this.$refs.configSearch && this.$refs.configSearch.setCurrentNode(this.treeData[index].rid)
        const data = Object.assign({}, this.treeData[index])
        this.selectChange(data, true)
        this.isEdit = true
      })
    },
    // 弹框提示
    bouncedPromptInfo(data, index) {
      const message = index === 1 ? '当前筛查规则维护未保存，请确认是否切换？' : index === 2 ? '当前筛查规则维护未保存，请确认是否取消？' : index === 3 ? '当前有尚未保存的筛查规则信息，确认新增吗？' : index === 4 ? '请确认是否退出？' : ''
      this.$msSystem
        .windowTop()
        .vm.$confirm(`${message}`, '信息提示', {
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
          // 确认切换赋值
          if (index === 1) return this.switchSetData(data)
          // 确认新增模板信息
          if (index === 3) return this.addConfigInfo()
          // 退出当前模块
          if (index === 4) return this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
        })
        .catch(() => {
          if (index === 1) return this.$refs.configSearch.setCurrentNode(this.questionsRulesForm.rid)
        })
    },
    initForm() {
      this.questionsRulesForm = {
        rid: '',
        num: '',
        sicksiftRuleName: '',
        sicksiftRuleCode: '',
        priorityLevel: 2,
        sex: '',
        ageStart: '',
        ageEnd: '',
        ifAgHazard: '',
        maritalStatus: '',
        ifEnable: true,
        sicknesIdList: [],
        hisSicknesIdList: [],
        bhkitmIdList: [],
        sicksiftBhkcombiExpList: [],
        questionnaireList: []
      }
      // 规则维护、危害因素维护 数据初始化
      this.$refs.maubtebabceRulesRef && this.$refs.maubtebabceRulesRef.setClear()
      this.$refs.maubtebabceHazardsRef && this.$refs.maubtebabceHazardsRef.setClear()
    },
    // 判断当前模板结论和左侧模板结论是否一致
    compareParameterConfig() {
      const rulesDataForm = this.$refs.maubtebabceRulesRef.getData()
      const hazardsData = this.$refs.maubtebabceHazardsRef.getData()
      // 原先的
      const obj1 = {
        rid: rulesDataForm.rid || '',
        num: rulesDataForm.num || '',
        sicksiftRuleName: rulesDataForm.sicksiftRuleName || '',
        sicksiftRuleCode: rulesDataForm.sicksiftRuleCode || '',
        priorityLevel: rulesDataForm.priorityLevel || '',
        sex: rulesDataForm.sex || '',
        ageStart: rulesDataForm.ageStart || '',
        ageEnd: rulesDataForm.ageEnd || '',
        ifAgHazard: rulesDataForm.ifAgHazard || '',
        maritalStatus: rulesDataForm.maritalStatus || '',
        ifEnable: rulesDataForm.ifEnable || '',
        sicknesIdList: rulesDataForm.sicknesIdList || [],
        hisSicknesIdList: hazardsData.hisSicknesIdList || [],
        bhkitmIdList: hazardsData.bhkitmIdList || [],
        sicksiftBhkcombiExpList: this.handlerBhkcombList(rulesDataForm.sicksiftBhkcombiExpList || []),
        questionnaireList: hazardsData.questionnaireList || []
      }
      // 修改后的
      const obj2 = {
        rid: this.originalForm?.rid || '',
        num: this.originalForm?.num || '',
        sicksiftRuleName: this.originalForm?.sicksiftRuleName || '',
        sicksiftRuleCode: this.originalForm?.sicksiftRuleCode || '',
        priorityLevel: this.originalForm?.priorityLevel || '',
        sex: this.originalForm?.sex || '',
        ageStart: this.originalForm?.ageStart || '',
        ageEnd: this.originalForm?.ageEnd || '',
        ifAgHazard: this.originalForm?.ifAgHazard || '',
        maritalStatus: this.originalForm?.maritalStatus || '',
        ifEnable: this.originalForm?.ifEnable || '',
        sicknesIdList: this.handlerId(this.originalForm?.sicknesList || [], 'fkBySicknesId'), // 关联疾病id集合
        hisSicknesIdList: this.handlerId(this.originalForm?.positindicationList || [], 'fkByPositiveIndicationId'), // 历史疾病id集合
        bhkitmIdList: this.handlerId(this.originalForm?.abnbhkitmList || [], 'fkByHistbhkitmId'), // 历史项目id集合
        sicksiftBhkcombiExpList: this.handlerBhkcombList(this.originalForm?.sicksiftBhkcombiExpList || []), // 关联项目组合
        questionnaireList: this.handlerQustionList(this.originalForm?.sicksiftQuestionnaireList || []) // 问卷列表
      }
      return this.$msSm.md5(JSON.stringify(obj2)) === this.$msSm.md5(JSON.stringify(obj1))
    },
    // 处理关联疾病id集合|历史疾病id集合|历史项目id集合|关联项目集合
    handlerId(arr, valueName) {
      if (!arr.length) return []
      const newArr = []
      arr.map(e => {
        newArr.push(e[valueName]?.rid)
      })
      return newArr
    },
    // 处理问卷列表数据
    handlerQustionList(arr) {
      if (!arr.length) return []
      const newArr = []
      arr.map(e => {
        if (e.subList && e.subList.length) {
          e.subList.map(e1 => {
            newArr.push({
              rid: e.questionnaireId,
              subjectId: e1.subjectId || e1.rid,
              optionIdList: e1.optionIdList || (e1.subList && e1.subList.map(item => item.optionId))
            })
          })
        }
      })
      return newArr
    },
    // 网络连接错误
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    eventExit() {
      // 弹框提示 保存当前结论模板信息
      if (!this.isEdit && !this.compareParameterConfig()) {
        this.bouncedPromptInfo(null, 4)
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.basic-questionnaire-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    position: relative;
    display: flex;
    flex: 1;
    height: 0;
    &-aside {
      width: 260px;
      height: 100%;
      background: transparent;
      .config-search-index {
        background: transparent;
        /deep/ .el-tree {
          background: transparent;
        }
      }
    }
    &-content {
      flex: 1;
      width: 0;
    }
  }
}
</style>
