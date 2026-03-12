<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 340px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item label-width="60px" label="企业名称" v-if="ifCrptProg == 0">
          <!-- <unit-index :innerWidth="262" ref="unitindex" @eventCrptChange="eventCrptChange" :clearable="true"></unit-index> -->
          <!-- <ms-select-business-multiple :innerWidth="262" :ref="selectBusinessListRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="crptName"></ms-select-business-multiple> -->
          <el-input style="width:262px !important;" class="ms-input" v-model="msForm.crptNameLike" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="60px" label="体检类型">
          <ms-select-business-multiple :ref="peTypeRef" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="262" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
        </el-form-item>
        <el-form-item label-width="60px" label="套餐渠道">
          <el-select class="ms-select" popper-class="ms-select-popper" style="width: 262px !important;" multiple v-model="msForm.bhkschditchList" placeholder="请选择" clearable>
            <el-option :label="item.name" :value="item.bhkschditch" v-for="(item, index) in ditchList" :key="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="60px" label="审核状态" prop="checkList" style="margin-bottom:0 !important" v-if="isReview">
          <el-checkbox-group v-model="checkList">
            <el-checkbox class="ms-checkbox" :label="0">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="1">已审核</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="confirmSearch">检索</el-button>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import * as _ from 'lodash'
export default {
  name: 'SearchTermIndex',
  props: {
    ifCrptProg: {
      require: true,
      type: Number,
      default: 0
    },
    isReview: {
      require: false,
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      peTypeRef: this.$msSystem.uuid(),
      msForm: {
        crptNameLike: '',
        peTypeList: [],
        bhkschditchList: [],
        ifExve: true
      },
      checkList: [1],
      rules: {},
      ditchList: [], // 套餐渠道
      termEditing: true,
      currentPage: 1,
      oldcurrentPage: 1,
      packagePercent: 0,
      selectBusinessListRef: 'selectBusinessList_' + this.$msSystem.uuid()
    }
  },
  watch: {
    checkList: {
      handler(list) {
        if (this.isReview) {
          if (list.length == 2 || list.length == 0) {
            this.msForm.ifExve = ''
          }
          if (list.length == 1) {
            if (list[0] == 0) {
              this.msForm.ifExve = false
            }
            if (list[0] == 1) {
              this.msForm.ifExve = true
            }
          }
        } else {
          this.msForm.ifExve = ''
        }
      },
      deep: true
    },
    isReview: {
      handler(val) {
        if (!val) {
          this.checkList = []
        } else {
          this.checkList = [1]
        }
      },
      immediate: true
    }
  },
  created() {
    // 获取套餐渠道
    this.getDitchList()
  },
  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs[this.peTypeRef] && this.$refs[this.peTypeRef].setDataList(data)
    })
    // this.getCrptList()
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
    // getCrptList() {
    //   this.$msSystem.get(this.api + '/npe/getCrptList-1', { rid: '' }, true, true, res => {
    //     if (res.type == '00') {
    //       this.$nextTick(() => this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].setDataList(res.crptList))
    //     }
    //   })
    // },
    // 设置套餐渠道
    getDitchList(data) {
      this.$msSystem.get(this.api + '/npe/getBhkschDitchList-1', {}, true, true, res => {
        if (res.type == '00') {
          this.ditchList = res.ditchList
        }
      })
    },

    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs[this.peTypeRef] && this.$refs[this.peTypeRef].getDataList()
      this.msForm.peTypeList = arr.map(e => e.key)
    },

    // 获取企业名称
    eventCrptChange() {
      const res = this.$refs.unitindex && this.$refs.unitindex.getCrpt()
      this.msForm.crptNameLike = (res && res.crptName) || ''
    },

    // 确认搜索
    confirmSearch() {
      this.$emit('eventSearch')
    },

    // 还原查询条件
    resetSearch() {
      this.$refs['unitindex'] && this.$refs['unitindex'].setEchoCrptId('')
      this.$refs[this.peTypeRef] && this.$refs[this.peTypeRef].setEchoDataKeyList([])
      this.msForm.crptNameLike = ''
      this.msForm.peTypeList = []
      this.msForm.bhkschditchList = []
      this.checkList = [1]
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  top: 40px !important;
  right: 1px !important;
  left: 0 !important;
  z-index: 1001 !important;
  padding: 10px 0 !important;
  text-align: center !important;
  background: #f2f7f9 !important;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4) !important;
  .ms-form {
    display: flex !important;
    justify-content: center !important;
    .ms-radio + .ms-radio {
      margin-left: 6px !important;
    }
  }
  .ms-button-text-icon-28 {
    margin-top: 0 !important;
    & > :first-child {
      margin-right: 2px !important;
      font-size: 13px !important;
    }
  }
}
</style>

<style lang="less"></style>
