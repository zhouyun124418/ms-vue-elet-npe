<template>
  <!-- 体检科室以及体检下体检项目维护 -->
  <div class="basic-dept-index">
    <!-- 工具栏 -->
    <div class="basic-dept-index-head">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @tjks="eventAddKeShi" @tjxm="addProject" @bc="eventSaveClick" @xg="eventUpdateClick" @quxiao="quxiao" @eventExit="eventExit" @cx="eventSearch" @fenzu="packet"></action-index>
    </div>
    <div class="basic-dept-index-main">
      <div class="aside" width="260px">
        <!-- 左侧树 -->
        <config-search-index ref="configSearchIndex" @eventSelectChange="selectChange" :show-switch="showSwitch" :is-edit="isEdit"></config-search-index>
      </div>
      <div class="content">
        <div style="width:100%;height:100%" v-show="!routerLoading">
          <!-- 科室页面 -->
          <physical-department-index v-show="!selectType" ref="physicalDepartmentIndexRef" :sex-list="sexList" :coll-type-list="collTypeList" :is-edit="isEdit" @reload="reload" @getSourceData="getSourceData"></physical-department-index>
          <!-- 项目页面 -->
          <physical-project-index v-if="selectType" ref="physicalProjectIndexRef" :is-edit="isEdit" @updateisEdit="updateisEdit"></physical-project-index>
        </div>
      </div>
    </div>
    <!-- 分组管理 -->
    <add-packet-index ref="addPacketRef"></add-packet-index>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import ConfigSearchIndex from './components/search/Index.vue'
