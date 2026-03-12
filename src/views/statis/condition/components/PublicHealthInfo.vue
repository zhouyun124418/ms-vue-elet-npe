<template>
  <div class="info-box">
    <ms-scrollbar-y style="width:100%;height:100%">
      <div class="info-box-tip">
        <div class="tag"></div>
        基本信息
      </div>
      <div class="info-box-content">
        <div class="row">
          <div class="col" style="flex:1">
            <div class="label">人员姓名:</div>
            <div class="content text-content">{{ bhkInfo.personName || '--' }}</div>
          </div>
          <div class="col" style="flex:1">
            <div class="label">年龄:</div>
            <div class="content text-content">{{ bhkInfo.age || '--' }}</div>
          </div>
          <div class="col" style="flex:1">
            <div class="label">民族:</div>
            <div class="content text-content">{{ getUserNation(bhkInfo.userNation) }}</div>
          </div>
          <div class="col" style="flex:2">
            <div class="label">联系电话:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="$msSm.sm4JsDecrypt(bhkInfo.mobileTel ? bhkInfo.mobileTel : '')" placement="top-start" :disabled="bhkInfo.mobileTel == undefined">
                <span>
                  {{ bhkInfo.mobileTel ? $msSm.sm4JsDecrypt(bhkInfo.mobileTel) : '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1">
            <div class="label">性别:</div>
            <div class="content text-content">{{ getSex(bhkInfo.sex) }}</div>
          </div>
          <div class="col" style="flex:1">
            <div class="label">身份证号:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="$msSm.sm4JsDecrypt(bhkInfo.idc ? bhkInfo.idc : '')" placement="top-start" :disabled="bhkInfo.idc == undefined">
                <span>
                  {{ bhkInfo.idc ? $msSm.sm4JsDecrypt(bhkInfo.idc) : '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
          <div class="col" style="flex:1">
            <div class="label">社保编号:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="$msSm.sm4JsDecrypt(bhkInfo.peCode || '')" placement="top-start" :disabled="bhkInfo.peCode == undefined">
                <span>
                  {{ bhkInfo.idc ? $msSm.sm4JsDecrypt(bhkInfo.peCode) : '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
          <div class="col" style="flex:2">
            <div class="label">家庭住址:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="bhkInfo.familyAddr" placement="top-start" :disabled="bhkInfo.familyAddr == undefined">
                <span>
                  {{ bhkInfo.familyAddr || '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1">
            <div class="label">备注:</div>
            <div class="text-content">
              <el-tooltip class="item" :content="bhkInfo.rmk" placement="top-start" :disabled="bhkInfo.rmk == undefined">
                <span>
                  {{ bhkInfo.rmk || '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
        </div>
      </div>
      <div class="info-box-tip">
        <div class="tag"></div>
        一般情况
      </div>
      <div class="info-box-content">
        <div class="row">
          <div class="col" style="flex:1;padding:0">
            <div class="label">症状:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="getSymdesc(exmitmphInfo.exmsymList)" placement="top-start" :disabled="exmitmphInfo.exmsymList == undefined || exmitmphInfo.exmsymList.length == 0">
                <span>
                  {{ getSymdesc(exmitmphInfo.exmsymList) }}
                </span>
              </el-tooltip>
            </div>
          </div>
          <el-divider direction="vertical" class="vertical-line"></el-divider>
          <div class="col" style="flex:1;padding:0">
            <div class="label">老年人健康状态自我评估:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="jkztzwpg[exmitmphInfo.jkztzwpg - 1]" placement="top-start" :disabled="exmitmphInfo.jkztzwpg == undefined">
                <span>
                  {{ exmitmphInfo.jkztzwpg ? jkztzwpg[exmitmphInfo.jkztzwpg - 1] : '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;padding:0">
            <div class="label">老年人认知功能:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="exmitmphInfo.rznl ? rznl[exmitmphInfo.rznl - 1] + (exmitmphInfo.rznl == 2 ? '(' + exmitmphInfo.jyzlztjc + '分)' : '') : ''" placement="top-start" :disabled="exmitmphInfo.rznl === undefined">
                <span>{{ exmitmphInfo.rznl ? rznl[exmitmphInfo.rznl - 1] : '--' }}{{ exmitmphInfo.rznl == 2 ? '(' + exmitmphInfo.jyzlztjc + '分)' : '' }}</span>
              </el-tooltip>
            </div>
          </div>
          <el-divider direction="vertical" class="vertical-line"></el-divider>
          <div class="col" style="flex:1">
            <div class="label">老年人情感状态:</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="exmitmphInfo.qgzt ? rznl[exmitmphInfo.qgzt - 1] + (exmitmphInfo.qgzt == 2 ? '(' + exmitmphInfo.yypfjc + '分)' : '') : ''" placement="top-start" :disabled="exmitmphInfo.qgzt === undefined">
                <span>{{ exmitmphInfo.qgzt ? rznl[exmitmphInfo.qgzt - 1] : '--' }}{{ exmitmphInfo.qgzt == 2 ? '(' + exmitmphInfo.yypfjc + '分)' : '' }}</span>
              </el-tooltip>
            </div>
          </div>
        </div>
      </div>
      <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe highlight-current-row :cell-style="cellStyle">
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <!-- <el-table-column prop="userNo" label="编号" width="88" header-align="center" align="center">
          <template slot-scope="scope">
            {{ scope.$index + 1 }}
          </template>
        </el-table-column> -->
        <el-table-column prop="evalTitle" label="老年人生活自理能力评估" min-width="100" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="evalTitle" label="程度等级" header-align="center">
          <el-table-column label="可自理" width="100" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.kzl.desc }}
            </template>
          </el-table-column>
          <el-table-column label="轻度依赖" width="100" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.qdyl.desc }}
            </template>
          </el-table-column>
          <el-table-column label="中度依赖" width="100" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.zdyl.desc }}
            </template>
          </el-table-column>
          <el-table-column label="不能自理" width="100" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.bkzl.desc }}
            </template>
          </el-table-column>
          <el-table-column label="评分" width="100" header-align="center" align="center">
            <template slot-scope="scope">
              {{ scope.row.score }}
            </template>
          </el-table-column>
        </el-table-column>
      </el-table>
      <div style="height:24px;padding-right:10px;font-size:12px;line-height: 24px;text-align:right;background:#fff">
        <span class="text-content" style="margin-right:10px">总分</span>
        <span style="color:rgba(222, 75, 75, 1)">{{ totalScore }}</span>
      </div>
      <div class="info-box-tip">
        <div class="tag"></div>
        生活方式
      </div>
      <div class="info-box-content">
        <div class="row">
          <div class="col" style="flex:1;">
            <div class="label">体育锻炼：</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="dlpl[exmitmphInfo.dlpl - 1]" placement="top-start" :disabled="exmitmphInfo.dlpl == undefined">
                <span>
                  {{ exmitmphInfo.dlpl ? dlpl[exmitmphInfo.dlpl - 1] : '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
          <div class="col" style="flex:1;">
            <span class="label">每次锻炼时间(分钟)：</span>
            <div class="content text-content">
              {{ exmitmphInfo.mcdlsj || '--' }}
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;">
            <span class="label">坚持锻炼时间(年):</span>
            <div class="content text-content">
              {{ exmitmphInfo.jcdlsj || '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">锻炼方式：</div>
            <div class="content text-content">
              <el-tooltip class="item" :content="exmitmphInfo.dlfs" placement="top-start" :disabled="exmitmphInfo.dlfs == undefined">
                <span>
                  {{ exmitmphInfo.dlfs || '--' }}
                </span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;">
            <div class="label">饮食习惯:</div>
            <div class="content text-content">
              {{ getExmitmyssg(exmitmphInfo.exmitmyssgList) }}
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;">
            <div class="label">吸烟情况:</div>
            <div class="content text-content">
              {{ getSmksta(exmitmphitmsmkwinInfo.smksta) }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">日吸烟量(支):</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.smkdayble || '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">开始吸烟年龄(岁):</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.kssynl || '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">戒烟年龄(岁):</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.jynl || '--' }}
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;">
            <div class="label">饮酒情况:</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.winsta ? winsta[exmitmphitmsmkwinInfo.winsta - 1] : '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">日饮酒量(两):</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.windaymlx || '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">开始饮酒年龄(岁):</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.ksyjnl || '--' }}
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">近一年内是否醉酒:</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.ifJynnsfzj ? '是' : '否' }}
            </div>
          </div>
        </div>
        <div class="row" v-if="exmitmphitmsmkwinInfo.winsta != 1">
          <div class="col" style="flex:1;">
            <div class="label">饮酒种类:</div>
            <div class="content text-content">
              {{ getWinstaType(exmitmphitmsmkwinInfo.exmitmyjzlList) }}
            </div>
          </div>
          <div class="col" style="flex:3;">
            <div class="label">是否戒酒:</div>
            <div class="content text-content">
              {{ exmitmphitmsmkwinInfo.ifSfjj ? '是' : '否' }}
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col" style="flex:1;">
            <div class="label">职业病危害接触史：</div>
            <div class="content text-content">
              <span v-if="!exmzybwhysjcsInfo.ifYwzybwhysjcs">无</span>
              <span v-else>
                有
              </span>
            </div>
          </div>
          <div class="col" style="flex:1;">
            <div class="label">工种:</div>
            <div class="content text-content">
              {{ getWorkType(exmzybwhysjcsInfo.workType) }}
            </div>
          </div>
          <div class="col" style="flex:2;">
            <div class="label">从业时间(年):</div>
            <div class="content text-content">
              {{ exmzybwhysjcsInfo.cysj }}
            </div>
          </div>
        </div>
      </div>
      <el-table v-if="exmzybwhysjcsInfo.ifYwzybwhysjcs" class="ms-table" style="width: 100%;" row-key="rid" :row-style="{ height: '32px' }" :data="factorsDataList" border stripe highlight-current-row>
        <el-table-column prop="name" label="毒物种类" width="100" header-align="center" align="center"></el-table-column>
        <el-table-column prop="poisondetails" label="毒物详情" header-align="center" align="center"></el-table-column>
        <el-table-column prop="ifmeasures" label="有无防护措施" width="110" header-align="center" align="center">
          <template slot-scope="scope">
            {{ scope.row.ifmeasures ? '有' : '无' }}
          </template>
        </el-table-column>
        <el-table-column prop="measuresdetails" label="措施详情" header-align="center" align="center"></el-table-column>
      </el-table>
      <div class="info-box-tip">
        <div class="tag"></div>
        健康问题
      </div>
      <div class="info-box-subtip">
        现存主要健康问题
      </div>
      <el-table class="ms-table" style="width: 100%;margin-bottom:20px" row-key="rid" :row-style="{ height: '32px' }" :data="diseaseDataList" border stripe highlight-current-row>
        <el-table-column prop="name" label="疾病类型" width="200" header-align="center" align="center"></el-table-column>
        <el-table-column prop="poisondetails" label="未发现" header-align="center" align="center" width="80">
          <template slot-scope="scope">
            {{ scope.row.checked ? '有' : '无' }}
          </template>
        </el-table-column>
        <el-table-column prop="ifmeasures" label="具体疾病" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow:hidden;text-overflow:ellipsis" v-if="scope.row.content">{{ scope.row.content }}</div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-subtip">
        住院史
      </div>
      <el-table class="ms-table" style="width: 100%;margin-bottom:20px" row-key="rid" :row-style="{ height: '32px' }" :data="exmitmphInfo.exmhospitalizationList" border stripe highlight-current-row>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column prop="rydat" label="入院日期" width="100" header-align="center" align="center">
          <template slot-scope="scope">
            {{ scope.row.rydat ? scope.row.rydat.split(' ')[0] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="cydat" label="出院日期" header-align="center" align="center" width="100">
          <template slot-scope="scope">
            {{ scope.row.cydat ? scope.row.cydat.split(' ')[0] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="causeinfo" label="原因" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="hospnam" label="医疗机构名称" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="mdclrcrdnum" label="病案号" header-align="center" align="center" show-overflow-tooltip width="150"></el-table-column>
      </el-table>
      <div class="info-box-subtip">
        家庭病床史
      </div>
      <el-table class="ms-table" style="width: 100%;margin-bottom:20px" row-key="rid" :row-style="{ height: '32px' }" :data="exmitmphInfo.exmfmlysckbdhstryList" border stripe highlight-current-row>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column prop="bedbulddat" label="建床日期" width="100" header-align="center" align="center">
          <template slot-scope="scope">
            {{ scope.row.bedbulddat ? scope.row.bedbulddat.split(' ')[0] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="wthdrwldat" label="撤床日期" header-align="center" align="center" width="100">
          <template slot-scope="scope">
            {{ scope.row.wthdrwldat ? scope.row.wthdrwldat.split(' ')[0] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="causeinfo" label="原因" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="hospnam" label="医疗机构名称" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="mdclrcrdnum" label="病案号" header-align="center" align="center" show-overflow-tooltip width="150"></el-table-column>
      </el-table>
      <div class="info-box-subtip">
        主要用药情况
      </div>
      <el-table class="ms-table" style="width: 100%;margin-bottom:20px" row-key="rid" :row-style="{ height: '32px' }" :data="exmitmphInfo.exmdrugsList" border stripe highlight-current-row>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column prop="drugsnam" label="药物名称" width="200" header-align="center" align="center"></el-table-column>
        <el-table-column prop="drugsusage" label="用法" header-align="center" align="center"></el-table-column>
        <el-table-column prop="drugsdosage" label="用量" header-align="center" align="center" show-overflow-tooltip width="150">
          <template slot-scope="scope">
            <!-- {{ scope.row.drugsdosage ? (scope.row.drugsdosageunit == 1 ? '每日' + scope.row.drugsdosage + '次' : '每次' + scope.row.drugsdosage + scope.row.drugsdosageunitval) : '--' }} -->
            {{ scope.row.dosageSituation ? scope.row.dosageSituation + scope.row.drugsdosageunitval : scope.row.drugsdosage ? (scope.row.drugsdosageunit == 1 ? '每日' + scope.row.drugsdosage + '次' : '每次' + scope.row.drugsdosage + scope.row.drugsdosageunitval) : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="hospnam" label="用药时间" header-align="center" align="center" show-overflow-tooltip width="150">
          <template slot-scope="scope">
            {{ scope.row.mdctntime ? scope.row.mdctntime + unitList[scope.row.mdctntimeunit - 1] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="mdclrcrdnum" label="服药依从性" header-align="center" align="center" show-overflow-tooltip width="150">
          <template slot-scope="scope">
            {{ scope.row.mdctncmpl ? (scope.row.mdctncmpl == 1 ? '规律' : scope.row.mdctncmpl == 2 ? '间断' : '不服药') : '--' }}
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-subtip">
        非免疫规划预防接种史
      </div>
      <el-table class="ms-table" style="width: 100%;margin-bottom:20px" row-key="rid" :row-style="{ height: '32px' }" :data="exmitmphInfo.exmnonimprvathstryList" border stripe highlight-current-row>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column prop="vccnnam" label="刑侦" header-align="center" align="center"></el-table-column>
        <el-table-column prop="vccndat" label="接种日期" header-align="center" align="center">
          <template slot-scope="scope">
            {{ scope.row.vccndat ? scope.row.vccndat.split(' ')[0] : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="vccninstn" label="接种机构" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.vccninstn || '--' }}
          </template>
        </el-table-column>
      </el-table>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'PublicHealthInfo',
  props: ['exmitmphInfo', 'parameterPgsxList'],
  components: {},
  data() {
    return {
      bhkInfo: {},
      userNationList: [],
      symList: [],
      jkztzwpg: ['满意', '基本满意', '说不清楚', '不太满意', '不满意'],
      rznl: ['粗筛阴性', '粗筛阳性'],
      dlpl: ['每天', '每周一次以上', '偶尔', '不锻炼'],
      exmitmyList: [' 荤素均衡', '荤食为主', '素食为主', '嗜盐', '嗜油', '嗜糖'],
      winsta: ['从不', '偶尔', '经常', '每天'],
      winstaTypeList: ['白酒', '啤酒', '红酒', '黄酒', '其他'],
      naoList: ['缺血性卒中', '脑出血', '蛛网膜下腔出血', '短暂性脑缺血发作', '其他'],
      shenList: ['糖尿病肾病', '肾功能衰竭', '急性肾炎', '慢性肾炎', '其他'],
      yanList: ['视网膜出血或渗出', '视乳头水肿', '白内障', '其他'],
      xueList: ['夹层动脉瘤', '动脉闭塞性疾病', '其他'],
      xinList: ['心肌梗死', '心绞痛', '冠状动脉血运重建', '充血性心力衰竭', '心前区疼痛', '其他'],
      dataList: [],
      totalScore: 0,
      exmitmphitmsmkwinInfo: {},
      workTypeList: [],
      exmzybwhysjcsInfo: {},
      exmhealproInfo: {},
      unitList: ['年', '月', '日'],
      factorsDataList: [
        { name: '粉尘', poisondetails: '', ifmeasures: false, measuresdetails: '' },
        { name: '放射物质', poisondetails: '', ifmeasures: false, measuresdetails: '' },
        { name: '物理因素', poisondetails: '', ifmeasures: false, measuresdetails: '' },
        { name: '化学物质', poisondetails: '', ifmeasures: false, measuresdetails: '' },
        { name: '其他', poisondetails: '', ifmeasures: false, measuresdetails: '' }
      ],
      diseaseDataList: [
        { name: '脑血管疾病', checked: false, content: '' },
        { name: '肾脏疾病', checked: false, content: '' },
        { name: '心脏疾病', checked: false, content: '' },
        { name: '血管疾病', checked: false, content: '' },
        { name: '眼部疾病', checked: false, content: '' },
        { name: '神经系统疾病', checked: false, content: '' },
        { name: '高血压疾病', checked: false, content: '' },
        { name: '糖尿病疾病', checked: false, content: '' },
        { name: '其他系统疾病', checked: false, content: '' }
      ]
    }
  },
  mounted() {
    this.getCacheData()
  },
  watch: {
    exmitmphInfo: {
      handler(obj) {
        this.bhkInfo = obj.bhkInfo || {}
        this.exmitmphitmsmkwinInfo = obj.exmitmphitmsmkwinInfo || {} //烟酒
        this.exmzybwhysjcsInfo = obj.exmzybwhysjcsInfo || {} //问诊公卫职业病危害因素接触史
        this.exmhealproInfo = obj.exmhealproInfo || {} //健康问题
        this.getFactorsTableList()
        this.getDiseaseTableList()
      },
      deep: true
    },
    parameterPgsxList: {
      handler(obj) {
        setTimeout(() => {
          this.getTableList()
        }, 500)
      },
      deep: true
    }
  },
  methods: {
    cellStyle({ row, column, rowIndex, columnIndex }) {
      if (row.score !== '' && columnIndex === row.column) {
        return 'z-index:10;color:#007F4C !important;background: #f1fcfe !important;'
      }
    },
    getCacheData() {
      //获取民族
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_NATIONAL.key, res => {
        this.userNationList = res
      })

      // 获取症状数据
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_SYMPTOM.key, success => {
        this.symList = success
      })
      // 获取工种
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_WORK.key, res => {
        this.workTypeList = res
      })
    },
    //获取表格数据
    getTableList() {
      let alreadySelectRid = ''
      if (this.exmitmphInfo?.exmitmphpgsxList && this.exmitmphInfo?.exmitmphpgsxList.length) {
        alreadySelectRid = this.exmitmphInfo?.exmitmphpgsxList.map(it => it.pgsxlvId)
      }
      this.dataList = []
      this.totalScore = 0
      this.parameterPgsxList.forEach(item => {
        if (!alreadySelectRid) {
          this.dataList.push({
            rid: item.rid,
            evalTitle: item.evalTitle,
            kzl: {},
            qdyl: {},
            zdyl: {},
            bkzl: {},
            score: '',
            column: ''
          })
        } else {
          let kzl = {},
            qdyl = {},
            zdyl = {},
            bkzl = {},
            score = '',
            column = ''
          item.parameterPgsxlvList.forEach(it => {
            // if (alreadySelectRid.includes(it.rid)) {
            switch (it.pgsxlv) {
              case 1:
                kzl.desc = it.pgsxdesc
                kzl.grade = it.grade
                if (alreadySelectRid.includes(it.rid)) {
                  score = it.grade
                  column = 1
                  this.totalScore += it.grade
                }
                break
              case 2:
                qdyl.desc = it.pgsxdesc
                qdyl.grade = it.grade
                if (alreadySelectRid.includes(it.rid)) {
                  score = it.grade
                  column = 2
                  this.totalScore += it.grade
                }
                break
              case 3:
                zdyl.desc = it.pgsxdesc
                zdyl.grade = it.grade
                if (alreadySelectRid.includes(it.rid)) {
                  score = it.grade
                  column = 3
                  this.totalScore += it.grade
                }
                break
              case 4:
                bkzl.desc = it.pgsxdesc
                bkzl.grade = it.grade
                if (alreadySelectRid.includes(it.rid)) {
                  score = it.grade
                  column = 4
                  this.totalScore += it.grade
                }
                break
              // }
            }
          })
          this.dataList.push({
            rid: item.rid,
            evalTitle: item.evalTitle,
            kzl: kzl,
            qdyl: qdyl,
            zdyl: zdyl,
            bkzl: bkzl,
            score: score,
            column: column
          })
        }
      })
    },
    getSex(val) {
      if (val == undefined || val == '') return '--'
      if (CodeEnum.CODE_SEX_MAN.key === val) return '男'
      if (CodeEnum.CODE_SEX_WOMAN.key === val) return '女'
    },
    //获取饮食习惯
    getExmitmyssg(arr) {
      if (!arr) return '--'
      const arrArr = []
      arr.forEach(it => {
        arrArr.push(this.exmitmyList[it.yssg - 1])
      })
      return arrArr.join(',')
    },
    getSmksta(val) {
      if (!val) return '--'
      let str = ''
      if (val == 1) {
        str = '从不吸烟'
      } else if (val == 2) {
        str = '已戒烟'
      } else {
        str = '吸烟'
      }
      return str
    },
    //获取民族
    getUserNation(val) {
      if (val == undefined || val == '') {
        return '--'
      }
      return this.userNationList.find(it => it.codeNo == val).codeName
    },
    getWorkType(val) {
      if (val == undefined || val == '') {
        return '--'
      }
      return this.workTypeList.find(it => it.codeNo === val).codeName
    },
    getFactorsTableList() {
      // 接触史
      this.factorsDataList.forEach((obj, index) => {
        if (index == 0) {
          this.setSaveExmzybwhysjcsInfo('ywfc', 'ifYwfcfhcs', 'ywfcfhcs', obj)
        }
        if (index == 1) {
          this.setSaveExmzybwhysjcsInfo('ywfswz', 'ifYwfswzfhcs', 'ywfswzfhcs', obj)
        }
        if (index == 2) {
          this.setSaveExmzybwhysjcsInfo('ywwlys', 'ifYwwlysfhcs', 'ywwlysfhcs', obj)
        }
        if (index == 3) {
          this.setSaveExmzybwhysjcsInfo('ywhxwz', 'ifYwhxwzfhcs', 'ywhxwzfhcs', obj)
        }
        if (index == 4) {
          this.setSaveExmzybwhysjcsInfo('ywqt', 'ifYwqtfhcs', 'ywqtfhcs', obj)
        }
      })
    },

    getDiseaseTableList() {
      this.diseaseDataList = [
        { name: '脑血管疾病', checked: this.exmhealproInfo.ifNxggb, content: this.getContent(this.exmhealproInfo.exmitmnxggbList, 'nxggb', this.naoList) },
        { name: '肾脏疾病', checked: this.exmhealproInfo.ifSzgb, content: this.getContent(this.exmhealproInfo.exmitmszgbList, 'szgb', this.shenList) },
        { name: '心脏疾病', checked: this.exmhealproInfo.ifXzgb, content: this.getContent(this.exmhealproInfo.exmitmxzgbList, 'xzgb', this.xinList) },
        { name: '血管疾病', checked: this.exmhealproInfo.ifXggb, content: this.getContent(this.exmhealproInfo.exmitmxggbList, 'xggb', this.xueList) },
        { name: '眼部疾病', checked: this.exmhealproInfo.ifYbgb, content: this.getContent(this.exmhealproInfo.exmitmybgbList, 'ybgb', this.yanList) },
        { name: '神经系统疾病', checked: this.exmhealproInfo.ifSjxtgb, content: this.exmhealproInfo.sjxtgb },
        { name: '高血压疾病', checked: this.exmhealproInfo.ifGxy },
        { name: '糖尿病疾病', checked: this.exmhealproInfo.ifTnb },
        { name: '其他系统疾病', checked: this.exmhealproInfo.ifQtxtgb, content: this.exmhealproInfo.qtxtgb }
      ]
    },

    getContent(arr, label, contenArr) {
      if (!arr) return ''
      const strArr = []
      arr.forEach((item, index) => {
        if (item[label] != contenArr.length) {
          strArr.push(contenArr[item[label] - 1])
        } else {
          item['oth' + label] && strArr.push(item['oth' + label])
        }
      })
      return strArr.join('、')
    },

    getWinstaType(list) {
      if (!list) return '--'
      const arr = []
      list.forEach(it => {
        if (it.yjzl !== 5) {
          arr.push(this.winstaTypeList[it.yjzl - 1])
        } else {
          arr.push(it.othyjzl)
        }
      })
      return arr.join(',')
    },
    // 设置接触史保存数据
    setSaveExmzybwhysjcsInfo(poisondetails, ifmeasures, measuresdetails, obj) {
      obj.poisondetails = this.exmzybwhysjcsInfo[poisondetails]
      obj.ifmeasures = this.exmzybwhysjcsInfo[ifmeasures]
      obj.measuresdetails = this.exmzybwhysjcsInfo[measuresdetails]
    },
    //获取症状
    getSymdesc(arr) {
      if (!arr) return '无症状'
      const strArr = []
      arr.forEach(item => {
        const str = this.symList.find(it => it.codeNo == item.sym).codeName
        strArr.push(str)
      })
      return strArr.join(',')
    }
  }
}
</script>

<style lang="less" scoped>
.info-box {
  width: 100%;
  height: 100%;
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 35px;
    padding-left: 14px;
    font-size: 12px;
    font-weight: bold;
    color: rgba(32, 41, 55, 1);
    .tag {
      width: 3px;
      height: 12px;
      margin-right: 5px;
      background: rgba(242, 149, 66, 1);
    }
  }
  &-subtip {
    box-sizing: border-box;
    height: 30px;
    padding-left: 20px;
    font-size: 12px;
    line-height: 30px;
    color: rgba(20, 40, 93, 1);
    border-top: 1px solid #c6cfde;
  }
  .text-content {
    color: rgba(32, 41, 55, 1);
  }
  .text-content-label {
    margin: 0 5px 0 10px;
  }
  &-content {
    box-sizing: border-box;
    padding-left: 20px;
    font-size: 12px;
    line-height: 24px;
    .row {
      display: flex;
      align-items: center;
      width: 100%;
      .col {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        width: 0;
        .label {
          flex-shrink: 0;
          margin-right: 5px;
        }
        .content {
          box-sizing: border-box;
          flex: 1;
          width: 0;
          padding-right: 10px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
/deep/ .ms-table {
  thead tr:first-child th {
    border-top: 1px solid #c6cfde !important;
  }
  .el-table__body tr td {
    // border-bottom: 1px solid #c6cfde !important;
  }
  .el-table__empty-block {
    border-bottom: 1px solid #c6cfde !important;
  }
}
/deep/ .ms-divider {
  margin: 5px 0 !important;
}
/deep/ .vertical-line {
  margin: 0 20px !important;
}
</style>
