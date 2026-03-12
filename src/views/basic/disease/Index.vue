<template>
  <div class="disease-index">
    <div class="disease-index-toolbar">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @yyh="addYyh" @eventExit="eventExit" @xg="update" @bc="save" @xz="add" @sc="del" @quxiao="cancel"></action-index>
    </div>
    <div class="disease-index-content">
      <div class="disease-index-content-aside">
        <config-search-index :only-key="onlyKey" :default-props="defaultProps" @eventSelectChange="selectChange" ref="configSearchIndex" :show-switch="true" :menuType="3"></config-search-index>
      </div>
      <div class="disease-index-content-section">
        <sicknes-info-index ref="sicknesInfoRef" :sicknes-list="sicknesList" :is-edit="isEdit" :select-node="selectNode" @reload="reload" @sourceData="getSourceData"></sicknes-info-index>
      </div>
    </div>
    <YyhSetting ref="yyhRef"></YyhSetting>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import SicknesInfoIndex from './components/SicknesInfoIndex.vue'
import YyhSetting from '@/views/basic/disease/components/YyhSetting.vue'
export default {
  name: 'HomeIndex',
  components: {
    SicknesInfoIndex,
    YyhSetting
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '7b99c2fdb20e9a6b',
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'yyh', disabled: true }
      ],
      defaultProps: {
        label: 'sicknesName',
        children: 'sicknesList'
      },
      onlyKey: 'rid',
      sicknesList: [],
      isEdit: true, //true不可操作
      selectNode: {},
      sourceFormData: '', //原表单信息
      ifOut: false
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.eventExit()
    }
    this.getBasicSicknesListTree(true)
  },
  watch: {
    selectNode(val) {
      // 外出体检禁用 新增、修改、取消、保存、删除按钮
      if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
      if (val.rid === '0000') {
        this.layoutActionList = [
          { name: 'xz', disabled: true },
          { name: 'xg', disabled: true },
          { name: 'quxiao', disabled: false },
          { name: 'bc', disabled: false },
          { name: 'sc', disabled: true },
          { name: 'yyh', disabled: true }
        ]
        this.isEdit = false
      } else {
        this.layoutActionList = [
          { name: 'xz', disabled: false },
          { name: 'xg', disabled: false },
          { name: 'quxiao', disabled: true },
          { name: 'bc', disabled: true },
          { name: 'sc', disabled: false },
          { name: 'yyh', disabled: false }
        ]
        this.isEdit = true
      }
    }
  },
  methods: {
    addYyh() {
      this.$refs.yyhRef.setShow()
    },
    getBasicSicknesListTree(flage = false) {
      this.$msSystem.get(this.api + '/npe/getBasicSicknesListTree-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.sicknesList = res.dataList
        this.$refs.configSearchIndex.setDataList(this.sicknesList)
        if (this.selectNode.rid && !flage) {
          this.$nextTick(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.selectNode.rid)
          })
          return
        }
        if (this.sicknesList.length > 0) {
          for (let i = 0; i < this.sicknesList.length; i++) {
            const item = this.sicknesList[i]
            if (item.ifEnable) {
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(item.rid)
                this.selectChange(item, true)
              })
              return
            }
          }
        }
      })
    },

    //修改
    update() {
      this.isEdit = false
      this.layoutActionList = [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: false },
        { name: 'bc', disabled: false },
        { name: 'sc', disabled: false },
        { name: 'yyh', disabled: true }
      ]
    },
    //新增
    add() {
      const addObj = {
        sicknesName: '新建疾病',
        rid: '0000', //新增科室uid
        ifEnable: true,
        sicknesList: []
      }
      this.sicknesList.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.sicknesList)
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
        this.selectChange(addObj)
      })
    },
    //保存
    save() {
      this.$refs.sicknesInfoRef.save()
    },
    //删除
    del() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要进行该操作吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$msSystem.post(
            this.api + '/npe/deleteBasicSicknes-1',
            {
              rid: this.selectNode.rid
            },
            true,
            true,
            res => {
              if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
              this.$msSystem.message(res.mess, 'success')
              this.getBasicSicknesListTree(true)
            }
          )
        })
        .catch(() => {})
    },
    //选择节点
    async selectChange(data, bool = false) {
      //初始化时候bool为true
      if (this.layoutActionList[1].disabled && !bool) {
        const flage = this.getFlage() //编辑状态下是否修改
        if (!flage) {
          const res = await this.$msSystem
            .windowTop()
            .vm.$confirm('当前疾病未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .catch(err => err)
          if (res !== 'confirm') {
            this.$refs.configSearchIndex.setCurrentNode(this.selectNode.rid)
            return
          } else {
            if (this.selectNode.rid === '0000') {
              //删除新增项
              this.sicknesList.shift()
              this.$refs.configSearchIndex.setDataList(this.sicknesList)
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(data.rid)
              })
            }
          }
        } else {
          if (this.selectNode.rid === '0000') {
            //删除新增项
            this.sicknesList.shift()
            this.$refs.configSearchIndex.setDataList(this.sicknesList)
            this.$nextTick(() => {
              this.$refs.configSearchIndex.setCurrentNode(data.rid)
            })
          }
        }
      }
      this.oldSelectNode = { ...this.selectNode }
      this.selectNode = data
    },
    //判断源数据和新数据是否一样
    getFlage() {
      const formData = this.$msSm.md5(JSON.stringify(this.$refs.sicknesInfoRef.msForm))
      const sFormData = this.$msSm.md5(JSON.stringify(this.sourceFormData))
      return formData === sFormData
    },
    //保存源数据
    getSourceData(data) {
      this.sourceFormData = data
    },
    //取消
    cancel() {
      if (this.selectNode.rid === '0000') {
        this.sicknesList.shift()
        this.$refs.configSearchIndex.setDataList(this.sicknesList)
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(this.oldSelectNode.rid)
          this.selectNode = { ...this.oldSelectNode }
        })
      } else {
        const obj = { ...this.selectNode }
        this.selectNode = { ...obj }
      }
    },
    //刷新
    reload(obj) {
      //判断是新增启用还是新增禁用
      if (obj) {
        this.selectNode = obj
        this.getBasicSicknesListTree()
      } else {
        this.getBasicSicknesListTree(true)
      }
    },
    //退出
    eventExit() {
      if (!this.getFlage()) {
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
.disease-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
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
    &-section {
      flex: 1;
      width: 0;
      height: 100%;
      overflow: auto;
    }
  }
}
</style>