import PhysicalDepartmentIndex from '@/views/basic/dept/components/physicaldepartment/Index.vue'
import PhysicalProjectIndex from '@/views/basic/dept/components/physicalproject/Index.vue'
import AddPacketIndex from './components/addPacket/Index'
export default {
  name: 'BasicDeptIndex',
  components: {
    ConfigSearchIndex,
    PhysicalDepartmentIndex,
    PhysicalProjectIndex,
    AddPacketIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '7aae34e502c342cb',
      collTypeList: [],
      sexList: [],
      deptObj: {}, //选中的内容
      selectType: 0,
      isEdit: true,
      layoutActionList: [{ name: 'tjks' }, { name: 'tjxm' }, { name: 'xg' }, { name: 'quxiao' }, { name: 'bc' }, { name: 'fenzu' }],
      treeData: [],
      numList: [],
      showSwitch: true,
      sourceData: '',
      btntype: '',
      ifOut: false
    }
  },
  watch: {
    deptObj: {
      handler(newVal) {
        this.selectType = newVal.children !== undefined && newVal.children !== null ? 0 : 1
        this.isEdit = newVal.uid === '0000' ? false : true //如果是新增节点，则默认可以编辑
        // 外出 && 项目
        const list = this.ifOut && this.selectType === 1 ? ['tjxm', 'xg'] : this.ifOut && this.selectType === 0 ? ['tjxm'] : []
        if (newVal.uid === '0000') {
          //新增控制操作栏
          this.setLayoutActionList(['tjks', 'tjxm', 'xg', ...list])
        } else {
          this.setLayoutActionList(['quxiao', 'bc', ...list])
          //详情控制操作栏
        }
        this.$nextTick(() => {
          if (!this.selectType) {
            this.$refs.physicalDepartmentIndexRef.deptObj = newVal
          }
        })
      },
      deep: true
    }
  },
  async created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_COLL_TYPE.key, this.initCollTypeList)
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_SEX.key, this.initSexList)
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.getTreeDataList()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    eventSearch() {
      this.$refs.configSearchIndex && this.$refs.configSearchIndex.fSearch()
    },
    setLayoutActionList(list) {
      this.layoutActionList.forEach(item => {
        if (list.includes(item.name)) {
          this.$set(item, 'disabled', true)
        } else {
          this.$set(item, 'disabled', false)
        }
      })
    },
    //获取科室树形列表
    getTreeDataList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        const arr = this.addTreeOnlyKey(res.deptList)
        this.treeData = arr
        this.$refs.configSearchIndex.setDataList(res.deptList)
        if (res.deptList.length > 0) {
          this.$nextTick(() => {
            if (Object.keys(this.deptObj).length > 0) {
              this.$refs.configSearchIndex.setCurrentNode(this.deptObj.uid)
            } else {
              for (let i = 0; i < res.deptList.length; i++) {
                if (res.deptList[i].ifEnable) {
                  this.$refs.configSearchIndex.setCurrentNode(res.deptList[i].uid)
                  this.selectChange(res.deptList[i])
                  return
                }
              }
            }
          })
        } else {
          this.$store.commit('ROUTER_LOADING', false)
          this.setLayoutActionList(['tjxm', 'xg', 'quxiao', 'bc'])
        }
      })
    },
    // 添加唯一值
    addTreeOnlyKey(data) {
      for (const i in data) {
        if (!data[i].uid) {
          this.numList.push(data[i].num)
          data[i].uid = this.parentUid + data[i].rid
        } else {
          this.parentUid = data[i].uid
        }
        if (data[i].children) {
          this.addTreeOnlyKey(data[i].children)
        }
      }
      return data
    },
    // 选中科室
    selectChange(data) {
      if (data.children) {
        if (this.deptObj.uid === data.uid) {
          return
        }
        const str = this.$msSm.md5(JSON.stringify(this.$refs.physicalDepartmentIndexRef?.basicDeptForm))
        if (this.btntype == '' && ((this.sourceData && this.sourceData !== str) || (this.$refs.physicalProjectIndexRef?.compareParameterConfig() !== undefined && !this.$refs.physicalProjectIndexRef?.compareParameterConfig()) || this.deptObj.uid == '0000')) {
          this.$msSystem
            .windowTop()
            .vm.$confirm(`${this.selectType == 0 ? '当前科室未保存，请确认是否重新编辑？' : '当前项目未保存，请确认是否重新编辑？'}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              if (this.deptObj.uid === '0000') {
                //刷新页面
                this.treeData.shift()
                this.$refs.configSearchIndex.setDataList(this.treeData)
                this.$nextTick(() => {
                  this.$refs.configSearchIndex.setCurrentNode(data.uid)
                })
              }
              this.deptObj = data
            })
            .catch(() => {
              this.$refs.configSearchIndex.setCurrentNode(this.deptObj.uid)
            })
        } else {
          if (this.btntype == 'quxiao') {
            if (this.deptObj.uid === '0000') {
              //刷新页面
              this.treeData.shift()
              this.$refs.configSearchIndex.setDataList(this.treeData)
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(data.uid)
              })
            } else {
              this.$refs.configSearchIndex.setCurrentNode(this.deptObj.uid)
            }
            this.btntype = ''
          }
          this.oldObj = { ...this.deptObj }
          this.deptObj = { ...data }
        }
      } else {
        if (!this.isEdit) {
          if (this.$refs.physicalProjectIndexRef?.compareParameterConfig() !== undefined && this.$refs.physicalProjectIndexRef?.compareParameterConfig()) {
            if (this.deptObj.uid === '0000') {
              //刷新页面
              this.treeData.shift()
              this.$refs.configSearchIndex.setDataList(this.treeData)
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(data.uid)
              })
            }
            this.deptObj = data
            this.selectType = 1
            this.isEdit = true
            this.setLayoutActionList(['quxiao', 'bc'])
            this.$nextTick(() => {
              this.deptObj = data
              this.oldObj = this.deptObj
              this.$refs.physicalProjectIndexRef.getDataList(data.rid)
              this.$refs.physicalProjectIndexRef.getDeptList(this.treeData, this.numList)
            })
          } else {
            if (this.btntype == 'quxiao') {
              if (this.deptObj.uid === '0000') {
                //刷新页面
                this.treeData.shift()
                this.$refs.configSearchIndex.setDataList(this.treeData)
                this.$nextTick(() => {
                  this.$refs.configSearchIndex.setCurrentNode(data.uid)
                })
              }
              this.deptObj = data
              this.oldObj = this.deptObj
              this.selectType = 1
              this.isEdit = true
              this.setLayoutActionList(['quxiao', 'bc'])
              this.btntype = ''
              this.$nextTick(() => {
                this.deptObj = data
                this.$refs.physicalProjectIndexRef.getDataList(data.rid)
                this.$refs.physicalProjectIndexRef.getDeptList(this.treeData, this.numList)
              })
            } else {
              const str = this.$msSm.md5(JSON.stringify(this.$refs.physicalDepartmentIndexRef?.basicDeptForm))
              if ((this.sourceData && this.sourceData !== str) || !this.$refs.physicalProjectIndexRef?.compareParameterConfig()) {
                this.$msSystem
                  .windowTop()
                  .vm.$confirm(`${this.selectType == 0 ? '当前科室未保存，请确认是否重新编辑？' : '当前项目未保存，请确认是否重新编辑？'}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
                  .then(() => {
                    if (this.deptObj.uid === '0000') {
                      //刷新页面
                      this.treeData.shift()
                      this.$refs.configSearchIndex.setDataList(this.treeData)
                      this.$nextTick(() => {
                        this.$refs.configSearchIndex.setCurrentNode(data.uid)
                      })
                    }
                    this.deptObj = data
                    this.oldObj = this.deptObj
                    this.selectType = 1
                    this.isEdit = true
                    this.setLayoutActionList(['quxiao', 'bc'])
                    this.$nextTick(() => {
                      this.deptObj = data
                      this.$refs.physicalProjectIndexRef.getDataList(data.rid)
                      this.$refs.physicalProjectIndexRef.getDeptList(this.treeData, this.numList)
                    })
                  })
                  .catch(() => {
                    this.$refs.configSearchIndex.setCurrentNode(this.deptObj.uid)
                  })
              }
            }
          }
        } else {
          this.selectType = 1
          this.deptObj = data
          this.oldObj = this.deptObj

          this.$nextTick(() => {
            this.$refs.physicalProjectIndexRef.getDataList(data.rid)
            this.$refs.physicalProjectIndexRef.getDeptList(this.treeData, this.numList)
          })
        }
      }
    },
    //获取采样类型
    initCollTypeList(data) {
      this.collTypeList = data
    },
    //修改
    eventUpdateClick() {
      const list = this.ifOut ? ['tjxm', 'xg'] : ['xg']
      this.setLayoutActionList(list)
      this.isEdit = false
    },
    // 取消
    quxiao() {
      this.btntype = 'quxiao'
      if (this.selectType == 0) {
        if (this.deptObj.uid === '0000') {
          this.treeData.shift()
          this.$refs.configSearchIndex.setDataList(this.treeData)
          this.$nextTick(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.oldObj.uid)
            this.selectChange(this.oldObj)
          })
          const obj = { ...this.oldObj }
          this.deptObj = { ...obj }
          return
        }
        const obj = { ...this.deptObj }
        this.deptObj = { ...obj }
      }
      if (this.selectType == 1) {
        this.$refs.physicalProjectIndexRef.clearCurrentRow()
        this.selectChange(this.oldObj)
      }
    },
    //保存
    eventSaveClick() {
      if (!this.selectType) {
        this.$refs.physicalDepartmentIndexRef.save()
      } else {
        //项目编辑
        this.$refs.physicalProjectIndexRef.save()
      }
      this.$refs.configSearchIndex.searchValue = ''
    },
    // 保存之后刷新
    updateisEdit(uid) {
      this.isEdit = true
      this.setLayoutActionList(['quxiao', 'bc'])

      // this.layoutActionList = [{ name: 'tjks' }, { name: 'tjxm' }, { name: 'xg', disabled: false }, { name: 'quxiao', disabled: true }, { name: 'bc', disabled: true }]
      this.deptObj = { uid }
      this.getTreeDataList()
      // this.$nextTick(() => {
      //   this.$refs.configSearchIndex.setCurrentNode(uid)
      // })
    },
    //添加科室
    async eventAddKeShi() {
      if (this.layoutActionList[2].disabled && this.treeData.length > 0) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm(`${this.selectType == 0 ? '当前科室未保存，请确认是否重新编辑？' : '当前项目未保存，请确认是否重新编辑？'}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
      }
      const addObj = {
        name: '新建科室',
        uid: '0000', //新增科室uid
        ifEnable: true,
        children: []
      }
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
        this.selectChange(addObj, true)
      })
    },
    addRealObj() {
      this.selectType = 1
      const addObj = {
        name: '新建项目',
        uid: '0000', //新增项目uid
        ifEnable: true
      }
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.$nextTick(() => {
        this.deptObj = addObj
        this.isEdit = false
        this.$refs.configSearchIndex.setCurrentNode('0000')
        this.$refs.physicalProjectIndexRef.getDeptList(
          this.treeData.filter(obj => obj.uid !== '0000'),
          this.numList
        )
        this.$refs.physicalProjectIndexRef.addProject()
        this.setLayoutActionList(['tjxm', 'xg'])
        // this.layoutActionList = [
        //   { name: 'tjks', disabled: false },
        //   { name: 'tjxm', disabled: true },
        //   { name: 'xg', disabled: true },

        //   { name: 'quxiao', disabled: false },
        //   { name: 'bc', disabled: false },
        // ]
      })
    },
    // 添加项目
    addProject() {
      if (!this.isEdit) {
        this.$msSystem
          .windowTop()
          .vm.$confirm(`${this.selectType == 0 ? '当前科室未保存，请确认是否重新编辑？' : '当前项目未保存，请确认是否重新编辑？'}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.oldObj = this.deptObj
            this.addRealObj()
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.deptObj.uid)
          })
      } else {
        this.oldObj = this.deptObj
        this.addRealObj()
      }
    },
    // 添加分组
    packet() {
      this.$refs.addPacketRef && this.$refs.addPacketRef.setShow()
    },
    //获取性别列表
    initSexList(data) {
      this.sexList = data
    },
    // 刷新左侧树
    reload(newObj) {
      this.setLayoutActionList(['quxiao', 'bc'])
      // this.layoutActionList = [{ name: 'tjks' }, { name: 'tjxm' }, { name: 'xg', disabled: false }, { name: 'quxiao', disabled: true }, { name: 'bc', disabled: true }]
      this.isEdit = true
      // if (this.deptObj.uid === '0000') {
      if (!this.selectType) {
        newObj.children = []
      }
      // }
      this.deptObj = { ...newObj }
      this.$refs.configSearchIndex.searchValue = ''
      this.getTreeDataList()
    },
    getSourceData(str) {
      this.sourceData = this.$msSm.md5(JSON.stringify(str))
    },
    eventExit() {
      const str = this.$msSm.md5(JSON.stringify(this.$refs.physicalDepartmentIndexRef?.basicDeptForm))
      if (this.btntype == '' && ((this.sourceData && this.sourceData !== str) || (this.$refs.physicalProjectIndexRef?.compareParameterConfig() !== undefined && !this.$refs.physicalProjectIndexRef?.compareParameterConfig()) || this.deptObj.uid == '0000')) {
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
.basic-dept-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    .aside {
      width: 260px;
      height: 100%;
      /deep/.config-search-index {
        background: transparent;
      }
      /deep/ .el-tree {
        background: transparent;
      }
    }
    .content {
      position: relative;
      flex: 1;
      width: 0;
      height: 100%;
    }
  }
}
</style>

<style lang="less">
.ms-form .el-form-item.is-required .el-form-item__label::before {
  display: none;
}
</style>
