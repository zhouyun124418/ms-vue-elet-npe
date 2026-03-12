<template>
  <!-- 组合编辑 -->
  <div class="register-dialog-comb-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="选择项目组合" width="960px" :visible.sync="combVisible" :close-on-click-modal="false" @closed="cancel" v-el-drag top="5vh">
      <div class="register-dialog-comb-index-box">
        <div class="register-dialog-comb-index-box-left">
          <div class="register-dialog-comb-index-box-title">待选项目组合</div>
          <div class="register-dialog-comb-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="register-dialog-comb-index-box-left-tree">
            <ms-scrollbar-y style="width: 100%; height: 100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="combTree" :data="portfolioList" node-key="bhkitmcombiCode" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <el-tooltip :content="node.label" placement="top-start" :disabled="!data.upBhkitmcombiCode">
                    <span class="custom-tree-node-text">{{ node.label }}</span>
                  </el-tooltip>
                  <!-- 停用标记 -->
                  <i v-if="data.ifIncludeNotEnableChgitm" class="custom-tree-node-icon" :style="disabledIcon"></i>
                  <i v-if="!data.ifEnable" class="custom-tree-node-icon" :style="disabled2Icon"></i>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-comb-index-box-right">
          <!-- 已选项目组合 -->
          <div class="register-dialog-comb-index-box-right-bottom">
            <div class="register-dialog-comb-index-box-right-title">
              <div class="register-dialog-comb-index-box-right-title-text">
                已选项目组合
              </div>
            </div>
            <div class="register-dialog-comb-index-box-right-bottom-table">
              <el-table class="ms-table" height="100%" style="width: 100%" row-key="bhkitmcombiCode" :data="checkList" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                </template>
                <el-table-column prop="bhkitmcombiName" label="项目组合" min-width="89" header-align="center" align="left" show-overflow-tooltip></el-table-column>
                <el-table-column label="操作" min-width="11" align="center">
                  <template slot-scope="scope">
                    <el-button @click.native.prevent="deleteFul(scope.row)" type="text" size="small">
                      <div style="padding-left: 5px">
                        <i class="el-icon-delete" style="color: #000"></i>
                      </div>
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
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
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common.js'
import ToolsR from '@/views/medical/register/js/tool.js'
export default {
  name: 'CombIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      commonJS: CommonJS,
      tableKey: this.$msSystem.uuid(),
      timeStamp: '',
      combVisible: false,
      defaultCheckedKeys: [],
      defaultProps: { children: 'children', label: 'bhkitmcombiName' },
      keyWords: '',
      portfolioList: [],
      checkList: [],
      sickBhkcombiList: [],
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg'),
      bhkcombiType: ''
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['combTree'] && this.$refs['combTree'].filter(newValue)
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    disabledIcon() {
      return `background: url(${this.icon1}) 100% no-repeat;`
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.bhkitmcombiName.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },

    // 获取选中的节点
    getNodeKeys(data) {
      if (!data.upBhkitmcombiCode) return
      const index = this.checkList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      // 勾选
      if (index === -1) {
        this.checkList.push(data)
      } else if (index !== -1) {
        this.checkList.splice(index, 1)
      }
    },

    // 删除项目组合
    deleteFul(val) {
      this.$refs.combTree.setChecked(val.bhkitmcombiCode)
      const index = this.checkList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      if (index !== -1) {
        this.checkList.splice(index, 1)
      }
    },

    // 确认提交
    confirmEdit() {
      if (this.bhkcombiType) {
        this.checkList.map(e => {
          e.bhkcombiType = this.bhkcombiType
          return e
        })
      }
      this.$emit('eventCombChange', this.checkList, this.bhkcombiType)
      this.combVisible = false
    },
    // 取消
    cancel() {
      this.initData()
      this.combVisible = false
    },

    // 数据初始化
    initData() {
      this.keyWords = ''
      this.bhkcombiType = ''
      this.checkList = []
      this.sickBhkcombiList = []
      this.defaultCheckedKeys = []
    },

    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 获取项目组合列表
    bhkitmAndChgitmList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msApiCache.currencyCacheValue(this, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => {
        this.$store.commit('ROUTER_LOADING', false)
        // 所有项目组合层级处理
        this.portfolioList = this.handleTree(data)
        // 更新列表
        this.timeStamp = new Date().valueOf()
        // 默认勾选
        this.checkList = !this.bhkcombiType ? this.sickBhkcombiList : this.sickBhkcombiList.filter(e => e.bhkcombiType === this.bhkcombiType)
        this.defaultCheckedKeys = this.checkList.map(e => e.bhkitmcombiCode)
      })
    },

    // 获取的项目组合数据处理
    handleTree(arr) {
      return arr
        .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
        .map(e => {
          const list = arr
            .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
            .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
            .filter(item => e.ifEnable)
          e.children = list
          return e
        })
    },

    // 父组件调用，给套餐项目组合（禁用）,外加的项目组合（回显）赋值
    setShow(sicksiftBhkcombiExpList, type) {
      this.initData()
      this.sickBhkcombiList = JSON.parse(JSON.stringify(sicksiftBhkcombiExpList))
      this.bhkcombiType = type || ''
      this.combVisible = true
      this.bhkitmAndChgitmList()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/ .el-tree {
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
.register-dialog-comb-index {
  &-box {
    display: flex;
    width: 100%;
    height: 100%;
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
    &-right-title {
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
      &-text {
        font-size: 12px;
        font-weight: 500;
        line-height: 12px;
        color: #3953b3;
        text-align: left;
      }
      &-Tips {
        font-size: 12px;
        font-weight: 400;
        line-height: 12px;
        color: #58708e;
        text-align: left;
        span {
          color: #f00;
        }
      }
      &-radio {
        display: flex;
        align-content: center;
        justify-content: flex-start;
        &-label {
          font-size: 12px;
          font-weight: 500;
          line-height: 28px;
          color: #22548c;
          text-align: center;
        }
      }
    }
    &-left {
      display: flex;
      flex-direction: column;
      width: 260px;
      height: 100%;
      // background: #f2f7f9 !important;
      &-info {
        width: 100%;
        padding: 8px 12px;
        border-bottom: 1px solid #c6cfde;
        .ms-input {
          width: 100% !important;
        }
      }
      &-tree {
        flex: 1;
        height: 0;
        padding-left: 18px;
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      overflow: hidden;
      border-left: 2px solid #e3e7ed;
      &-bottom {
        display: flex;
        flex: 1;
        flex-direction: column;
        height: 100%;
        &-table {
          flex: 1;
          width: 100%;
          height: 0;
          background: rgba(242, 247, 249);
          /deep/.ms-select {
            width: 100% !important;
            margin-left: -8px;
            .el-input__inner {
              background: transparent !important;
              border: 0 !important;
              box-shadow: 0 0 transparent !important;
            }
            .el-select__tags {
              flex-wrap: nowrap;
              overflow: hidden;
            }
            .el-select__tags-text {
              display: inline-block;
              max-width: 90px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
            .el-tag .el-icon-close {
              top: 2px !important;
              right: -1px !important;
              margin-bottom: 8px;
            }
            .el-tag--small {
              padding: 0 2px !important;
            }
            .el-input__icon {
              width: 22px !important;
              font-size: 8px !important;
              line-height: 28px !important;
              color: #6d87a3 !important;
            }
          }
          /deep/.ms-table {
            .el-table__body tr:last-of-type td {
              border-bottom: 1px solid #e3e7ed !important;
            }
            .icon_td-Added-F {
              position: absolute;
              top: -7px;
              left: -1px;
              color: #ff984b;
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
      .red {
        position: absolute;
        margin: 2px 0 0 -9px;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 400;
        color: #f00;
      }
    }
  }
}
</style>

<style lang="less"></style>
