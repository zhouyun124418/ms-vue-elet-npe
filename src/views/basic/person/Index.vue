<template>
  <div class="basic-person-index">
    <!-- 工具栏 -->
    <div class="basic-person-index-toolbar">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @xg="update" @bc="save" @sc="deleteNode" @tjks="add(0)" @tjyh="add(1)" @quxiao="cancel" @dc="eventExport" @czmm="resetPwd" @yhjs="unLockUser"></action-index>
    </div>
    <div class="basic-person-index-main">
      <!-- 左侧树 -->
      <div class="basic-person-index-main-aside">
        <config-search-index :only-key="onlyKey" :default-props="defaultProps" @eventSelectChange="selectChange" ref="configSearchIndex" :show-switch="showSwitch"></config-search-index>
      </div>
      <div class="basic-person-index-main-content">
        <!-- 人员页面 -->
        <person-edit ref="personEditRef" v-show="selectNode.level === 3 && !routerLoading" :is-edit="isEdit" @getScoureData="getScoureData" @reload="eventReload"></person-edit>
        <!-- 科室页面 -->
        <department-edit :is-edit="isEdit" ref="departmentEditRef" v-show="(selectNode.level === 2 || !selectNode.level) && !routerLoading" @reload="eventReload" @getScoureData="getScoureData"></department-edit>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import ConfigSearchIndex from '@/components/layout/config/search/Index.vue'
