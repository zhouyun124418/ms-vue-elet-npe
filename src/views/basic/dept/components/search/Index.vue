<template>
  <!-- 基础配置查询 -->
  <div class="config-search-index">
    <div class="config-search-index-left">
      <div class="search-box">
        <div class="ms-assembly">
          <el-input class="ms-input ms-input-append-button search-input" v-model.trim="searchValue" placeholder="关键词检索" clearable @clear="fSearch" @input="fSearch">
            <el-button slot="append" icon="el-icon-search" @click="fSearch"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :disabled="!isEdit" @click="move('up')">上移</el-button>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :disabled="!isEdit" @click="move('down')">下移</el-button>
        </div>
      </div>
      <div class="tree-box" :class="{ 'tree-box-other': width > 260 }">
        <div class="scrollbarTreeRef" style="height:100%;overflow-y: auto;" :style="width > 260 ? 'overflow-x:auto;' : 'overflow-x:hidden;'">
          <el-tree class="ms-tree ms-el-tree" :class="{ contentWidth: width <= 260 }" :style="{ width: maxwidth + 'px' }" :draggable="isEdit" :allow-drag="allowDrag" :allow-drop="allowDrop" @node-drop="nodeDrop" :default-expand-all="defaultExpandAll || ifDefaultExpandAll" ref="searchtree" :default-checked-keys="expandDefault" :default-expanded-keys="expandDefault" :data="treeData" :props="defaultProps" :node-key="onlyKey" :highlight-current="true" @node-click="fNodeClick" :expand-on-click-node="false" :accordion="accordion">
            <div class="custom-tree-node" :node_level="node.level" :class="{ 'father-node': getFlag(data), 'no-father-node': !getFlag(data), setpaddingleft: width > 260 }" slot-scope="{ node, data }">
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width > 260" class="tag _enable" style="width:18px;margin-left:-18px;"><i class="icon disabled"></i></div>
              <div class="custom-tree-node-child" :title="data[defaultProps.label]" :class="{ 'custom-tree-name': width <= 260 }" @dblclick="eventDbSelect(data)" :style="getColor(data)">
                <!-- <img v-if="(data.ifStd && menuType != 1 && menuType != 3) || (data.ifChoose && menuType == 1 && data.ifStdGb)" src="@/assets/ico/ic_GB.svg" style="vertical-align: middle;" /> -->
                {{ data[defaultProps.label] }}
              </div>
              <div v-if="data.ifDeptSame === false">
                <img src="@/assets/images/graphic_result/img_danger.png" style="width: 12px;height: 12px;vertical-align: middle;" />
              </div>
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width <= 260" class="tag _enable"><i class="icon disabled"></i></div>
              <div v-if="data.ifEnable != undefined && data.ifEnable && data.ifEnableChild && width <= 260" class="tag _enable"><i class="icon disabled2"></i></div>
            </div>
          </el-tree>
        </div>
      </div>
      <div class="btn-box" v-if="showSwitch">
        显示停用项
        <el-switch v-model="isUse" style="margin-left:5px" @change="switchChange"></el-switch>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import Tool from '../js/tool.js'
