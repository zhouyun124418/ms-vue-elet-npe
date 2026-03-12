<template>
  <div class="common-menu-index">
    <!-- 常用功能 -->
    <div class="common-menu-index-title">
      <div class="common-menu-index-title-flex">
        <i class="common-menu-index-title-icon"></i>
        <span class="common-menu-index-title-text">常用功能</span>
      </div>
      <el-button class="ms-button ms-button-secondary-28 common-menu-index-btn" round @click="editMenuCode">编辑</el-button>
    </div>
    <!-- 菜单 -->
    <div class="common-menu-index-wrap">
      <!-- 左侧按钮 -->
      <div class="common-menu-index-wrap-btn common-menu-index-wrap-left" :class="{ 'is-disabled': scrollLeftMenuWidth === 0 }" v-show="leftRightShow" @click="scrollLeft()">
        <i class="el-icon-arrow-left"></i>
      </div>
      <!-- 菜单 -->
      <div :key="timeStamp" class="common-menu-index-wrap-menu">
        <div class="common-menu-index-wrap-menu-scroll">
          <div class="common-menu-index-wrap-menu-item" v-for="(item, index) in confimMenuList" :key="item.menuCode" @click="toMenuRouter(item)">
            <div slot="label" class="common-menu-index-wrap-item-flex" :class="{ active: newIndex == index }" draggable="true" @dragstart.stop="dragstart(item)" @dragenter.stop="dragenter(item)" @dragend.stop="dragend(item)">
              <i class="common-menu-index-wrap-item-icon" :style="{ background: 'url(' + baseUrl + 'img/menu/children/' + item.menuChildIcon + ') 100% no-repeat' }"></i>
              <span class="common-menu-index-wrap-item-title">{{ item.menuTitle }}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- 右侧按钮 -->
      <div class="common-menu-index-wrap-btn common-menu-index-wrap-right" :class="{ 'is-disabled': scrollLeftMenuWidth + horizontalMenuWidth === horizontalMenuScrollWidth || scrollLeftMenuWidth + horizontalMenuWidth > horizontalMenuScrollWidth }" v-show="leftRightShow" @click="scrollRight()">
        <i class="el-icon-arrow-right"></i>
      </div>
    </div>
    <!-- 菜单选择组件弹框 -->
    <el-dialog custom-class="ms-dialog" title="选择菜单" width="600px" :visible.sync="menuVisible" :close-on-click-modal="true" @closed="cancel" @opened="defaultTree" :append-to-body="true">
      <div class="menu-dialog-index-box">
        <div class="menu-dialog-index-box-left">
          <div class="menu-dialog-index-box-title">待选菜单</div>
          <div class="menu-dialog-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="menu-dialog-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 403px" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="menuTree" :data="perMenuList" node-key="rid" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="menu-dialog-index-box-right">
          <div class="menu-dialog-index-box-title">
            已选菜单
          </div>
          <div class="menu-dialog-index-box-right-table">
            <el-table class="ms-table" ref="msTable" style="width: 100%" height="447px" row-key="rid" :data="menuCodeList" border stripe>
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column prop="menuTitle" label="菜单名称" min-width="300" header-align="center" align="left" show-overflow-tooltip></el-table-column>
              <el-table-column prop="" label="操作" min-width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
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
import Tool from './js/tool'
export default {
  name: 'CommonMenuIndex',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      baseUrl: this.$store.state.baseUrl,
      confimMenuList: [],
      menuCodeList: [],
      perMenuList: [],
      menuVisible: false,
      timeStamp: '',
      keyWords: '',
      defaultProps: { children: 'children', label: 'menuTitle' },
      defaultCheckedKeys: [],
      oldIndex: null,
      newIndex: null,
      oldVal: null,
      newOld: null,
      horizontalMenuWidth: 0,
      horizontalMenuScrollWidth: 0,
      scrollLeftMenuWidth: 0,
      timer: null
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    leftRightShow() {
      return this.horizontalMenuScrollWidth - this.horizontalMenuWidth > 1
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['menuTree'] && this.$refs['menuTree'].filter(newValue)
    }
  },
  created() {
    // 常用菜单集合-查询
    Tool.commonlyUsedMenuList(this)
    // 获取权限菜单
    Tool.perMenuList(this)
  },
  mounted() {
    const that = this
    // 页面初始化
    this.clearTime()
    this.timer = setTimeout(() => {
      Tool.getElementWidth(that)
    }, 2000)
    // 监听窗口变化
    window.addEventListener('resize', this.bindElementWidthResize) //绑定
  },
  methods: {
    // 监听窗口宽度变化
    bindElementWidthResize() {
      Tool.getElementWidth(this)
    },
    // 左侧按钮
    scrollLeft() {
      Tool.scrollLeftClick(this)
    },
    // 右侧按钮
    scrollRight() {
      Tool.scrollRightClick(this)
    },
    dragstart(val) {
      // 保存旧的节点和当前正在操作的节点
      this.oldVal = val
    },
    dragend(val) {
      if (this.oldVal.menuCode != this.newOld.menuCode) {
        this.oldIndex = this.confimMenuList.findIndex(e => e.menuCode === this.oldVal.menuCode)
        // 元素互换位置
        this.confimMenuList[this.newIndex] = this.confimMenuList.splice(this.oldIndex, 1, this.confimMenuList[this.newIndex])[0]
        // 重置正在操作的节点
        this.newIndex = -1
        // 提交
        Tool.commonlyMenuSave(this)
      }
    },
    // 记录移动过程中信息
    dragenter(val) {
      // 即保存要将当前移动的节点放到那个位置
      this.newOld = val
      this.newIndex = this.confimMenuList.findIndex(e => e.menuCode === this.newOld.menuCode)
    },
    // 点击菜单跳转
    toMenuRouter(item) {
      this.$msSystem.windowTop()['menuOpen'](item.menuCode)
    },
    // 选择菜单
    editMenuCode() {
      this.menuVisible = true
    },
    // 打开弹窗回调
    defaultTree() {
      this.defaultCheckedKeys = this.confimMenuList.map(item => item.rid)
      this.menuCodeList = [...this.confimMenuList]
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.menuTitle.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },
    // 获取选中的节点
    getNodeKeys(data) {
      if (data.menuType === 0) return
      const index = this.menuCodeList.findIndex(item => item.rid === data.rid)
      // 勾选
      if (index === -1) {
        // 新增选中的项目组合
        this.menuCodeList.push(JSON.parse(JSON.stringify(data)))
      } else {
        this.menuCodeList.splice(index, 1)
      }
    },
    // 删除项目组合
    deleteFul(val) {
      this.$refs.menuTree.setChecked(val.rid)
      const index = this.menuCodeList.findIndex(e => e.rid === val.rid)
      this.menuCodeList.splice(index, 1)
    },
    // 确认提交
    confirmEdit() {
      if (this.menuCodeList.length === 0) return this.$msSystem.message(`至少选择一个常用菜单`, 'error')
      this.menuVisible = false
      this.confimMenuList = JSON.parse(JSON.stringify(this.menuCodeList))
      // 保存的接口
      Tool.commonlyMenuSave(this)
    },
    // 取消
    cancel() {
      this.keyWords = ''
      this.menuCodeList = []
      // 清空数选项
      this.$refs.menuTree && this.$refs.menuTree.setCheckedKeys([])
      this.menuVisible = false
    },
    // 取消定时器
    clearTime() {
      if (this.timer === null) return
      clearTimeout(this.timer)
      this.timer = null
    }
  },
  // 生命周期 - 销毁之前
  beforeDestroy() {
    // 移除定时器
    this.clearTime()
    // 移除窗口监听
    window.removeEventListener('resize', this.bindElementWidthResize)
  }
}
</script>

