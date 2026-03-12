<template>
  <!-- 左侧体检人员查询 -->
  <div class="query-aside-index">
    <div v-show="!collapse" class="not-collapse">
      <ms-headline title="检索条件">
        <i class="iconfont icon_fr-DoubleLeft-L" @click="collapse = !collapse" />
      </ms-headline>
      <div class="person-screen-search">
        <el-input ref="bhkCodeInput" class="ms-input ms-input-append-button" placeholder="请扫描或输入体检编号" v-model="searchObj.bhkCode" clearable @keyup.enter.native="bhkCodeScan">
          <el-button slot="append" icon="iconfont icon_op-Scan-L" />
        </el-input>
        <el-popover :popper-options="boundaries" placement="bottom-end" popper-class="person-screen-search-popper" width="344" :visible-arrow="false" trigger="click">
          <el-form class="ms-form" ref="personForm" :model="searchObj" label-position="right">
            <el-form-item label-width="65px" label="企业：">
              <unit-index :innerWidth="253" ref="unitSelect" />
            </el-form-item>
            <el-form-item label-width="65px" label="登记日期：">
              <el-date-picker style="width:118px !important;" v-model="searchObj.rcdDateStart" class="ms-date-picker" popper-class="ms-date-picker-popper" align="left" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
              -
              <el-date-picker style="width:118px !important;" v-model="searchObj.rcdDateEnd" class="ms-date-picker" popper-class="ms-date-picker-popper" align="left" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
            </el-form-item>
            <el-form-item label-width="65px" label="体检日期：">
              <el-date-picker style="width:118px !important;" v-model="searchObj.peDateStart" class="ms-date-picker" popper-class="ms-date-picker-popper" align="left" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
              -
              <el-date-picker style="width:118px !important;" class="ms-date-picker" v-model="searchObj.peDateEnd" popper-class="ms-date-picker-popper" align="left" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
            </el-form-item>
          </el-form>
          <slot />
          <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="personSearch">
            检索
          </el-button>
          <el-button slot="reference" class="ms-button ms-button-icon-28">
            <i class="iconfont icon_fr-DoubleDown-L" />
          </el-button>
        </el-popover>
      </div>
      <div class="person-card" v-if="selectedPerson !== null">
        <div class="person-card-basic">
          <!-- 头像 -->
          <div class="person-card-basic-photo">
            <div class="person-card-basic-photo-empty" v-if="selectedPerson.photo === ''" />
            <img :src="api + selectedPerson.photo" v-else />
          </div>
          <div class="person-card-basic-info">
            <div>
              <span class="person-card-basic-info-name">{{ selectedPerson.personName }}</span>
              <i class="iconfont icon_td-Man-L person-card-basic-info-male" v-if="selectedPerson.sex === '10010001'" />
              <i class="iconfont icon_td-Woman-L person-card-basic-info-female" v-else-if="selectedPerson.sex === '10010002'" />
              <span>{{ selectedPerson.age }}岁</span>
            </div>
            <el-divider />
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ selectedPerson.bhkCode }}</span>
            </div>
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ selectedPerson.maritalStatusName }}</span>
            </div>
            <div v-if="selectedPerson.workInfo !== null && selectedPerson.workInfo.workStateName !== ''">
              <i class="iconfont icon_td-Card-F" />
              <span>{{ selectedPerson.workInfo.workStateName }}</span>
            </div>
            <div v-if="selectedPerson.workInfo !== null && selectedPerson.workInfo.workTypeName !== ''">
              <i class="iconfont icon_td-Card-F" />
              <span>{{ selectedPerson.workInfo.workTypeName }}</span>
            </div>
          </div>
        </div>
        <el-divider />
        <div>
          <div v-if="selectedPerson.workCrpt !== null">
            <i class="iconfont icon_td-Card-F" />
            <span>{{ selectedPerson.workCrpt.crptName }}</span>
          </div>
          <div class="person-card-hazard-factor" v-if="selectedPerson.workInfo !== null">
            <i class="iconfont icon_td-Card-F" />
            <span>{{ selectedPerson.workInfo.expoHazards }}</span>
          </div>
        </div>
      </div>
      <div class="person-list">
        <el-table class="ms-table" ref="personTable" :data="personList" row-key="bhkCode" @current-change="personSelected" style="width: 100%;" height="100%" border stripe highlight-current-row>
          <el-table-column prop="bhkCode" label="体检编号" width="150" header-align="center" align="center" />
          <el-table-column prop="personName" label="人员姓名" min-width="150" header-align="center" align="left" />
        </el-table>
      </div>
    </div>
    <div class="collapsed" v-show="collapse" @click="collapse = !collapse">
      <div class="collapse-button">
        <i class="iconfont icon_fr-DoubleRight-L" />
      </div>
      <div class="collapsed-panel">
        人员检索
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'QueryAsideIndex',
  props: {
    selectedPerson: Object, //选中人员
    personList: Array, //人员列表
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      collapse: false, //面板是否折叠
      boundaries: null,
      searchObj: {
        bhkCode: '',
        perCrptId: null,
        rcdDateStart: null,
        rcdDateEnd: null,
        peDateStart: null,
        peDateEnd: null,
      },
      boundaries: null,
    }
  },
  watch: {
    personList(val) {
      if (val !== null && val.length > 0) {
        this.$refs.personTable.setCurrentRow(this.personList[0])
      }
    },
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    this.bhkCodeFocus()
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  methods: {
    /**
     * 重置查询条件
     */
    conditionReset() {
      this.$refs.unitSelect.setEchoCrptId(null)
      this.$refs.personForm.resetFields()
    },
    /**
     * 人员查询
     */
    personSearch() {
      let crpt = this.$refs.unitSelect.getCrpt()
      if (crpt !== null) {
        this.searchObj.perCrptId = crpt.rid
      } else {
        this.searchObj.perCrptId = null
      }
      this.$emit('personSearch', this.searchObj)
    },
    /**
     * 人员选中事件
     * @param val 被选中人员
     */
    personSelected(val) {
      this.$emit('personSelected', val)
    },
    /**
     *  根据体检编号变更选中行
     */
    changeCurrentSelect(bhkCode) {
      this.personList.filter(e => {
        if (e.bhkCode === bhkCode) {
          this.$refs.personTable.setCurrentRow(e)
          return
        }
      })
    },
    /**
     * 体检编号扫描
     */
    bhkCodeScan() {
      this.$emit('bhkCodeScan', this.searchObj.bhkCode)
      this.searchObj.bhkCode = null
    },
    /**
     * 光标聚焦体检编号
     */
    bhkCodeFocus() {
      this.collapse = false
      this.$refs.bhkCodeInput.focus()
    },
    //取消折叠
    cancelCollapse() {
      this.collapse = false
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.query-aside-index {
  height: 100%;
  max-width: 344px;
}

.iconfont {
  color: #76859f;
  cursor: pointer;
}

.ms-headline {
  position: relative;

  .iconfont {
    position: absolute;
    right: 8px;
  }
}

.not-collapse {
  height: 100%;
}

.collapsed {
  width: 23px;
  height: 100%;
  background: linear-gradient(90deg, #f2f7f9, #ffffff);
  position: relative;
  cursor: pointer;

  .collapse-button {
    width: 100%;
    text-align: center;
    padding-top: 8px;
  }

  .collapsed-panel {
    font-size: 12px;
    font-family: 'Harmony Bold', 'Microsoft YaHei', '微软雅黑';
    font-weight: 600;
    color: #22548c;
    line-height: 14px;
    text-align: center;
    position: absolute;
    top: calc(50% - 120px);
  }
}

.person-screen-search {
  display: inline-flex;
  padding: 8px 12px;

  .ms-input {
    width: 280px !important;
    margin-right: 6px;
  }
}

.person-card {
  width: 100%;
  border-top: 1px solid #c6cfde;
  padding: 12px;
  font-size: 12px;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  font-weight: 400;
  text-align: left;
  color: #202937;
  line-height: 24px;

  .el-divider {
    background-color: #c6cfde !important;
    margin: 6px 0 !important;
  }

  .iconfont {
    height: fit-content;
    vertical-align: middle;
    margin-right: 8px;
    color: #2683eb;
  }

  &-basic {
    display: inline-flex;
    width: 100%;

    &-photo {
      width: 100px;
      height: 131px;
      display: inline-flex;
      position: relative;

      &-empty {
        width: 100%;
        height: 100%;
        top: 50%;
        left: 50%;
        position: absolute;
        background: url('../../../../assets/images/img_photo.png') no-repeat;
        background-size: 100% 100%;
        transform: translate(-50%, -50%);
      }
    }

    &-info {
      width: calc(100% - 100px);
      padding-left: 12px;

      &-name {
        font-size: 14px;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-weight: 500;
        text-align: left;
        color: #244e7d;
      }

      &-male {
        margin: 0 6px;
        color: #75b9eb !important;
        font-weight: bold !important;
      }

      &-female {
        margin: 0 6px;
        color: deeppink !important;
        font-weight: bold !important;
      }

      &-item {
        display: block;
      }
    }
  }

  &-hazard-factor {
    display: inline-flex;

    span {
      overflow: hidden;
      word-wrap: break-word;
      word-break: break-all;
      max-height: 48px;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  }
}

.person-list {
  max-height: calc(100% - 372px);
  border-top: 1px solid #c6cfde;
  border-bottom: 1px solid #c6cfde;
}
</style>

<style lang="less">
.person-screen-search-popper {
  margin-top: 8px !important;
  left: 0 !important;
  background: #f2f7f9;
  border-radius: 0 !important;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
  padding: 8px 12px !important;

  .ms-button {
    width: 100% !important;
  }
}
</style>
