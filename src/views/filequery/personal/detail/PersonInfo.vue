<template>
  <div class="person-info-index">
    <div class="person-info-index-block">
      <ms-sub-title title="检查结论及建议"></ms-sub-title>
      <div class="person-info-index-content">
        【外科】：四肢关节：异常\n【内科】：内科：缺项未检 \n【神经科】：神经科：缺项未检 \n【眼科】：裸眼视力(左)：不合格\n【皮肤科】：皮肤科：缺项未检 \n【心电图】：心电图：缺项未检 \n【X光摄片】：X光摄片：缺项未检 \n【血常规】：血常规：缺项未检 \n【染色体畸变率分析】：染色体畸变率分析：缺项未检 \n【尿液分析】：尿液分析：缺项未检 \n【耳鼻喉科】：耳鼻喉科：缺项未检 \n【超声】：超声：缺项未检 \n【肺功能】：肺功能：缺项未检 \n【生化检验】：生化检验：缺项未检 \n【甲状腺功能】：甲状腺功能：缺项未检 \n其他科室未见明显异常
      </div>
      <div class="person-info-index-content">
        <div class="label">主检结论:</div>
        <div class="content">主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论</div>
      </div>
      <div class="person-info-index-content">
        <div class="label">处理建议:</div>
        <div class="content">处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议处理建议</div>
      </div>
      <div class="person-info-index-line"></div>
      <div class="person-info-index-row">
        <div class="person-info-index-col" style="flex:1">
          <span>主检医生：王智</span>
        </div>
        <div class="person-info-index-col" style="flex:1">
          <span>主检审核医生：王智</span>
        </div>
      </div>
      <div class="person-info-index-row">
        <div class="person-info-index-col" style="flex:1">
          <span>主检时间：2022-12-12</span>
        </div>
        <div class="person-info-index-col" style="flex:1">
          <span>主检审核时间：2022-12-12</span>
        </div>
      </div>
    </div>
    <div class="person-info-index-block">
      <ms-sub-title title="问诊"></ms-sub-title>
      <table-block class="table-block" title="职业史" style="margin-top:20px">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="起讫时间" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="企业名称" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="部门" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="工种" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="接触危害因素" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="防护设施" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="放射职业史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="起讫时间" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="企业名称" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="部门" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="工种" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="照射时数" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="累计受照剂量" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="既往病史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="疾病名称" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断日期" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断单位" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断单位" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="职业病史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="疾病名称" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断日期" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断单位" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="诊断单位" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="自觉症状">
        <div class="symptom-box">
          <div class="symptom-box-title symptom-box-row">
            <div class="symptom-box-col" style="flex:4">自觉症状</div>
            <div class="symptom-box-col" style="flex:3">症状程度</div>
            <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>

            <div class="symptom-box-col" style="flex:4">自觉症状</div>
            <div class="symptom-box-col" style="flex:3">症状程度</div>
            <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>
          </div>
          <div class="symptom-box-content">
            <div class="symptom-box-row" v-for="(item, index) in ptnsymrcdList" :key="index" style="width:50%">
              <div class="symptom-box-col" style="flex:4">{{ item.symptomName }}</div>
              <div class="symptom-box-col" style="flex:3"></div>
              <div class="symptom-box-col" style="flex:3;"></div>
            </div>
          </div>
        </div>
        <div v-if="ptnsymrcdList.length === 0" style="height: 60px !important;font-size:12px;line-height:60px;color:#909399!important;text-align:center;background:rgba(242,247,249)">暂无数据</div>
      </table-block>
      <table-block class="table-block" title="月经史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="初潮" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="经期" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="周期" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="停经年龄" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="是否经期" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="婚姻史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="结婚日期" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="配偶接触放射线情况" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="配偶职业及健康状况" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="生育史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="现有子女" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="子女健康状况" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="烟酒史">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="吸烟情况" width="88" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="吸烟量 (支/天)" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="烟龄(年)" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="烟龄(月)" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="饮酒情况" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="饮酒量 (ml/天)" min-width="100" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="酒龄(年)" min-width="100" header-align="left" align="left"></el-table-column>
        </el-table>
      </table-block>
      <table-block class="table-block" title="家族史">
        <div class="other-content">无特殊情况</div>
      </table-block>
      <table-block class="table-block" title="其他">
        <div class="other-content">无特殊情况</div>
        <div class="other-content" slot="other" style="border-top: 2px dashed rgba(218, 227, 237, 1);">
          问诊医生：王智 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 问诊时间：2022-12-12
        </div>
      </table-block>
    </div>
    <div class="person-info-index-block">
      <ms-sub-title title="科室"></ms-sub-title>
      <table-block class="table-block" title="身高体重" style="margin-top:20px">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="检查项目" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="检查项目" header-align="left" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="检查项目" header-align="left" align="left"></el-table-column>
        </el-table>
        <div class="other-content" slot="other">
          <div class="person-info-index-content">
            <div class="label">主检结论:</div>
            <div class="content">主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论</div>
          </div>
          <div class="person-info-index-row" style="border-top: 2px dashed rgba(218, 227, 237, 1);">
            <div class="person-info-index-col" style="flex:1">
              <span>检查医生：王智</span>
            </div>
            <div class="person-info-index-col" style="flex:1">
              <span>审核医生：王智</span>
            </div>
          </div>
          <div class="person-info-index-row">
            <div class="person-info-index-col" style="flex:1">
              <span>检查时间：王智</span>
            </div>
            <div class="person-info-index-col" style="flex:1">
              <span>审核时间：王智</span>
            </div>
          </div>
        </div>
      </table-block>

      <table-block class="table-block" title="腹部彩超">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" stripe :header-cell-style="{ textAlign: 'center' }">
          <el-table-column prop="userNo" label="检查项目" header-align="center" align="left"></el-table-column>
          <el-table-column prop="requestIp" label="检查结果" header-align="left" align="left"></el-table-column>
        </el-table>
        <div class="other-content" slot="other">
          <div class="person-info-index-content">
            <div class="label">主检结论:</div>
            <div class="content">主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论主检结论</div>
          </div>
          <div class="person-info-index-row" style="border-top: 2px dashed rgba(218, 227, 237, 1);">
            <div class="person-info-index-col" style="flex:1">
              <span>检查医生：王智</span>
            </div>
            <div class="person-info-index-col" style="flex:1">
              <span>审核医生：王智</span>
            </div>
          </div>
          <div class="person-info-index-row">
            <div class="person-info-index-col" style="flex:1">
              <span>检查时间：王智</span>
            </div>
            <div class="person-info-index-col" style="flex:1">
              <span>审核时间：王智</span>
            </div>
          </div>
        </div>
      </table-block>
    </div>
  </div>