<style lang="less" scoped>
.common-menu-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #fff;
  box-shadow: 0 0 6px 0 rgba(0, 0, 0, 0.04), 0 2px 4px 0 rgba(0, 0, 0, 0.12);
  &-title {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 14px 20px;
    &-flex {
      display: flex;
      align-items: center;
    }
    &-icon {
      width: 3px;
      height: 12px;
      margin-right: 8px;
      background: rgba(57, 83, 179, 1);
      border-radius: 3px;
    }
    &-text {
      font-size: 18px;
      font-weight: 400;
      color: rgba(61, 61, 61, 1);
    }
  }
  &-btn {
    height: 30px !important;
    padding: 0 15px !important;
    line-height: 28px !important;
    border-radius: 30px !important;
  }
  .flip-list-move {
    transition: transform 0.3s ease-in;
  }
  &-wrap {
    box-sizing: border-box;
    display: flex;
    width: 100%;
    padding: 0 20px;
    word-break: break-all;
    white-space: nowrap;
    // position: relative;
    &-btn {
      width: 16px;
      height: 72px;
      margin: 1px;
      font-size: 14px;
      line-height: 72px;
      text-align: center;
      background: #fff;
      box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
      &:hover,
      &:hover {
        color: rgba(94, 143, 240, 1) !important;
        cursor: pointer !important;
        background: rgba(247, 250, 255, 1);
        box-shadow: -1px 0 4px 0 rgba(0, 0, 0, 0.1);
      }
      &.is-disabled {
        color: rgba(189, 189, 189, 1) !important;
        cursor: not-allowed !important;
        background: #fff;
        box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
      }
    }
    &-left {
      border-radius: 5px 0 0 5px !important;
    }
    &-right {
      border-radius: 0 5px 5px 0 !important;
    }
    &-menu {
      overflow-x: auto !important;
      overflow-y: hidden !important;
      white-space: nowrap !important;
      &::-webkit-scrollbar {
        display: none;
      }
      &-scroll {
        box-sizing: border-box;
        display: inline-block;
        padding: 0 10px;
      }
      &-item {
        box-sizing: border-box;
        display: inline-block;
        height: 74px;
        padding: 0 !important;
        color: rgba(61, 61, 61, 1);
        cursor: pointer;
        &.is-active {
          border-bottom: none !important;
        }
        &:hover {
          background: rgba(242, 245, 252, 1);
          border-radius: 5px;
          & .common-menu-index-wrap-item-title {
            color: rgba(2, 114, 250, 1);
          }
        }
      }
    }
    &-item-flex {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      padding: 0 10px;
      &.active {
        border: 1px dashed rgba(2, 114, 250, 0.5);
        border-radius: 5px;
      }
    }
    &-item-icon {
      display: inline-block;
      width: 34px;
      height: 34px;
      margin-bottom: 10px;
      background-position: center !important;
    }
    &-item-title {
      font-size: 14px;
      font-weight: 400;
      line-height: 14px;
      color: rgba(61, 61, 61, 1);
      letter-spacing: 0;
    }
  }
}
/deep/.el-dialog.ms-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  margin-top: 0 !important;
  transform: translate(-50%, -50%) !important;
}
/deep/ .el-tree {
  background: transparent !important;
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
.menu-dialog-index {
  &-box {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    height: 478px;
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
    &-left {
      width: 200px;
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
        padding-left: 18px;
      }
    }
    &-right {
      width: calc(100% - 200px);
      height: 100%;
      overflow: hidden;
      border-left: 2px solid #e3e7ed;
      &-table {
        width: 100%;
        /deep/.ms-table {
          .el-table__body tr:last-of-type td {
            border-bottom: 1px solid #e3e7ed !important;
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
  }
}
</style>
