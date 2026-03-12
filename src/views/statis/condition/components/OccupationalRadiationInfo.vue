<template>
  <div class="info-box">
    <ms-scrollbar-y style="width:100%;height:100%">
      <div class="info-box-tip">
        <div class="tag"></div>
        基本信息
      </div>
      <div class="info-box-content">
        <div>
          <div class="box-item" style="flex:2">
            <span>人员姓名:</span>
            <span class="box-item-c text-content">{{ exmitmblasInfo.personName || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>性别:</span>
            <span class="box-item-c text-content">{{ getSex(exmitmblasInfo.sex) }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>年龄:</span>
            <span class="box-item-c text-content">{{ getAge(exmitmblasInfo.birthday) }}</span>
          </div>
          <div class="box-item" style="flex:3">
            <span>企业名称:</span>
            <span class="box-item-c">
              <el-tooltip class="item" :content="exmitmblasInfo.workCrptName" placement="top-start" :disabled="exmitmblasInfo.workCrptName == '' || exmitmblasInfo.workCrptName == undefined" :enterable="false">
                <span class="text-content">
                  {{ exmitmblasInfo.workCrptName || '--' }}
                </span>
              </el-tooltip>
            </span>
          </div>
        </div>
        <div>
          <div class="box-item" style="flex:2">
            <span>部门:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="exmitmblasInfo.orgName" placement="top-start" :disabled="exmitmblasInfo.orgName == undefined || exmitmblasInfo.orgName == ''" :enterable="false">
                <span>{{ exmitmblasInfo.orgName || '--' }}</span>
              </el-tooltip>
            </span>
          </div>
          <div class="box-item" style="flex:1">
            <span>工种:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="exmitmblasInfo.workTypeName" placement="top-start" :disabled="exmitmblasInfo.workTypeName == undefined" :enterable="false">
                <span>{{ exmitmblasInfo.workTypeName || '--' }}</span>
              </el-tooltip>
            </span>
          </div>
          <div class="box-item" style="flex:1">
            <span>工号:</span>
            <el-tooltip class="item" :content="exmitmblasInfo.workNumName" placement="top-start" :disabled="exmitmblasInfo.workNumName == undefined || exmitmblasInfo.workNumName == ''" :enterable="false">
              <span class="box-item-c text-content">{{ exmitmblasInfo.workNumName || '--' }}</span>
            </el-tooltip>
          </div>
          <div class="box-item" style="flex:3">
            <span>联系电话:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="$msSm.sm4JsDecrypt(exmitmblasInfo.mobileTel)" placement="top-start" :disabled="exmitmblasInfo.mobileTel == undefined" :enterable="false">
                <span>{{ exmitmblasInfo.mobileTel ? $msSm.sm4JsDecrypt(exmitmblasInfo.mobileTel) : '--' }}</span>
              </el-tooltip>
            </span>
          </div>
        </div>
        <div>
          <div class="box-item" style="flex:2">
            <span>开始接害日期:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="exmitmblasInfo.startTouchBadDate ? exmitmblasInfo.startTouchBadDate.split(' ')[0] : '--'" placement="top-start" :disabled="exmitmblasInfo.startTouchBadDate == undefined || exmitmblasInfo.startTouchBadDate == ''">
                <span>
                  {{ exmitmblasInfo.startTouchBadDate ? exmitmblasInfo.startTouchBadDate.split(' ')[0] : '--' }}
                </span>
              </el-tooltip>
            </span>
          </div>
          <div class="box-item" style="flex:1">
            <span>总工龄:</span>
            <span class="text-content box-item-c">
              <el-tooltip class="item" :content="(exmitmblasInfo.workYear ? exmitmblasInfo.workYear + '年' : '--') + (exmitmblasInfo.workMonth ? exmitmblasInfo.workMonth + '月' : '')" placement="top-start" :disabled="exmitmblasInfo.workYear == undefined && exmitmblasInfo.workMonth == undefined">
                <span>{{ exmitmblasInfo.workYear ? exmitmblasInfo.workYear + '年' : '--' }}{{ exmitmblasInfo.workMonth ? exmitmblasInfo.workMonth + '月' : '' }}</span>
              </el-tooltip>
            </span>
          </div>
          <div class="box-item" style="flex:1">
            <span>接害工龄:</span>
            <span class="text-content box-item-c">
              <el-tooltip class="item" :content="(exmitmblasInfo.touchBadWorkYear ? exmitmblasInfo.touchBadWorkYear + '年' : '--') + (exmitmblasInfo.touchBadWorkMonth ? exmitmblasInfo.touchBadWorkMonth + '月' : '')" placement="top-start" :disabled="exmitmblasInfo.touchBadWorkYear == undefined && exmitmblasInfo.touchBadWorkMonth == undefined">
                <span>{{ exmitmblasInfo.touchBadWorkYear ? exmitmblasInfo.touchBadWorkYear + '年' : '--' }}{{ exmitmblasInfo.touchBadWorkMonth ? exmitmblasInfo.touchBadWorkMonth + '月' : '' }}</span>
              </el-tooltip>
            </span>
          </div>
          <!-- <div class="box-item" style="flex:1">
           
          </div> -->
          <div class="box-item" style="flex:3">
            <span>婚姻状况:</span>
            <span class="text-content box-item-c">
              <el-tooltip class="item" :content="getMarryiage(exmitmblasInfo.maritalStatus)" placement="top-start" :disabled="exmitmblasInfo.maritalStatus == undefined || exmitmblasInfo.maritalStatus == ''">
                <span>{{ getMarryiage(exmitmblasInfo.maritalStatus) }}</span>
              </el-tooltip>
            </span>
            <span>文化程度:</span>
            <span class="text-content box-item-c">
              <el-tooltip class="item" :content="getEduType(exmitmblasInfo.degreeEdu)" placement="top-start" :disabled="exmitmblasInfo.degreeEdu == undefined || exmitmblasInfo.degreeEdu == ''">
                <span>{{ getEduType(exmitmblasInfo.degreeEdu) }}</span>
              </el-tooltip>
            </span>
          </div>
        </div>
        <div v-if="ifRadiation">
          <div class="box-item" style="flex:2">
            <span>剂量测试单位:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="exmitmblasInfo.emitchkunit" placement="top-start" :disabled="exmitmblasInfo.emitchkunit == undefined" :enterable="false">
                <span>{{ exmitmblasInfo.emitchkunit || '--' }}</span>
              </el-tooltip>
            </span>
          </div>
          <div class="box-item" style="flex:5">
            <span>知识培训单位:</span>
            <span class="box-item-c text-content">
              <el-tooltip class="item" :content="exmitmblasInfo.trainunit" placement="top-start" :disabled="exmitmblasInfo.trainunit == undefined" :enterable="false">
                <span class="text-content">
                  {{ exmitmblasInfo.trainunit || '--' }}
                </span>
              </el-tooltip>
            </span>
          </div>
        </div>
        <div>
          <div class="box-item" style="flex:2">
            <span>接触危害因素:</span>
            <span class="box-item-l">
              <el-tooltip class="item" :content="exmitmblasInfo.expoRaHazards" placement="top-start" :disabled="exmitmblasInfo.expoRaHazards == undefined || exmitmblasInfo.expoRaHazards == ''" :enterable="false">
                <span class="text-content">{{ exmitmblasInfo.expoRaHazards || '--' }}</span>
              </el-tooltip>
            </span>
          </div>
        </div>
        <div v-if="ifRadiation">
          <div class="box-item" style="flex:2">
            <span>照射种类:</span>
            <span class="box-item-l">
              <el-tooltip class="item" :content="exmitmblasInfo.prfraysrt" placement="top-start" :enterable="false">
                <span class="text-content">
                  {{ exmitmblasInfo.prfraysrt || '--' }}
                </span>
              </el-tooltip>
            </span>
          </div>
        </div>
      </div>
      <el-divider class="ms-divider"></el-divider>
      <div class="info-box-tip">
        <div class="tag"></div>
        职业史
      </div>
      <el-table class="ms-table" style="width: 100%;" :data="exmitmblasInfo.prfhstList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="起讫时间" width="250" header-align="center" align="center" prop="workStartDate">
          <template slot-scope="scope">{{ scope.row.workStartDate && scope.row.workStartDate.split(' ')[0] }} 至 {{ scope.row.workEndDate && scope.row.workEndDate.split(' ')[0] }}</template>
        </el-table-column>
        <el-table-column label="企业名称" header-align="center" align="left" prop="workCrptName" show-overflow-tooltip></el-table-column>
        <el-table-column label="部门" header-align="center" align="left" prop="deptName" show-overflow-tooltip></el-table-column>
        <el-table-column label="工种" header-align="center" align="left" prop="workTypeName" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow: hidden; text-overflow: ellipsis;white-space: nowrap">
              {{ getWorkType(scope.row.workType) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-tip" v-if="ifRadiation">
        <div class="tag"></div>
        放射职业史
      </div>
      <el-table v-if="ifRadiation" class="ms-table" style="width: 100%;" :data="exmitmblasInfo.emitprfhstList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="起讫时间" width="250" header-align="center" align="center">
          <template slot-scope="scope">{{ scope.row.workStartDate && scope.row.workStartDate.split(' ')[0] }} 至 {{ scope.row.workEndDate && scope.row.workEndDate.split(' ')[0] }}</template>
        </el-table-column>
        <el-table-column label="企业名称" header-align="center" align="left" prop="workCrptName" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row.workCrptName }}</template>
        </el-table-column>
        <el-table-column label="部门" header-align="center" align="left" prop="deptName" show-overflow-tooltip></el-table-column>
        <el-table-column label="工种" header-align="center" align="left" prop="workTypeName" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow: hidden; text-overflow: ellipsis;white-space: nowrap">
              {{ getWorkType(scope.row.workType) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-tip">
        <div class="tag"></div>
        既往病史
      </div>
      <el-table class="ms-table" style="width: 100%;" :data="exmitmblasInfo.exmhstList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="疾病名称" header-align="center" align="left" prop="hst" show-overflow-tooltip></el-table-column>
        <el-table-column label="诊断日期" header-align="center" align="center" prop="hstDate" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row.hstDate ? scope.row.hstDate.split(' ')[0] : '--' }}</template>
        </el-table-column>
        <el-table-column label="诊断单位" header-align="center" align="left" prop="hstCrptName" show-overflow-tooltip></el-table-column>
        <el-table-column label="治疗经过" header-align="center" align="left" prop="hstcruprc" show-overflow-tooltip></el-table-column>
        <el-table-column label="转归" header-align="center" align="left" prop="hstlpsName" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow: hidden; text-overflow: ellipsis;white-space: nowrap">
              {{ getZg(scope.row.hstlps) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-tip">
        <div class="tag"></div>
        职业病史
      </div>
      <el-table class="ms-table" style="width: 100%;" :data="exmitmblasInfo.exmhstJobList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="疾病名称" header-align="center" align="left" prop="hst" show-overflow-tooltip></el-table-column>
        <el-table-column label="诊断日期" header-align="center" align="center" prop="hstDate" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row.hstDate ? scope.row.hstDate.split(' ')[0] : '--' }}</template>
        </el-table-column>
        <el-table-column label="诊断单位" header-align="center" align="left" prop="hstCrptName" show-overflow-tooltip></el-table-column>
        <el-table-column label="治疗经过" header-align="center" align="left" prop="hstcruprc" show-overflow-tooltip></el-table-column>
        <el-table-column label="转归" header-align="center" align="left" prop="hstlpsName" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow: hidden; text-overflow: ellipsis;white-space: nowrap">
              {{ getZg(scope.row.hstlps) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-tip" v-if="ifRadiation">
        <div class="tag"></div>
        自觉症状
      </div>
      <el-table v-if="ifRadiation" class="ms-table" style="width: 100%;" :data="exmitmblasInfo.ptnsymrcdList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="自觉症状" header-align="center" align="left" prop="symptomName" show-overflow-tooltip></el-table-column>
        <el-table-column label="症状程度" header-align="center" align="center" prop="ptnsymdgr" show-overflow-tooltip></el-table-column>
        <el-table-column label="自觉症状出现时间" header-align="center" align="center" prop="ptnsymtim" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row.ptnsymtim ? scope.row.ptnsymtim.split(' ')[0] : '--' }}</template>
        </el-table-column>
      </el-table>

      <div class="info-box-tip" v-if="!ifRadiation">
        <div class="tag"></div>
        症状
      </div>
      <div class="info-box-content" v-if="!ifRadiation">
        <div>{{ exmitmblasInfo.symptomNames || '--' }}</div>
      </div>
      <div class="info-box-tip" v-if="ifRadiation && ifMarried">
        <div class="tag"></div>
        婚姻史
      </div>
      <el-table v-if="ifRadiation && ifMarried" class="ms-table" style="width: 100%;" :data="exmitmblasInfo.marriageList" border stripe>
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="结婚日期" width="150" header-align="center" align="center" prop="hst" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row.mardate ? scope.row.mardate.split(' ')[0] : '--' }}</template>
        </el-table-column>
        <el-table-column label="配偶接触放射线情况" header-align="center" align="left" prop="cplrdtcnd" show-overflow-tooltip></el-table-column>
        <el-table-column label="配偶职业及健康状况" header-align="center" align="left" prop="cplprfhthcnd" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="width:100%;overflow: hidden; text-overflow: ellipsis;white-space: nowrap">
              {{ scope.row.cplprfhthcnd }}
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="info-box-tip">
        <div class="tag"></div>
        烟酒史
      </div>
      <div class="info-box-content">
        <div>
          <div class="box-item" style="flex:1">
            <span>吸烟情况:</span>
            <span class="box-item-b">{{ smkstaType[exmitmsmkwin.smksta - 1] }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>吸烟量(支/天):</span>
            <span class="box-item-b">{{ exmitmsmkwin.smkdayble || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>烟龄(年):</span>
            <span class="text-content">{{ exmitmsmkwin.smkyerqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:2">
            <span>烟龄(月):</span>
            <span class="text-content">{{ exmitmsmkwin.smkmonth !== undefined ? exmitmsmkwin.smkmonth : '--' }}</span>
          </div>
        </div>
        <div>
          <div class="box-item" style="flex:1">
            <span>饮酒情况:</span>
            <span class="box-item-b">{{ winstaType[exmitmsmkwin.winsta - 1] }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>饮酒量(ml/天):</span>
            <span class="box-item-b">{{ exmitmsmkwin.windaymlx || '--' }}</span>
          </div>
          <div class="box-item" style="flex:3">
            <span>酒龄(年):</span>
            <span class="box-item-b">{{ exmitmsmkwin.winyerqty || '--' }}</span>
          </div>
        </div>
      </div>
      <el-divider class="ms-divider" v-if="ifWomen"></el-divider>
      <div class="info-box-tip" v-if="ifWomen">
        <div class="tag"></div>
        月经史
      </div>
      <div class="info-box-content" v-if="ifWomen">
        <div>
          <div class="box-item" style="flex:1">
            <span>初潮年龄(岁):</span>
            <span class="box-item-b">{{ exmitmwomen.mnrage || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>经期(天):</span>
            <span class="box-item-b">{{ exmitmwomen.mns || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>周期(天):</span>
            <span class="box-item-b">{{ exmitmwomen.cyc || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>停经年龄(岁):</span>
            <span class="box-item-b">{{ exmitmwomen.mnlage || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>是否经期:</span>
            <span class="box-item-b">{{ exmitmwomen.ifMns ? '是' : '否' }}</span>
          </div>
        </div>
      </div>
      <el-divider class="ms-divider" v-if="ifWomen"></el-divider>
      <div class="info-box-tip" v-if="ifWomen">
        <div class="tag"></div>
        生育史
      </div>
      <div class="info-box-content" v-if="ifWomen && ifRadiation">
        <div>
          <div class="box-item" style="flex:1">
            <span>怀孕(次):</span>
            <span class="box-item-b">{{ exmitmwomen.pregnantqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>活产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.livebirthsqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>早产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.slnkqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>死产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.stlqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>自然流产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.abrqty || '--' }}</span>
          </div>
        </div>
        <div>
          <div class="box-item" style="flex:1">
            <span>畸形胎(次):</span>
            <span class="box-item-b">{{ exmitmwomen.trsqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>多胎(次):</span>
            <span class="box-item-b">{{ exmitmwomen.multifetalqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:3">
            <span>异位妊娠(次):</span>
            <span class="box-item-b">{{ exmitmwomen.ectopicqty || '--' }}</span>
          </div>
        </div>
        <div>
          <div class="box-item">
            <span>不孕不育原因:</span>
            <span class="text-content">{{ exmitmwomen.infertility || '--' }}</span>
          </div>
        </div>
        <div>
          <div class="box-item" style=" align-items: flex-start">
            <span>现有子女(人):</span>
            <span class="box-item-b">{{ exmitmwomen.chldqty || '--' }}</span>
          </div>
          <div>
            <div v-for="(item, index) in exmitmwomen.exmitmwomenchlList" :key="index">
              <span style="margin-right:10px">
                性别:
                <span class="text-content">{{ item.chiltype == 1 ? '男' : '女' }}</span>
              </span>
              <span>
                出生日期:
                <span class="text-content">{{ item.birthday ? item.birthday.split(' ')[0] : '--' }}</span>
              </span>
            </div>
          </div>
        </div>
        <div>
          <div class="box-item" style="align-items: flex-start">
            <span>子女健康情况:</span>
            <div class="text-content">{{ exmitmwomen.chldhlth || '--' }}</div>
          </div>
        </div>
      </div>
      <div class="info-box-content" v-if="ifWomen && !ifRadiation">
        <div>
          <div class="box-item" style="flex:1">
            <span>现有子女(人):</span>
            <span class="box-item-b">{{ exmitmwomen.chldqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>流产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.abrqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>早产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.slnkqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>死产(次):</span>
            <span class="box-item-b">{{ exmitmwomen.stlqty || '--' }}</span>
          </div>
          <div class="box-item" style="flex:1">
            <span>异形胎(次):</span>
            <span class="box-item-b">{{ exmitmwomen.afqty || '--' }}</span>
          </div>
        </div>
      </div>
      <el-divider class="ms-divider"></el-divider>
      <div class="info-box-tip">
        <div class="tag"></div>
        家族史
      </div>
      <div class="info-box-content">
        <div class="text-content" style="padding-right:20px">{{ exmitmblasInfo.jzs }}</div>
      </div>
      <el-divider class="ms-divider"></el-divider>
      <div class="info-box-tip">
        <div class="tag"></div>
        个人史
      </div>
      <div class="info-box-content">
        <div class="text-content" style="padding-right:20px">{{ exmitmblasInfo.personHistory }}</div>
      </div>
      <el-divider class="ms-divider"></el-divider>
      <div class="info-box-tip">
        <div class="tag"></div>
        其他
      </div>
      <div class="info-box-content">
        <div class="text-content" style="padding-right:20px">{{ exmitmblasInfo.oth }}</div>
      </div>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '@/assets/js/tools.js'
export default {
  name: 'OccupationalRadiationInfo',
  components: {},
  props: {
    exmitmblasInfo: {
      type: Object,
      default: () => {}
    },
    symptomList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      workTypeList: [],
      marriageList: [],
      eduList: [],
      zgList: [],
      smkstaType: ['从不吸', '现在吸，但不是每天吸', '现在每天吸', '过去吸，现在不吸'],
      winstaType: ['不饮酒', '偶饮酒', '经常饮'],
      // codeKey: Enum.CODE_WORK.key,
      exmitmsmkwin: {},
      exmitmwomen: {},
      ifRadiation: false, //是否放射
      ifMarried: false,
      ifWomen: false,
      peTypeList: []
    }
  },
  mounted() {
    this.getCacheData()
  },
  watch: {
    exmitmblasInfo: {
      handler(obj) {
        if (obj.workInfoList) {
          const workNumArr = [] //工号
          const workTypeArr = [] //工种
          let expoRaHazardsStr = '' //危害因素种类
          const prfraysrtArr = [] //照射种类
          const orgNameArr = []
          obj.workInfoList.forEach(item => {
            item.workNum && workNumArr.push(item.workNum)
            const res = this.workTypeList.find(it => it.codeNo === item.workType)
            if (res) {
              workTypeArr.push(res.codeName)
            }
            if (obj.workInfoList.length > 1) {
              if (item.expoHazards || item.expoRaHazards) {
                expoRaHazardsStr += this.getWorkStatus(item.workState) + '： ' + (item.expoHazards ? item.expoHazards : '') + (item.expoRaHazards ? item.expoRaHazards : '') + '； '
              }
            } else {
              expoRaHazardsStr += (item.expoHazards ? item.expoHazards : '') + (item.expoRaHazards ? item.expoRaHazards : '')
            }
            if (item.prfraysrtList && item.prfraysrtList.length > 0) {
              prfraysrtArr.push([...item.prfraysrtList.map(i => i.prfraysrtName)])
            }
            if (!orgNameArr.includes(item.orgName)) {
              orgNameArr.push(item.orgName)
            }
          })
          obj.workNumName = workNumArr ? [...new Set(workNumArr)].join('、') : '--'
          obj.workTypeName = workTypeArr ? [...new Set(workTypeArr)].join('、') : '--'
          obj.expoRaHazards = expoRaHazardsStr
          obj.prfraysrt = prfraysrtArr ? prfraysrtArr.join('、') : '--'
          obj.orgName = orgNameArr ? orgNameArr.join('、') : '--'
        }
        if (obj.ptnsymrcdList) {
          const symptomNameList = []
          for (let i = 0, length = obj.ptnsymrcdList.length; i < length; i++) {
            if (obj.ptnsymrcdList[i].sym === undefined || obj.ptnsymrcdList[i].sym === null || obj.ptnsymrcdList[i].sym === '') {
              obj.ptnsymrcdList[i].symptomName = obj.ptnsymrcdList[i].othsym
              symptomNameList.push(obj.ptnsymrcdList[i].symptomName)
              continue
            }
            const symptom = this.symptomList.find(item => item.upSymptomCode !== undefined && item.upSymptomCode !== null && item.upSymptomCode !== '' && item.symptomCode === obj.ptnsymrcdList[i].sym)
            if (symptom) {
              obj.ptnsymrcdList[i].symptomName = symptom.symptomName
              symptomNameList.push(symptom.symptomName)
              continue
            }
          }
          obj.symptomNames = symptomNameList.join('、') || '无症状'
        }
        this.exmitmsmkwin = obj.exmitmsmkwin || {}
        this.exmitmwomen = obj.exmitmwomen || {}
        this.ifRadiation = obj.ifRadiation

        this.ifMarried = !obj.maritalStatus ? false : obj.maritalStatus !== CodeEnum.CODE_TYPE_UNMARRIED.key && obj.maritalStatus !== CodeEnum.CODE_TYPE_UNSPECIFIED.key

        this.ifWomen = obj.sex == CodeEnum.CODE_SEX_WOMAN.key ? true : false
      },
      deep: true
    }
  },
  methods: {
    getWorkStatus(type) {
      if (!type) return
      return Tool.workStateList.find(item => item.key == type).value
    },
    getCacheData() {
      // 工种
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_WORK.key, res => {
        this.workTypeList = res
      })
      // 主动监测工种
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_ACTIVE_MONITORING.key, res => {
        this.workTypeList = [...this.workTypeList, ...res]
      })
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_MARRIAGE.key, res => {
        this.marriageList = res
      })
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_EDUCATION.key, res => {
        this.eduList = res
      })
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_TURN_OVER.key, res => {
        this.zgList = res
      })
    },
    getWorkType(val) {
      if (!val) return '--'
      return this.workTypeList.find(item => item.codeNo == val).codeName
    },
    getSex(val) {
      if (!val) return '--'
      if (CodeEnum.CODE_SEX_MAN.key === val) return '男'
      if (CodeEnum.CODE_SEX_WOMAN.key === val) return '女'
    },
    getAge(val) {
      if (!val) return ''
      const birthday = new Date(this.$msSystem.formatDate(val, 'YYYY-MM-DD'))
      const d = new Date()
      return d.getFullYear() - birthday.getFullYear() - (d.getMonth() < birthday.getMonth() || (d.getMonth() == birthday.getMonth() && d.getDate() < birthday.getDate()) ? 1 : 0)
    },
    getMarryiage(val) {
      if (!val) return '--'
      return this.marriageList.find(item => item.codeNo == val) && this.marriageList.find(item => item.codeNo == val).codeName
    },
    getEduType(val) {
      if (!val) return '--'
      return this.eduList.find(item => item.codeNo == val)?.codeName
    },
    getZg(val) {
      if (!val) return '--'
      return this.zgList.find(item => item.codeNo == val).codeName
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
  .text-content {
    color: rgba(32, 41, 55, 1);
  }
  &-content {
    box-sizing: border-box;
    padding-left: 20px;
    font-size: 12px;
    line-height: 24px;
    > div {
      display: flex;
      width: 100%;
      // flex-wrap: wrap;
      .box-item {
        display: flex;
        align-items: center;
        // padding-right: 20px;
        // box-sizing: border-box;
        span {
          flex-shrink: 0;
          margin-right: 5px;
        }
        .box-item-c {
          display: inline-block;
          flex: 1;
          width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .box-item-b {
          flex: 1;
          width: 0;
          overflow: hidden;
          color: rgba(32, 41, 55, 1);
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .box-item-l {
          flex: 1;
          width: 0;
          line-height: 100%;
          > span {
            display: inline-block;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }
}
/deep/ .ms-table {
  thead tr:first-child th {
    border-top: 1px solid #c6cfde !important;
  }
  .el-table__empty-block {
    border-bottom: 1px solid #c6cfde !important;
  }
}
/deep/ .ms-divider {
  margin: 5px 0 !important;
}
</style>
