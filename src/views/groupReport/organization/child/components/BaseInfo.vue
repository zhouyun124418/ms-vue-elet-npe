<template>
  <div class="baseInfoIndex">
    <div class="title">
      {{ groupReport.accUnitName }}
    </div>
    <div class="content">
      <el-row>
        <el-col :span="10" class="block">
          <span class="dot"></span>
          <span class="num">报告编号：</span>
          <span class="smcontent">{{ groupReport.reportCode }}</span>
        </el-col>
        <el-col :span="14" class="block">
          <span class="dot"></span>
          <span class="num">体检总人数：</span>
          <span class="smcontent">{{ groupReport.totalNum }}人</span>
        </el-col>
        <el-col :span="10" class="block">
          <span class="dot"></span>
          <span class="num">体检机构：</span>
          <span class="smcontent">{{ groupReport.insUnitName }}</span>
        </el-col>
        <el-col :span="14" class="block">
          <span class="dot"></span>
          <span class="num">男性人数：</span>
          <span class="smcontent">{{ groupReport.manNum }}人</span>
        </el-col>
        <el-col :span="10" class="block">
          <span class="dot"></span>
          <span class="num">体检日期：</span>
          <span class="smcontent">
            {{ this.$msSystem.formatDate(groupReport.peDateStart, 'YYYY-MM-DD') }}
            至
            {{ this.$msSystem.formatDate(groupReport.peDateEnd, 'YYYY-MM-DD') }}
          </span>
        </el-col>
        <el-col :span="14" class="block">
          <span class="dot"></span>
          <span class="num">女性人数：</span>
          <span class="smcontent">{{ groupReport.womenNum }}人</span>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
export default {
  name: 'BaseInfo',
  props: { rid: {} },
  data() {
    return {
      api: this.$store.state.api,
      groupReport: {}
    }
  },
  watch: {
    rid: {
      handler() {
        this.getGroupReport()
      },
      immediate: true
    }
  },
  methods: {
    getGroupReport() {
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, ({ type, groupReport }) => {
        if (type === '00') {
          this.groupReport = groupReport
        }
      })
    }
  },
  mounted() {}
}
</script>
<style lang="less" scoped>
.baseInfoIndex {
  padding: 20px 18px 0;
  .title {
    font-size: 16px;
    font-weight: 500;
    line-height: 18px;
    color: #191919;
    text-align: left;
  }
  .content {
    margin-top: 20px;
    .block {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      .dot {
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-right: 8px;
        background: #ff9d06;
        border-radius: 50%;
      }
      .num {
        font-size: 14px;
        font-weight: 400;
        line-height: 14px;
        color: #5a6a83;
        text-align: right;
      }
      .smcontent {
        font-size: 14px;
        font-weight: 400;
        line-height: 14px;
        color: #191919;
        text-align: left;
      }
    }
  }
}
/deep/.ms-table .el-table__body tr td {
  border: none !important;
}
</style>
