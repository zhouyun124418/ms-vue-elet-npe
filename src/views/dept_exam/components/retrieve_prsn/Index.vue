<template>
  <!-- 左侧体检人员查询 -->
  <div class="query-aside-index">
    <div v-if="!collapse">
      <ms-headline title="检索条件" class style="width: auto">
        <i class="iconfont icon_fr-DoubleLeft-L" @click="collapse = !collapse" />
      </ms-headline>
      <div class="person-screen-search">
        <el-input class="ms-input ms-input-append-button" placeholder="请扫描或输入体检编号" clearable>
          <el-button slot="append" icon="iconfont icon_op-Scan-L" />
        </el-input>
        <el-popover placement="bottom-end" popper-class="person-screen-search-popper" width="344" :visible-arrow="false" trigger="click" :popper-options="boundaries">
          <slot />
          <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="personSearch">检索</el-button>
          <el-button slot="reference" class="ms-button ms-button-icon-28"><i class="iconfont icon_fr-DoubleDown-L" /></el-button>
        </el-popover>
      </div>
      <div class="person-card" v-if="person !== null">
        <div class="person-card-basic">
          <!-- 头像 -->
          <div class="person-card-basic-photo">
            <div class="person-card-basic-photo-empty" />
          </div>
          <div class="person-card-basic-info">
            <div>
              <span class="person-card-basic-info-name">{{ person.emp ? person.emp.personName : '--' }}</span>
              <span>{{ person.age }}岁</span>
            </div>
            <el-divider />
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ person.bhkCode }}</span>
            </div>
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ person.maritalStatus }}</span>
            </div>
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ person.jobState }}</span>
            </div>
            <div>
              <i class="iconfont icon_td-Card-F" />
              <span>{{ person.station }}</span>
            </div>
          </div>
        </div>
        <el-divider />
        <div>
          <div>
            <i class="iconfont icon_td-Card-F" />
            <span>{{ person.crpt ? person.crpt.crptName : '--' }}</span>
          </div>
          <div class="person-card-hazard-factor">
            <i class="iconfont icon_td-Card-F" />
            <span>{{ person.hazardText }}</span>
          </div>
        </div>
      </div>
      <div class="person-list">
        <ms-tab-two :leftContent="'待收表（' + undoneCount + ')'" :rightContent="'已收表（' + finishCount + ')'" @eventActive="eventActive" :active="active"></ms-tab-two>
        <el-table class="ms-table" ref="closeTable" :cell-style="{ cursor: 'pointer' }" :data="personList" @current-change="personSelected" style="width: 100%;" stripe highlight-current-row>
          <el-table-column prop="bhkCode" label="体检编号" width="130" header-align="center" align="left"></el-table-column>
          <el-table-column prop="userName" label="人员姓名" min-width="65" header-align="center" align="left">
            <template slot-scope="scope">
              <span>{{ scope.row.emp ? scope.row.emp.personName : '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="收表人" min-width="65" header-align="center" align="left"></el-table-column>
          <el-table-column prop="date" label="收表时间" min-width="95" header-align="center" align="left"></el-table-column>
        </el-table>
      </div>
    </div>
    <div class="collapsed" v-if="collapse">
      <div class="collapse-button">
        <i class="iconfont icon_fr-DoubleRight-L" @click="collapse = !collapse" />
      </div>
      <div class="collapsed-panel">
        人员检索
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RetrievePrsnIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      // 面板是否折叠
      collapse: false,
      // 选中人员信息
      person: {},
      //人员列表
      personList: [],
      // 默认选中的tab
      active: 0,
      // 已收表数量
      finishCount: 0,
      // 待收表数量
      undoneCount: 0,
      boundaries: null,
    }
  },
  watch: {
    personList(nVal) {
      if (nVal) {
        this.$nextTick(() => {
          this.$refs.closeTable.setCurrentRow(this.personList[0])
        })
      }
    },
  },
  created() {},
  mounted() {
    this.personSearch()
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  methods: {
    personSearch() {
      let data = {
        ifCloseTable: this.active,
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCloseTableList-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.personList = data.bhkList
            this.finishCount = data.finishCount
            this.undoneCount = data.undoneCount
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    /**
     * 人员选中事件
     */
    personSelected(data) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCloseTable-1',
        { rid: data ? data.rid : this.personList[0].rid },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.person = data.bhk
            this.$emit('personSelected', this.person)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    /**
     * 获取人员信息
     */
    personInfo() {
      // this.$emit('personInfo', this.person)
    },
    /**
     * 选中tab下标
     */
    eventActive(index) {
      this.active = index
      this.personSearch()
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.query-aside-index {
  height: 100%;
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

.collapsed {
  width: 23px;
  height: 100%;
  background: linear-gradient(90deg, #f2f7f9, #ffffff);
  position: relative;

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
  width: 100%;
  .ms-input {
    width: 280px !important;
    margin-right: 6px;
  }
}

.person-card {
  width: auto;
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