export default {
  name: 'SearchIndex',
  // components: { HealthTree },
  props: {
    isEdit: {
      type: Boolean,
      default: true
    },
    accordion: {
      type: Boolean,
      default: false
    },
    //树的指定属性配置
    defaultProps: {
      require: true,
      type: Object,
      default: () => {
        return {
          children: 'children',
          label: 'name'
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
      rightNode: {},
      time: null,
      maxwidth: 260,
      currentNode: '',
      onlyKey: 'uid'
    }
  },
  watch: {},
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
    }
  },

  methods: {
    move(type) {
      if (!this.currentNode || this.currentNode?.level <= 1) return this.$msSystem.message('请选择要移动的科室项目', 'error')
      const index = this.currentNode.parent.childNodes.findIndex(it => it.data?.uid == this.currentNode.data.uid)
      const index2 = type == 'up' ? index - 1 : index + 1
      if (type == 'up') {
        if (index == 0) return this.$msSystem.message('该科室项目已经在最顶部', 'error')
      } else {
        if (index == this.currentNode.parent.childNodes.length - 1) return this.$msSystem.message('该科室项目已经在最底部', 'error')
      }
      const newData = JSON.parse(JSON.stringify(this.treeData))
      for (let i = 0; i < newData.length; i++) {
        if (newData[i].uid == this.currentNode.parent.data.uid) {
          const temp = newData[i].children[index]
          newData[i].children[index] = newData[i].children[index2]
          newData[i].children[index2] = temp
          break
        }
      }
      this.treeData = newData
      // 保持当前节点选中状态
      this.$nextTick(() => {
        const node = this.$refs.searchtree.getNode(this.currentNode.parent.data.uid)
        if (node && !node?.isLeaf) {
          node.expanded = true
        }
        this.$refs.searchtree.setCurrentKey(this.currentNode.data.uid)
        this.currentNode = this.$refs.searchtree.getNode(this.currentNode.data.uid)
        this.nodeDrop(undefined, this.currentNode)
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
    //拖拽成功
    nodeDrop(node, node1) {
      this.$msSystem.postJson(
        this.api + '/npe/sortBhkitm-1',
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
      this.searchValue = ''
      this.currentSourceData = this.matchTreeData(this.sourceData, this.searchValue)
      this.setElementStructure(this.currentSourceData)
      this.$emit('switchChange', this.isUse)
      this.setCurrentNode(this.currentKey)
    },
    //判断是否是子节点
    getFlag(param) {
      return param[this.defaultProps.children] && param[this.defaultProps.children].length
    },
    //查询搜索
    async fSearch() {
      if (this.searchValue == '') {
        if (this.time) {
          clearTimeout(this.time)
          this.time = null
        }
        this.treeData = []
        await Tool.getTreeDataList(this).then(data => {
          this.$nextTick(() => {
            this.sourceData = data
            this.currentSourceData = this.matchTreeData(this.sourceData, this.searchValue)
            this.treeData = [...this.currentSourceData]
            if (this.currentKey) {
              // 设置展开、选中
              this.setCurrentNode(this.currentKey)
            }
            this.ifDefaultExpandAll = false
          })
        })
        return
      }
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
      this.timer = setTimeout(() => {
        const arr = this.matchTreeData(this.sourceData, this.searchValue)
        this.setElementStructure(arr)
        if (this.searchValue) {
          this.expandDefault.splice(0, this.expandDefault.length)
          arr.map(item => {
            if (item[this.defaultProps.children]) {
              item[this.defaultProps.children].map(e => {
                this.expandDefault.push(e[this.onlyKey])
              })
            }
          })
          this.$nextTick(() => {
            // 设置选中
            this.$refs.searchtree && this.$refs.searchtree.setCurrentKey(this.currentKey)
          })
          this.ifDefaultExpandAll = true
        }
        // this.$emit('searchTree')
      }, 500)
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
    getCurrentNode() {
      return this.$refs.searchtree.getNode(this.currentKey)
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
.dept-search-index-left-search-btn {
  padding: 0 6px !important;
  margin-left: 6px !important;
}
.dept-search-index-left-search-btn > :first-child {
  color: #22548c !important;
  vertical-align: middle !important;
}
.dept-search-index-left-search-btn.is-disabled > :first-child {
  color: var(--buttonIcon28DisabledFirstColor) !important;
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
      align-items: center;
      width: 100%;
      padding-right: 10px;
      // margin-left: 18px;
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
      overflow: hidden;
      font-size: 12px;
      color: #000;
      text-overflow: ellipsis;
      white-space: nowrap;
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
          background: url('../../../../../assets/ico/disable2.svg');
        }
        &.disabled2 {
          background: url('../../../../../assets/ico/disable.svg');
        }
      }
    }
  }
}
.btn-box {
  display: flex;
  align-items: center;
  height: 36px;
  padding-left: 15px;
  font-size: 12px;
  border-top: 1px solid #c6cfde;
}
.contentWidth {
  /deep/.el-tree-node__content {
    width: 255px !important;
  }
}
/deep/.ms-el-tree.el-tree {
  .is-current > .el-tree-node__content,
  .is-current > .el-tree-node__content:hover {
    background: linear-gradient(180deg, #ffd479, #f6c284) !important;
    box-shadow: 0 1px 0 0 #f5f7fb;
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
  }
  // .el-tree-node__expand-icon.is-leaf {
  //   display: none;
  // }
  .el-tree-node__content > .el-tree-node__expand-icon {
    padding: 3px;
  }
  .el-tree-node__expand-icon {
    color: #8a8c99;
  }
}
#menu {
  position: fixed;
  z-index: 999;
  cursor: pointer;
  background: #fff;
  border-radius: 2px;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
  .menu-item {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 134px;
    height: 24px;
    padding: 0 5px;
    font-size: 12px;
    img {
      margin-right: 5px;
    }
    &:hover {
      background: linear-gradient(180deg, #ebf4fd, #d7e2ed);
    }
  }
  .menu-item-disabled {
    cursor: not-allowed !important;
    opacity: 0.6;
  }
}
</style>
