<template>
  <!-- 方案和项目组合 -->
  <div class="children-comb-index">
    <ms-headline title="项目组合" class="ms-headline">
      <span class="children-comb-index-icon-btn" @click="portfolioEdit">
        <i class="iconfont icon_op-Edit-F"></i>
        编辑
      </span>
    </ms-headline>
    <div class="children-comb-index-table">
      <el-table class="ms-table" style="width: 100%" ref="table" height="100%" row-key="bhkitmcombiCode" :data="bhkitmcombiList" border stripe>
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column prop="bhkitmcombiName" label="项目组合" min-width="320" header-align="center" align="left">
          <template slot-scope="scope">
            <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter && !scope.row.ifEqu"></i>
            <span class="red" v-if="scope.row.ifMust">*</span>
            <span>{{ scope.row.bhkitmcombiName }}</span>
            <!-- 显示包含停用/停用标记 -->
            <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
            <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
          </template>
        </el-table-column>
        <el-table-column prop="bhkitmcombiCode" label="收费方式" width="110" header-align="center" align="left">
          <template slot-scope="scope">
            <el-select v-if="scope.row.settMethod !== 3" class="ms-select" popper-class="ms-select-popper" style="width: 90px !important" :ref="`selectSettMethod${scope.$index}`" :append-to-body="false" placeholder="请选择" v-model="scope.row.settMethod">
              <el-option v-for="(item, index) in commonJS.settMethods" :key="index" :label="item.value" :value="item.key">{{ item.value }}</el-option>
            </el-select>
            <span v-else>套餐（{{ commonJS.settMethodeFormat(reservationSettMethod) }}）</span>
          </template>
        </el-table-column>
        <el-table-column prop="workInfoList" label="体检类型" min-width="180" header-align="left" align="left" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
          </template>
        </el-table-column>
        <el-table-column prop="" label="" width="1" header-align="left" align="left" show-overflow-tooltip></el-table-column>
      </el-table>
    </div>
    <!-- 项目组合编辑 -->
    <reservation-dialog-comb-index ref="registerDialogComb"></reservation-dialog-comb-index>
  </div>
</template>

<script>
import ReservationDialogCombIndex from '../dialog/comb/Index.vue'
import CommonJS from '@/views/medical/js/common.js'
import Tool from './js/tool'
export default {
  name: 'ChildrenCombIndex',
  components: {
    ReservationDialogCombIndex
  },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      msForm: {
        sex: null,
        crptId: null,
        peTypeList: null
      },
      flag: false,
      index: 1,
      tableDom: null,
      bhkitmcombiList: [],
      asignList: [],
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg')
    }
  },
  watch: {
    bhkitmcombiList: {
      handler(v) {
        if (Tool.portfolioSame(this)) return
        // 设置vuex中危害因素、编辑
        Tool.setVuexBhkcombiList(this)
      },
      deep: true
    },
    // 监听项目组合（非套餐项目组合除外）收费项目的变化
    basicBhkitmcombiList: {
      handler(v) {
        if (Tool.portfolioSame(this)) return
        this.bhkitmcombiList = JSON.parse(JSON.stringify(v))
      },
      deep: true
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
    },
    // 获取vuex中套餐收费方式
    reservationSettMethod() {
      return this.$store.state.Reservation.reservationSettMethod
    },
    // 获取vuex中的体检类型
    reservationPeTypeList() {
      return this.$store.state.Reservation.reservationPeType
    },
    // 套餐中的项目组合集合
    bhkschLists() {
      return this.$store.state.Reservation.reservationBhkitmcombi.bhkschList
    },
    // 危害因素中的项目组合集合
    hazardsList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.hazardsList
    },
    // 后加的项目组合集合
    afterList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.afterList
    },
    // 获取项目组合
    basicBhkitmcombiList() {
      const arr = [...this.afterList, ...this.bhkschLists, ...this.hazardsList]
      // 去重之后的业务项目组合集合
      const newArr = arr.sort(CommonJS.dichotomySort('num'))
      const duplicateList = CommonJS.unique(newArr)
      this.$store.commit('RESERVATION_BHKITMCOMBI', { duplicateList: duplicateList || [] })
      return duplicateList
    }
  },
  created() {},
  mounted() {
    this.$nextTick(() => {
      this.tableDom = this.$refs.table && this.$refs.table.bodyWrapper
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', this.tableScroll)
    })
  },
  methods: {
    // 监听table列表滚动事件
    tableScroll() {
      this.$nextTick(() => {
        this.bhkitmcombiList.some((e, i) => {
          if (this.$refs[`selectSettMethod${i}`]) this.$refs[`selectSettMethod${i}`].blur()
        })
      })
    },
    // 项目组合编辑
    portfolioEdit() {
      // 从父组件获取岗位信息
      const workInfoList = this.$parent.getWorkInfoList()
      this.$refs.registerDialogComb.setShow(workInfoList)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 父组件调用，判断项目组合必选验证
    getBhkitmcombiValidate() {
      this.flag = false
      if (!this.basicBhkitmcombiList.length) {
        this.$msSystem.message(`至少选择一个项目组合`, 'error')
        this.flag = true
      }
      return this.flag
    }
  },
  beforeDestroy() {
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    // 清空数组
    this.bhkitmcombiList && this.bhkitmcombiList.splice(0, this.bhkitmcombiList.length)
    this.asignList && this.asignList.splice(0, this.asignList.length)
  }
}
</script>

<style lang="less" scoped>
.children-comb-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  &-icon-btn {
    display: flex !important;
    align-items: center !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    cursor: pointer !important;
    .iconfont {
      font-size: 16px !important;
      color: #2683eb !important;
      &::before {
        margin-right: 2px !important;
      }
    }
    & + & {
      margin-left: 10px !important;
    }
  }
  .ms-headline {
    border-top: 1px solid #c6cfde;
  }
  &-table {
    flex: 1;
    width: 100%;
    overflow: auto;
    border-bottom: 1px solid #c6cfde;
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
      .el-table__body tr td .cell {
        padding: 0 0 0 8px !important;
      }
    }
    .icon_td-Added-F {
      position: absolute;
      top: -7px;
      left: -1px;
      color: #ff984b;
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
</style>

<style lang="less"></style>