</template>

<script>
import MsSubTitle from '@/views/filequery/personal/detail/components/MsSubTitle'
import TableBlock from '@/views/filequery/personal/detail/components/TableBlock'
export default {
  name: 'personInfo',
  components: { MsSubTitle, TableBlock },
  data() {
    return {
      dataList: [],
      ptnsymrcdList: []
    }
  }
}
</script>

<style lang="less" scoped>
.person-info-index {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  background: #fff;
  &-block {
    padding: 0 20px 8px;
    border-bottom: 1px solid rgba(204, 211, 235, 1);
    .table-block + .table-block {
      border-top: none !important;
    }
  }
  &-content {
    display: flex;
    font-size: 14px;
    line-height: 35px;
    .label {
      flex-shrink: 0;
      margin-right: 5px;
      font-weight: 700;
    }
  }
  &-line {
    margin: 10px 0;
    border-top: 2px dashed rgba(218, 227, 237, 1);
  }
  &-row {
    display: flex;
    line-height: 30px;
  }
  .other-content {
    padding: 0 15px;
    line-height: 30px;
  }
  .symptom-box {
    &-title {
      height: 30px;
      line-height: 30px;
      color: #14285d !important;
      background: #dee6ee !important;
      > div {
        border-bottom: none !important;
      }
    }
    &-content {
      display: flex;
      flex-wrap: wrap;
      width: 100%;
      .flex-line {
        border-right: 1px solid #c6cfde;
      }
    }
    .symptom-box-row {
      display: flex;
      .symptom-box-col {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 5px 10px;
        font-size: 12px;
        color: #202937;
        border-bottom: 1px solid #c6cfde;
        &:nth-child(n + 2) {
          border-left: 1px solid #c6cfde;
        }
      }
    }
  }
}
</style>
