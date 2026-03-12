<template>
  <!-- 基础配置查询 -->
  <div class="config-search-index">
    <div class="config-search-index-left" :style="'width:' + width + 'px!important;'">
      <div class="search-box" v-if="ifShowSearch">
        <div class="ms-assembly">
          <el-input class="ms-input ms-input-append-button search-input" v-model.trim="searchValue" placeholder="关键词检索" clearable @clear="fSearch" @input="fSearch">
            <el-button slot="append" icon="el-icon-search" @click="fSearch"></el-button>
          </el-input>
        </div>
      </div>
      <div class="tree-box" :class="{ 'tree-box-other': width > 260 }">
        <div class="scrollbarTreeRef" style="height:100%;overflow-y: auto;" :style="width > 260 ? 'overflow-x:auto;' : 'overflow-x:hidden;'">
          <!-- <ms-scrollbar-y style="height:100%;width:600px;"> -->
          <el-tree class="ms-el-tree" :class="{ contentWidth: width <= 260 }" :style="{ width: maxwidth + 'px' }" :default-expand-all="defaultExpandAll || ifDefaultExpandAll" ref="searchtree" :default-checked-keys="expandDefault" :default-expanded-keys="expandDefault" :data="treeData" :props="defaultProps" :node-key="onlyKey" :highlight-current="true" @node-click="fNodeClick" @node-contextmenu="rightClick" :expand-on-click-node="false" :accordion="accordion">
            <div class="custom-tree-node" :node_level="node.level" :class="{ 'father-node': getFlag(data), 'no-father-node': !getFlag(data), setpaddingleft: width > 260 }" slot-scope="{ node, data }">
              <!-- <div class="custom-tree-tag" v-if="data.ifMust || data.ifNoStandard">
                <div class="must" v-if="data.ifMust">*</div>
                <div class="nomust" v-if="data.ifNoStandard"><i class="iconfont icon_td-Added-F"></i></div>
              </div> -->
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width > 260" class="tag _enable" style="width:18px;margin-left:-18px;"><i class="icon disabled"></i></div>
              <!-- <div class="custom-tree-node-child" :title="data[defaultProps.label]" :class="{ 'custom-tree-name': width <= 260, _enable: data.ifEnable != undefined && !data.ifEnable }" @dblclick="eventDbSelect(data)">
                {{ data[defaultProps.label] }}
              </div> -->
              <div class="custom-tree-node-child" :title="data[defaultProps.label]" :class="{ 'custom-tree-name': width <= 260 }" @dblclick="eventDbSelect(data)" :style="getColor(data)">
                <img v-if="(data.ifStd && menuType != 1 && menuType != 3) || (data.ifChoose && menuType == 1 && data.ifStdGb)" src="@/assets/ico/ic_GB.svg" style="vertical-align: middle;" />
                {{ data[defaultProps.label] }}
              </div>
              <div v-if="data.ifDeptSame === false">
                <img src="@/assets/images/graphic_result/img_danger.png" style="width: 12px;height: 12px;vertical-align: middle;" />
              </div>
              <div v-if="data.ifEnable != undefined && !data.ifEnable && width <= 260" class="tag _enable"><i class="icon disabled"></i></div>
              <div v-if="data.ifEnable != undefined && data.ifEnable && data.ifEnableChild && width <= 260" class="tag _enable"><i class="icon disabled2"></i></div>
            </div>
          </el-tree>
          <!-- </ms-scrollbar-y> -->
        </div>
      </div>
      <div class="btn-box" v-if="showSwitch">
        显示停用项
        <el-switch v-model="isUse" style="margin-left:5px" @change="switchChange"></el-switch>
      </div>
    </div>
    <div class="config-search-index-right">
      <slot name="content"></slot>
    </div>
    <!-- 右击菜单 -->
    <div id="menu" v-show="menuVisible" :style="{ left: this.left + 'px', top: this.top + 'px' }" @mouseleave="foo">
      <div class="menu-item" :class="{ 'menu-item-disabled': item.disabled }" v-for="(item, index) in menuList" :key="index" @click="eventMenuClick(index)">
        <img :src="item.icon" alt="" />
        {{ item.label }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfigSearchIndex',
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
    //右键菜单
    menuList: {
      type: Array,
      default: () => []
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
      default: 0
    },
    ifShowSearch: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      searchValue: '',
      treeData: [],
      sourceData: [],
      expandDefault: [],
      currentKey: '',
      ifDefaultExpandAll: false,
      isUse: false,
      currentSourceData: [],
      menuVisible: false,
      rightNode: {},
      time: null,
      isShowTree: true,
      maxwidth: 260,
      left: 0,
      top: 0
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
    }
  },

  methods: {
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
    fSearch() {
      if (this.searchValue == '') {
        if (this.time) {
          clearTimeout(this.time)
          this.time = null
        }
        this.treeData = []
        this.$nextTick(() => {
          this.treeData = [...this.currentSourceData]

          if (this.currentKey) {
            // 设置展开、选中
            this.setCurrentNode(this.currentKey)
          }
          this.ifDefaultExpandAll = false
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
      if ((data.ifChoose !== undefined && !data.ifChoose) || this.currentKey == data[this.onlyKey] || this.currentKey === '0000') {
        if (this.currentKey) {
          this.$refs.searchtree.setCurrentKey(this.currentKey)
        } else {
          this.$refs.searchtree.setCurrentKey(null)
        }
        return
      }
      data.level = node.level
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

    //右击功能
    rightClick(event, data, node) {
      event.preventDefault()
      if (this.menuList.length === 0 || data.badrsnType === 4) return
      const zoom = document.body.style.zoom
      // 职业因素
      const arr = this.menuList.filter(e => e.label === '修改' || e.label === '删除')
      arr.forEach(e => {
        // 修改禁用
        if (e.label === '修改') {
          e.disabled = !this.users.ifSuperAdmin && ((this.menuType == 1 && data.ifStdGb) || (this.menuType != 1 && data.ifStd)) ? true : false
        }
        // 删除禁用
        if (e.label === '删除') {
          e.disabled = data.ifStdGb || data.ifStd ? true : false
        }
      })
      this.menuEle = document.getElementById('menu')
      //监护技术规范
      if (this.menuType == 1) {
        const arr = document.querySelectorAll('.menu-item')
        if (node.level === 1) {
          arr[arr.length - 1].style.display = 'none'
        } else if (node.level === 3) {
          arr[0].style.display = 'none'
        } else {
          arr[0].style.display = 'flex'
          arr[arr.length - 1].style.display = 'flex'
        }
      }
      // 阳性指标
      if (this.menuType == 2) {
        if (node.level === 1) {
          return
        }
        const arr = document.querySelectorAll('.menu-item')
        if (node.data.judgMode == 1) {
          arr.forEach((item, i) => {
            if (i === 0) {
              item.style.removeProperty('display')
            } else {
              item.style.display = 'none'
            }
          })
        } else {
          arr.forEach(item => {
            item.style.removeProperty('display')
          })
        }
      }
      this.menuVisible = true // 显示模态窗口，跳出自定义菜单栏
      this.left = event.clientX / zoom
      this.top = event.clientY / zoom - 5
      this.rightNode = node
    },
    // 关闭监听事件
    foo() {
      this.menuVisible = false
    },
    //菜单选择
    eventMenuClick(index) {
      const msg = index === 2 && this.menuType == 1 && this.rightNode.data.ifStd ? '该危害因素是标准危害因素，不能删除！' : `该数据关联职业健康相关标准，不能${this.menuList[index].label}！`
      if (~~index !== 0 && this.menuList[index].disabled) return this.$msSystem.message(`${msg}`, 'error')
      this.$emit('menu-click', index, this.rightNode, this.menuList[index].label)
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
.config-search-index {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  background: #fff;
  &-left {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-right: 1px solid #c6cfde;
  }
  .search-box {
    padding: 7px 12px;
    border-bottom: 1px solid #c6cfde;
    .search-input {
      width: 100% !important;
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
      margin-left: 18px;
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
  .el-tree-node__expand-icon.is-leaf {
    display: none;
  }
  .el-tree-node__content > .el-tree-node__expand-icon {
    // margin-left: 11px;
    padding: 3px;
  }
  .el-tree-node__children {
    position: relative;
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
