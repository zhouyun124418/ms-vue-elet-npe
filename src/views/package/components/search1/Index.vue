<template>
  <!-- 基础配置查询 -->
  <div class="config-search-index">
    <div class="config-search-index-left">
      <div class="search-box">
        <div class="ms-assembly">
          <el-input class="ms-input ms-input-append-button search-input" v-model.trim="searchValue" placeholder="套餐名称检索" clearable>
            <el-button slot="append" icon="el-icon-search" @click="fSearch"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" @click="move('up')">上移</el-button>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" @click="move('down')">下移</el-button>
        </div>
      </div>
      <div class="tree-box" :class="{ 'tree-box-other': width > 260 }">
        <div class="scrollbarTreeRef" style="height:100%;overflow-y: auto;" :style="width > 260 ? 'overflow-x:auto;' : 'overflow-x:hidden;'">
          <!-- <ms-scrollbar-y style="height:100%;width:600px;"> -->
          <HealthTree class="ms-tree" :class="{ contentWidth: width <= 260 }" draggable :allow-drag="allowDrag" :allow-drop="allowDrop" @node-drag-start="nodeDragStart" @node-drop="nodeDrop" :default-expand-all="defaultExpandAll || ifDefaultExpandAll" ref="searchtree" :default-expanded-keys="expandDefault" :data="treeData" lazy :load="loadNode" :props="defaultProps" :node-key="onlyKey" :highlight-current="true" @node-click="fNodeClick" :expand-on-click-node="false" :accordion="accordion" show-checkbox @check-change="getCheckedNodes">
            <div class="custom-tree-node" :node_level="node.level" :class="{ 'father-node': getFlag(data), 'no-father-node': !getFlag(data), setpaddingleft: width > 260 }" slot-scope="{ node, data }">
              <div v-if="data.bhkschPeTypeList" :class="['pertypename', commonJs.getPeTypeClass(data.bhkschPeTypeList)]">{{ commonJs.getPeTypeName(data.bhkschPeTypeList) }}</div>
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width > 260" class="tag _enable" style="width:18px;margin-left:-18px;"><i class="icon disabled"></i></div>
              <div class="custom-tree-node-child" :title="data[defaultProps.label]" @dblclick="eventDbSelect(data)" :class="{ 'custom-tree-name': width <= 260 }" :style="getColor(data)">
                {{ data[defaultProps.label] }}
              </div>
              <div style=" padding:1px 5px;font-size: 12px;color: #fff;background-color: #f29542;" v-if="data.ifExve !== undefined && data.ifExve === false">待审核</div>
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width <= 260" class="tag _enable"><i class="icon disabled"></i></div>
              <div v-if="data.ifEnable != undefined && data.ifEnable && data.ifEnableChild && width <= 260" class="tag _enable"><i class="icon disabled2"></i></div>
            </div>
          </HealthTree>
          <!-- </ms-scrollbar-y> -->
        </div>
      </div>
      <div class="search-footer">
        <div class="btn-box" v-if="showSwitch">
          显示停用项
          <el-switch v-model="isUse" style="margin-left:5px" @change="switchChange"></el-switch>
        </div>
        <el-pagination class="ms-pagination" @current-change="paginationChange" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <!-- 新增企业、体检类型、套餐渠道修改 -->
    <transition name="el-zoom-in-top">
      <search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventSearch="searchTermSearch" :ifCrptProg="ifCrptProg" v-bind="$attrs"></search-term-index>
    </transition>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import SearchTermIndex from './term/Index.vue'