import PersonEdit from '@/views/basic/person/components/PersonEdit'
import DepartmentEdit from '@/views/basic/person/components/DepartmentEdit'
export default {
  name: 'BasicPersonIndex',
  components: {
    ConfigSearchIndex,
    PersonEdit,
    DepartmentEdit
  },
  data() {
    return {
      menuCode: 'e615d2700bd3cafa',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'tjks', disabled: false },
        { name: 'tjyh', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
      ],
      defaultProps: {
        children: 'adminDeptList',
        label: 'deptName'
      },
      onlyKey: 'uid',
      selectNode: {}, //树选中的节点
      currentNode: {}, //返回选中节点的tree节点
      isEdit: true, //是不可编辑状态
      sourceData: '',
      flag: true, //判断是否是空数据
      showSwitch: true,
      ifOut: false // 判断是否外出
    }
  },
  async mounted() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    window['eventTabsWillRemove'] = this.eventExit
    this.getTreeDepartmentList()
  },
  watch: {
    selectNode: {
      handler(newVal) {
        if (newVal.level === 3) {
          this.operateType = 1 //用于辨别修改时候保存得类型
          if (this.selectNode.rid) {
            this.layoutActionList.forEach(item => {
              if (item.name == 'czmm' || item.name == 'yhjs') {
                item.disabled = false
              }
            })
          }

          //行政科室人员详情
          this.$refs.personEditRef.getPersonInfo(newVal)
        } else {
          this.operateType = 0
          //行政科室详情
          this.$refs.departmentEditRef.getDepartmentInfo(JSON.parse(JSON.stringify(newVal)))
        }
      },
      deep: true
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    //重置密码
    resetPwd() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(
        this.api + '/npe/resetUserPwd-1',
        {
          userNo: this.selectNode.userNo,
          userUid: this.selectNode.uid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message('重置成功', 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },

    //用户解锁
    unLockUser() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(
        this.api + '/npe/userStatusUnLock-1',
        {
          userNo: this.selectNode.userNo,
          userUid: this.selectNode.uid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message('解锁成功', 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },

    // 判断是添加科室还是项目
    async add(type) {
      const open = this.getFlage()
      if (!open && !this.flag && !this.isEdit) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前维护信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
      }
      this.operateType = type
      this.layoutActionList = [
        { name: 'tjks', disabled: true },
        { name: 'tjyh', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: false },
        { name: 'bc', disabled: false },
        { name: 'sc', disabled: true },
        { name: 'dc', disabled: true },
        { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
      ]
      this.isEdit = false
      // 获取左侧树当前选中的节点
      const currentNode = this.$refs.configSearchIndex.getCurrentNode()
      //如果当前没有节点选中，则新建科室，默认添加到都一个机构下面
      if (!currentNode) {
        //新建科室
        const appendNode = {
          deptName: '新建科室',
          level: 2,
          uid: '0000',
          ifEnable: true,
          unitUid: ''
        }
        appendNode.unitUid = this.adminDeptList[0].uid
        const parentNode = this.$refs.configSearchIndex.getNode(this.adminDeptList[0])
        this.$refs.configSearchIndex.appendChildNode(parentNode, appendNode)
        this.selectNode = appendNode
      } else {
        // if (currentNode.level !== 1) {
        this.currentNode = currentNode
        // }
        const level = this.currentNode.level
        if (!type) {
          //新建科室
          const appendNode = {
            deptName: '新建科室',
            level: 2,
            uid: '0000',
            ifEnable: true,
            unitUid: ''
          }
          if (level === 2) {
            // 当前节点为科室
            const parentNode = this.currentNode.parent
            appendNode.unitUid = parentNode.data.uid
            //添加节点
            this.$refs.configSearchIndex.appendChildNode(parentNode, appendNode)
          }
          if (level === 3) {
            // 当前节点为项目
            const parentNode = this.currentNode.parent.parent
            appendNode.unitUid = parentNode.data.uid
            //添加节点
            this.$refs.configSearchIndex.appendChildNode(parentNode, appendNode)
          }
          this.oldSelectNode = this.selectNode
          this.selectNode = appendNode
        } else {
          //新建用户
          const appendNode = {
            deptName: '新建用户',
            level: 3,
            uid: '0000',
            ifEnable: true,
            organUid: '', //科室id
            fkByUnitId: '' //机构id
          }
          if (level === 2) {
            this.$refs.configSearchIndex.appendChildNode(this.currentNode, appendNode)
            appendNode.fkByUnitId = this.currentNode.data.unitUid
            appendNode.organUid = this.currentNode.data.uid
          }
          if (level === 3) {
            const parentNode = this.currentNode.parent
            this.$refs.configSearchIndex.appendChildNode(parentNode, appendNode)
            appendNode.organUid = parentNode.data.uid
            appendNode.fkByUnitId = parentNode.data.unitUid
          }
          this.oldSelectNode = this.selectNode
          this.selectNode = appendNode
        }
      }
    },

    //  获取科室人员
    getTreeDepartmentList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getAdminDeptList-1', {}, true, true, result => {
        this.$store.commit('ROUTER_LOADING', false)
        if (result.type !== '00') {
          return this.$msSystem.message(result.mess, 'error')
        }
        this.adminDeptList = result.adminDeptList
        this.$refs.configSearchIndex.setDataList(result.adminDeptList)
        if (result.adminDeptList.length > 0) {
          //修改选中
          if (Object.keys(this.selectNode).length > 0) {
            this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
          } else {
            this.$nextTick(() => {
              //判断是否是空数据
              for (let index = 0; index < result.adminDeptList.length; index++) {
                if (result.adminDeptList[index].adminDeptList && result.adminDeptList[index].adminDeptList.length > 0) {
                  const arr = result.adminDeptList[index].adminDeptList
                  if (!this.showSwitch) {
                    this.$refs.configSearchIndex.setCurrentNode(arr[0].uid)
                    this.selectChange(arr[0])
                    return
                  }
                  for (let i = 0; i < arr.length; i++) {
                    if (arr[i].ifEnable) {
                      this.flag = false
                      this.$refs.configSearchIndex.setCurrentNode(arr[i].uid)
                      this.selectChange(arr[i])
                      return
                    }
                  }
                }
              }
              //一条数据都没有
              if (this.flag) {
                this.layoutActionList = [
                  { name: 'tjks', disabled: false },
                  { name: 'tjyh', disabled: true },
                  { name: 'xg', disabled: true },
                  { name: 'quxiao', disabled: true },
                  { name: 'bc', disabled: true },
                  { name: 'sc', disabled: true },
                  { name: 'dc', disabled: true },
                  { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
                  { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
                ]
                if (this.ifOut) {
                  // 外出体检禁用 新增、修改、取消、保存、删除按钮
                  Tools.disabledLayoutActionBtn(this.layoutActionList)
                }
              }
            })
          }
        }
      })
    },
    // 选择节点
    selectChange(node) {
      if (node.uid === this.selectNode.uid) {
        return
      }
      if (node.level === 1) {
        return this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
      }
      if (!this.isEdit) {
        const flage = this.getFlage()
        // 当编辑状态下没有改变内容的时候，直接越过不报提示框
        if (flage) {
          //新增不填数据直接跳过
          this.$refs.configSearchIndex.searchValue = ''
          if (this.selectNode.uid === '0000') {
            // 移除节点
            this.$refs.configSearchIndex.remove(this.selectNode)
            this.$nextTick(() => {
              this.$refs.configSearchIndex.setCurrentNode(node.uid)
            })
          }
          this.selectNode = node
          this.layoutActionList = [
            { name: 'tjks', disabled: false },
            { name: 'tjyh', disabled: false },
            { name: 'xg', disabled: false },
            { name: 'quxiao', disabled: true },
            { name: 'bc', disabled: true },
            { name: 'sc', disabled: false },
            { name: 'dc', disabled: false },
            { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
            { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
          ]
          if (this.ifOut) {
            // 外出体检禁用 新增、修改、取消、保存、删除按钮
            Tools.disabledLayoutActionBtn(this.layoutActionList)
          }

          this.isEdit = true
        } else {
          this.$msSystem
            .windowTop()
            .vm.$confirm('当前维护信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              this.$refs.configSearchIndex.searchValue = ''
              if (this.selectNode.uid === '0000') {
                // 移除节点
                this.$refs.configSearchIndex.remove(this.selectNode)
                this.$refs.configSearchIndex.setCurrentNode(node.uid)
              }
              this.selectNode = node
              this.layoutActionList = [
                { name: 'tjks', disabled: false },
                { name: 'tjyh', disabled: false },
                { name: 'xg', disabled: false },
                { name: 'quxiao', disabled: true },
                { name: 'bc', disabled: true },
                { name: 'sc', disabled: false },
                { name: 'dc', disabled: false },
                { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
                { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
              ]
              this.isEdit = true
            })
            .catch(() => {
              this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
            })
        }
        return
      }
      this.selectNode = node
      this.layoutActionList = [
        { name: 'tjks', disabled: false },
        { name: 'tjyh', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
      ]
      if (this.ifOut) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        Tools.disabledLayoutActionBtn(this.layoutActionList)
      }
      this.isEdit = true
    },
    //判断页面是否改变数据
    getFlage() {
      let str = ''
      if (this.selectNode.level === 2 || !this.selectNode.level) {
        str = this.$msSm.md5(JSON.stringify(this.$refs.departmentEditRef.msForm))
      } else {
        str = this.$msSm.md5(JSON.stringify(this.$refs.personEditRef.msForm))
      }
      return this.$msSm.md5(JSON.stringify(this.sourceData)) === str
    },
    //修改
    update() {
      this.layoutActionList = [
        { name: 'tjks', disabled: false },
        { name: 'tjyh', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: false },
        { name: 'bc', disabled: false },
        { name: 'sc', disabled: true },
        { name: 'dc', disabled: false },
        { name: 'czmm', disabled: this.selectNode.level === 3 ? false : true, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: this.selectNode.level === 3 ? false : true, btncode: '8c517b81f66a4845' }
      ]

      this.isEdit = false
    },
    // 保存
    save() {
      if (!this.operateType) {
        //科室
        this.$refs.departmentEditRef.saveInfo()
      } else {
        //人员
        this.$refs.personEditRef.saveInfo()
      }
    },
    //取消
    cancel() {
      this.layoutActionList = [
        { name: 'tjks', disabled: false },
        { name: 'tjyh', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'czmm', disabled: true, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: true, btncode: '8c517b81f66a4845' }
      ]

      if (this.selectNode.uid === '0000') {
        this.selectChange(this.oldSelectNode)
        return
      }
      this.isEdit = true
      const obj = { ...this.selectNode }
      this.selectNode = { ...obj }
      this.selectChange(this.selectNode)
    },
    eventReload(newObj) {
      this.layoutActionList = [
        { name: 'tjks', disabled: false },
        { name: 'tjyh', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'czmm', disabled: newObj.deptName ? true : false, btncode: '8273578f326a685e' },
        { name: 'yhjs', disabled: newObj.deptName ? true : false, btncode: '8c517b81f66a4845' }
      ]
      this.isEdit = true
      if (this.selectNode.uid === '0000') {
        if (!this.operateType) {
          newObj.level = 2
        } else {
          newObj.level = 3
        }
        this.selectNode = newObj
      }
      this.$refs.configSearchIndex.searchValue = ''
      this.$refs.configSearchIndex.setDataList([])
      this.getTreeDepartmentList()
    },
    //删除节点
    async deleteNode() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该' + (this.selectNode.level === 3 ? '人员' : '科室') + '吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') {
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      let api = ''
      if (this.selectNode.level === 2 || !this.selectNode.level) {
        api = this.api + '/npe/deleteAdminDept-1'
        this.$msSystem.post(
          api,
          {
            rid: this.selectNode.rid
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.$msSystem.message(res.mess, 'success')
            this.selectNode = {}
            this.getTreeDepartmentList()
          }
        )
      } else {
        this.$store.commit('ROUTER_LOADING', true)
        api = this.api + '/npe/deleteBusinessUser-1'
        this.$msSystem.get(
          api,
          {
            userUid: this.selectNode.uid
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.$msSystem.message(res.mess, 'success')
            this.selectNode = {}
            this.getTreeDepartmentList()
          }
        )
      }
    },
    //用于判断是否有做出修改数据行为
    getScoureData(data) {
      this.sourceData = data
    },
    eventExport() {
      this.$msSystem.postJson(
        this.api + '/npe/generateDeptUserExportUid-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`人员清单${time}.xls`, this.api + '/npe/getDeptUserExportExcel-0?uid=' + data.uid)
          }
        },
        this.onError
      )
    },
    eventExit() {
      if (!this.isEdit && !this.getFlage()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-person-index {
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
      position: relative;
      flex: 1;
      width: 0;
    }
  }
}
</style>