import HealthTree from '@/views/package/components/tree/tree.vue'
export default {
  name: 'SearchIndex1',
  components: { SearchTermIndex, HealthTree },
  props: {
    accordion: {
      type: Boolean,
      default: false
    },
    //树的唯一key
    onlyKey: {
      require: true,
      type: String,
      default: 'name'
    },
    ifCrptProg: {
      require: true,
      type: Number,
      default: 0
    },
    //树的指定属性配置
    defaultProps: {
      require: true,
      type: Object,
      default: () => {
        return {
          children: 'children',
          label: 'name',
          isLeaf: 'leaf'
        }
      }
    },
    //树是否默认展开
    defaultExpandAll: {
      require: true,
      type: Boolean,
      default: false
    },
    //过滤按钮
    showSwitch: {
      type: Boolean,
      default: false
    },

    isDbclick: {
      type: Boolean,
      default: false
    },
    width: {
      type: Number,
      default: 260
    },
    //右击菜单类型
    menuType: {
      type: Number,
      default: 1
    },
    // 企业总数
    count: {
      require: true,
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJs: CommonJs,
      searchValue: '',
      treeData: [],
      sourceData: [],
      expandDefault: [],
      currentKey: '',
      ifDefaultExpandAll: false,
      isUse: false,
      currentSourceData: [],
      ifTermShow: false,
      rightNode: {},
      time: null,
      isShowTree: true,
      maxwidth: 260,
      checkList: [],
      peTypeList: [CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE],
      currentNode: '',
      msForm: {},
      total: 0,
      pageSize: 40,
      currentPage: 1
    }
  },
  watch: {
    count: {
      handler(val) {
        this.total = val
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  updated() {
    if (this.width > 260) {
      this.changeColor()
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    searchIcon() {
      return this.ifTermShow ? 'iconfont icon_fr-DoubleUp-L' : 'iconfont icon_fr-DoubleDown-L'
    }
  },

  methods: {
    move(type) {
      if (!this.currentNode) return this.$msSystem.message('请选择要移动的套餐', 'error')
      const index = this.currentNode.parent.childNodes.findIndex(it => it.data?.rid == this.currentNode.data.rid)
      const index2 = type == 'up' ? index - 1 : index + 1
      if (type == 'up') {
        if (index == 0) return this.$msSystem.message('该套餐已经在最顶部', 'error')
      } else {
        if (index == this.currentNode.parent.childNodes.length - 1) return this.$msSystem.message('该套餐已经在最底部', 'error')
      }
      const newData = JSON.parse(JSON.stringify(this.treeData))
      for (let i = 0; i < newData.length; i++) {
        if (newData[i].rid == this.currentNode.parent.data.rid) {
          const temp = newData[i].children[index]
          newData[i].children[index] = newData[i].children[index2]
          newData[i].children[index2] = temp
          break
        }
      }
      this.treeData = newData

      // 保持当前节点选中状态
      this.$nextTick(() => {
        const node = this.$refs.searchtree.getNode(this.currentNode.parent.data.rid)
        if (!node.isLeaf) {
          node.expanded = true
        }
        this.$refs.searchtree.setCurrentKey(this.currentNode.data.rid)
        this.currentNode = this.$refs.searchtree.getNode(this.currentNode.data.rid)
        this.nodeDrop(undefined, this.currentNode)
      })
    },

    saveExpandedKeys() {
      this.expandedKeys = this.$refs.searchtree.getExpandedKeys()
    },
    restoreExpandedKeys() {
      this.$nextTick(() => {
        this.expandedKeys.forEach(key => {
          this.$refs.searchtree.expandNode(this.$refs.searchtree.getNode(key), true)
        })
      })
    },
    allowDrag(node) {
      if (node.level == 1) {
        return false
      } else {
        return true
      }
    },
    allowDrop(draggingNode, dropNode, type) {
      if (type === 'inner') {
        return
      } else if (type === 'prev' || type === 'next') {
        if (dropNode.level == 1) {
          return
        }
        if (draggingNode.parent.id == dropNode.parent.id) {
          return type
        }
      }
    },
    nodeDragStart() {
      this.checkList = this.$refs.searchtree.getCheckedNodes()
    },
    //拖拽成功
    nodeDrop(node, node1) {
      if (this.checkList.length > 0) {
        this.setCheckList(this.checkList)
      }

      this.$msSystem.postJson(
        this.api + '/npe/bhkschListSort-1',
        {
          idList: node1?.parent?.childNodes.map(it => it.data.rid)
        },
        true,
        true,
        data => {
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        }
      )
    },
    // 分页
    paginationChange(currentPage) {
      this.currentPage = currentPage
      this.searchTermSearch()
    },
    // 搜索
    searchTermSearch() {
      this.ifTermShow = false
      // 如果正在加载，则return
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      // 查询条件
      this.msForm = this.$refs.deptSearchTermIndex.msForm || {}

      const params = {
        peTypeListStr: this.msForm?.peTypeList?.length ? this.msForm.peTypeList.join(',') : null,
        bhkschditchListStr: this.msForm?.bhkschditchList?.length ? this.msForm.bhkschditchList.join(',') : null,
        crptNameLike: this.msForm?.crptNameLike === '' ? null : this.msForm?.crptNameLike,
        progNameLike: this.searchValue === '' ? null : this.searchValue,
        ifExve: this.msForm?.ifExve === '' ? null : this.msForm?.ifExve,
        currentPage: this.currentPage,
        pageSize: this.pageSize
      }
      this.$msSystem.get(
        this.api + '/npe/getAllBhkschCrpList-1',
        params,
        true,
        true,
        data => {
          data.crpList.forEach(item => {
            item.name = item.crptName
            item.ifChoose = false
            item.ifEnable = true
            item.rid = this.$msSystem.uuid()
          })
          this.sourceData = data.crpList
          this.total = data.crpCount
          this.currentSourceData = this.matchTreeData(this.sourceData, '')
          this.setElementStructure(this.currentSourceData)
          // 清空多选
          this.$refs.searchtree && this.$refs.searchtree.setCheckedKeys([])
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    getColor(data) {
      let obj = {}
      if (data.ifEnable != undefined && !data.ifEnable) {
        obj = { color: '#e76969' }
      } else if (data.ifNoStandard) {
        obj = { color: '#0968F3' }
      } else if (data.ifMust || (data.ifVopre !== undefined && !data.ifVopre)) {
        obj = { color: '#FA3B00' }
      }
      return obj
    },
    //是否启用
    switchChange() {
      // 新建项目组合
      if (this.currentKey === '0000' || (this.currentKey && this.currentKey.toString().includes('新建', 0))) {
        this.isUse = !this.isUse
        return this.$msSystem.message('当前有新建项,不可切换！', 'error')
      }
      this.searchTermSearch()
      this.$emit('switchChange', this.isUse)
    },
    //判断是否是子节点
    getFlag(param) {
      return param[this.defaultProps.children] && param[this.defaultProps.children].length
    },
    //查询搜索
    fSearch() {
      this.searchTermSearch()
    },
    //根据条件过滤数据
    matchTreeData(arr, searchCon) {
      const newArr = []
      arr.forEach(item => {
        if (item[this.defaultProps.children] && item[this.defaultProps.children].length > 0) {
          const resultArr = this.matchTreeData(item[this.defaultProps.children], searchCon)
          //将符合条件的子节点重新赋值到该父节点里
          if (resultArr && resultArr.length > 0) {
            const obj = {
              ...item
            }
            obj.disabled = false
            obj[this.defaultProps.children] = resultArr
            newArr.push(obj)
          } else {
            //没有子项的父节点，再次进行父节点过滤
            const condition = this.getCondition(item, searchCon)
            //默认可选
            if (condition) {
              const obj = {
                ...item
              }
              obj.disabled = true
              obj[this.defaultProps.children] = []
              newArr.push(obj)
            }
          }
        } else {
          const condition = this.getCondition(item, searchCon)
          if (condition) {
            newArr.push(item)
          }
        }
      })
      return newArr
    },
    //判断条件
    getCondition(item, searchCon) {
      let condition = null
      if (this.isUse || !this.showSwitch) {
        condition = item[this.defaultProps.label].indexOf(searchCon) !== -1 || (item.pyxName && item.pyxName.toUpperCase().indexOf(searchCon.toUpperCase()) !== -1) || (item.cas && item.cas.toUpperCase().indexOf(searchCon.toUpperCase()) !== -1)
      } else {
        condition = item.ifEnable && (item[this.defaultProps.label].indexOf(searchCon) !== -1 || (item.pyxName && item.pyxName.toUpperCase().indexOf(searchCon.toUpperCase()) !== -1) || (item.cas && item.cas.toUpperCase().indexOf(searchCon.toUpperCase()) !== -1))
      }
      return condition
    },

    //初始化树
    setDataList(list) {
      if (this.sourceData.length > 0) {
        this.sourceData = []
        this.setElementStructure([])
        this.currentKey = ''
        this.expandDefault && this.expandDefault.splice(0, this.expandDefault.length)
      }
      this.sourceData = list
      this.currentSourceData = this.matchTreeData(this.sourceData, this.searchValue)
      this.setElementStructure(this.currentSourceData)
    },
    // 懒加载
    async loadNode(node, resolve) {
      if (node.level === 0 || node.level === 2) return resolve([])
      if (!node.data.crptId) return resolve([])
      if (node.level === 1) return resolve(await this.getChildrenNodeList(node.data.crptId))
    },
    // 获取叶子节点
    getChildrenNodeList(crptId) {
      return new Promise((resolve, reject) => {
        let ifExve = ''
        if (this.$refs.deptSearchTermIndex.isReview) {
          const checkList = this.$refs.deptSearchTermIndex.checkList
          if (checkList.length == 2 || checkList.length == 0) {
            ifExve = ''
          }
          if (checkList.length == 1) {
            if (checkList[0] == 0) {
              ifExve = false
            }
            if (checkList[0] == 1) {
              ifExve = true
            }
          }
        }
        const params = {
          crptId,
          peTypeListStr: this.msForm?.peTypeList?.length ? this.msForm.peTypeList.join(',') : null,
          bhkschditchListStr: this.msForm?.bhkschditchList?.length ? this.msForm.bhkschditchList.join(',') : null,
          progNameLike: this.searchValue === '' ? null : this.searchValue,
          ifExve: ifExve == '' ? null : ifExve,
          ifEnable: this.isUse === false ? true : null
        }
        this.$msSystem.get(
          this.api + '/npe/getBhkschListByCrpRid-1',
          params,
          true,
          true,
          data => {
            data.tjBhkschList.forEach(item => {
              item.name = item.progName
              item.ifChoose = true
              item.ifEnableChild = item.ifAbnormal
              item.leaf = true
              item.crptId = item.rid
            })
            for (let i = 0, len = this.treeData.length; i < len; i++) {
              if (this.treeData[i].crptId === crptId) {
                this.treeData[i].children = data.tjBhkschList
                break
              }
            }
            resolve(data.tjBhkschList)
          },
          this.error
        )
      })
    },
    // 设置多选勾选状态
    setCheckList(list) {
      const keys = list.map(e => e.rid)
      this.$refs.searchtree && this.$refs.searchtree.setCheckedKeys(keys)
    },
    //绘制树形结构
    setElementStructure(list) {
      this.treeData = list
    },
    //节点点击选中，只有ifChoose为true的时候才选中
    fNodeClick(data, node) {
      if (data.ifChoose !== undefined && !data.ifChoose) {
        if (this.currentKey) {
          this.$refs.searchtree.setCurrentKey(this.currentKey)
        } else {
          this.$refs.searchtree.setCurrentKey(null)
        }
        return
      }
      data.level = node.level
      this.currentNode = node
      this.currentKey = this.$refs.searchtree.getCurrentKey()
      this.$emit('eventSelectChange', data)
      this.getLevelFirstAllChildList(data)
    },
    // 获取checkbox选中数据
    getCheckedNodes() {
      const checkList = this.$refs.searchtree.getCheckedNodes()
      const allCheckList = checkList.filter(e => !e.children)
      const subCheckList = checkList.filter(e => e.ifAbnormal === false)

      this.$emit('eventCheckSelect', subCheckList, allCheckList)
    },
    getLevelFirstAllChildList(data) {
      const childrenList = []
      this.getChildrenList(data, childrenList)
    },
    getChildrenList(data, arr) {
      if (!data[this.defaultProps.children]) {
        return arr.push(data)
      }
      data[this.defaultProps.children].forEach(item => {
        this.getChildrenList(item, arr)
      })
    },
    //清除选中
    setClear() {
      this.$refs.searchtree.getCurrentKey && this.$refs.searchtree.setCurrentKey(null)
    },
    //设置选中的节点
    setCurrentNode(key) {
      this.expandDefault.splice(0, this.expandDefault.length)
      this.currentKey = key
      this.$nextTick(() => {
        this.$refs.searchtree.setCurrentKey(key)
        this.expandDefault.push(this.currentKey)
      })
    },
    //获取当前节点
    getCurrentNode(key = '') {
      return key ? this.$refs.searchtree.getNode(key) : this.$refs.searchtree.getNode(this.currentKey)
    },
    //根据数据获取当前节点
    getNode(data) {
      return this.$refs.searchtree.getNode(data)
    },
    //添加节点
    appendChildNode(father, child) {
      if (!father.childNodes[0]) {
        this.$refs.searchtree.append(child, father)
      } else {
        this.$refs.searchtree.insertBefore(child, father.childNodes[0])
      }
      this.setCurrentNode(child[this.onlyKey])
      this.expandDefault.push(child[this.onlyKey])
    },
    //移除节点
    remove(node) {
      this.$refs.searchtree.remove(node)
      this.setElementStructure([])
      this.$nextTick(() => {
        this.setElementStructure(this.currentSourceData)
      })
    },
    //双击选中节点
    eventDbSelect(data) {
      if (!this.isDbclick) return
      this.$emit('dbclick', data)
    },
    changeColor() {
      const content = document.getElementsByClassName('el-tree-node__content')
      for (let i = 0; i < content.length; i++) {
        if (i % 2 === 0) {
          content[i].style.background = '#fff'
        } else {
          content[i].style.background = ''
        }
      }
      const custom = document.getElementsByClassName('custom-tree-node-child')
      for (let j = 0; j < custom.length; j++) {
        if (custom[j].clientWidth > this.maxwidth) {
          this.maxwidth = custom[j].clientWidth + 40
        }
      }
    },
    // 还原查询条件
    setResetSearch() {
      this.currentPage = 1
      this.msForm = {}
      this.$refs.deptSearchTermIndex && this.$refs.deptSearchTermIndex.resetSearch()
    }
  },
  beforeDestroy() {
    // 清空数组
    this.treeData && this.treeData.splice(0, this.treeData.length)
    this.sourceData && this.sourceData.splice(0, this.sourceData.length)
    this.expandDefault && this.expandDefault.splice(0, this.expandDefault.length)
    this.currentSourceData && this.currentSourceData.splice(0, this.currentSourceData.length)
    if (this.timer === null) return
    clearTimeout(this.timer)
    this.timer = null
  }
}
</script>

<style lang="less" scoped>
.search-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #c6cfde;
  .btn-box {
    display: flex;
    align-items: center;
    height: 36px;
    padding-left: 15px;
    font-size: 12px;
  }
}
.pertypename {
  padding: 1px 4px;
  margin-right: 5px;
  font-size: 12px;
  color: #fff;
  // background: rgb(38, 131, 235) !important;
  &.color1 {
    background: #28d4b4 !important;
  }
  &.color2 {
    background: #964ce0 !important;
  }
  &.color3 {
    background: #f7687b !important;
  }
  &.color4 {
    background: #ffc53d !important;
  }
  &.color5 {
    background: #6494ec !important;
  }
  &.color6 {
    background: #6494ec !important;
  }
  &.color7 {
    background: #ff6d04 !important;
  }
}
.dept-search-index-left-search-btn {
  padding: 0 6px !important;
  margin-left: 6px !important;
}
.dept-search-index-left-search-btn > :first-child {
  color: #22548c !important;
  vertical-align: middle !important;
}
.config-search-index {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  background: #fff;
  .ms-assembly {
    display: flex;
    align-items: center;
  }
  &-left {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    border-right: 1px solid #c6cfde;
  }
  .search-box {
    padding: 7px 12px;
    border-bottom: 1px solid #c6cfde;
    .search-input {
      width: calc(100% - 36px) !important;
    }
  }
  .tree-box {
    flex: 1;
    height: 0;
    overflow-y: auto;
    &-other {
      overflow: auto;
    }
    .custom-tree-node {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: flex-start;
      width: 100%;
      // padding-right: 10px;
      padding: 0 10px 0 0;
      // overflow: hidden;
      white-space: normal;
      // text-overflow: ellipsis;
    }
    .setpaddingleft {
      padding-left: 18px;
      margin-left: 0;
    }
    .father-node {
      margin-left: 0;
    }
    .custom-tree-name {
      flex: 1;
      width: 0;
      // overflow: hidden;
      font-size: 12px;
      color: #000;
      // text-overflow: ellipsis;
      // white-space: nowrap;
      word-break: break-word !important;
      &._node {
        margin-left: -10px;
      }
    }
    ._enable {
      color: #e76969;
    }
    .custom-tree-tag {
      display: flex;
      min-width: 14px;
      height: 14px;
      > div {
        width: 14px;
        height: 100%;
        color: red;
        text-align: center;
      }
      .must {
        padding-top: 3px;
        font-size: 14px;
      }
      .nomust {
        color: #ff984b;
      }
    }
    .tag {
      width: 14px;
      height: 14px;
      margin-left: 3px;
      line-height: 14px;
      text-align: center;
      &._enable {
        color: #e76969;
      }
      &._warn {
        color: #fe4066;
      }
      .icon {
        display: block;
        width: 100%;
        height: 100%;
        &.disabled {
          background: url('../../../../../src/assets/ico/disable2.svg');
        }
        &.disabled2 {
          background: url('../../../../../src/assets/ico/disable.svg');
        }
      }
    }
  }
}
.contentWidth {
  /deep/.el-tree-node__content {
    // width: 255px !important;
  }
}
/deep/.ms-tree.el-tree {
  .is-current > .el-tree-node__content,
  .is-current > .el-tree-node__content:hover {
    background: linear-gradient(180deg, #ffd479, #f6c284) !important;
    box-shadow: 0 1px 0 0 #f5f7fb;
  }
  .el-tree-node__content {
    height: auto !important;
  }
  & > .el-tree-node > .el-tree-node__content {
    padding-left: 10px !important;
    &:hover {
      background: #def;
    }
  }
  .el-tree-node__children {
    & > .el-tree-node__content {
      padding-left: 18px !important;
    }
    & > .el-tree-node__children .el-tree-node__content {
      padding-left: 32px !important;
    }
  }
  .el-tree-node {
    white-space: normal !important;
    .el-tree-node__content {
      padding-top: 5px !important;
      // align-items: flex-start;
    }
  }
  .el-tree-node[tabindex='1'] {
    .el-tree-node__content {
      padding-left: 32px !important;
    }
  }
  .el-tree-node__children {
    position: relative;
  }
  .el-tree-node__expand-icon {
    color: #8a8c99;
  }
}
</style>
