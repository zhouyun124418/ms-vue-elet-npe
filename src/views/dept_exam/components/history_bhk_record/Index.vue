<template>
  <!-- 历史问诊 -->
  <div class="history-bhk-record-index">
    <div class="history-bhk-record-index-aside">
      <el-table class="ms-table" style="width: 100%" height="100%" row-key="bhkCode" :data="bhkList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :cell-style="selectedHighlight" highlight-current-row>
        <el-table-column prop="rcdDate" header-align="left" align="left">
          <template slot="header">
            <div style="display: flex; align-items: center; justify-content: center">
              <span class="table-head">问诊记录</span>
            </div>
          </template>
          <template slot-scope="scope">
            {{ showContent(scope.row) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="history-bhk-record-index-content">
      <!-- <ms-scrollbar-y style="height:100%"> -->
      <template v-if="openType == 1">
        <div class="history-bhk-record-box-header" style="border-top: unset">
          <div class="history-bhk-record-box-header-text">基本信息</div>
        </div>
        <el-descriptions :column="6" size="mini">
          <el-descriptions-item label="人员姓名">
            <el-tooltip :content="empInfo.personName" placement="top-start" :disabled="!empInfo.personName">
              <div class="hide-content">
                {{ empInfo.personName }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="性别">{{ empInfo.sexName }}</el-descriptions-item>
          <el-descriptions-item label="年龄">{{ getAge(empInfo.birthday) }}</el-descriptions-item>
          <el-descriptions-item label="企业名称" :span="3">{{ bhk.crptName }}</el-descriptions-item>
          <el-descriptions-item label="部门">
            <el-tooltip :content="workInfo.orgName" placement="top-start" :disabled="!workInfo.orgName">
              <div class="hide-content">
                {{ workInfo.orgName }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="工种">
            <el-tooltip :content="workInfo.workTypeName" placement="top-start" :disabled="!workInfo.workTypeName">
              <div class="hide-content">
                {{ workInfo.workTypeName }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="工号">
            <el-tooltip :content="workInfo.workNum" placement="top-start" :disabled="!workInfo.workNum">
              <div class="hide-content">
                {{ workInfo.workNum }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="联系电话" :span="3">{{ getMobile(empInfo.mobileTel) }}</el-descriptions-item>
          <el-descriptions-item label="开始接害日期">
            <el-tooltip :content="formatDate(exmitmblas.startTouchBadDate)" placement="top-start" :disabled="!exmitmblas">
              <div class="hide-content">
                {{ exmitmblas && formatDate(exmitmblas.startTouchBadDate) }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="总工龄">{{ ((exmitmblas && exmitmblas.workYear && exmitmblas.workYear + '年') || '') + ((exmitmblas && exmitmblas.workMonth && exmitmblas.workMonth + '月') || '') }}</el-descriptions-item>
          <el-descriptions-item label="接害工龄">{{ exmitmblas && ((exmitmblas.touchBadWorkYear && exmitmblas.touchBadWorkYear + '年') || '') + ((exmitmblas && exmitmblas.touchBadWorkMonth && exmitmblas.touchBadWorkMonth + '月') || '') }}</el-descriptions-item>
          <el-descriptions-item label="婚姻状况">{{ bhk.maritalStatusName }}</el-descriptions-item>
          <el-descriptions-item label="文化程度" :span="2">{{ bhk.degreeEduName }}</el-descriptions-item>
          <el-descriptions-item label="剂量检测单位" :span="2" v-if="ifFangShe">
            <el-tooltip :content="exmitmblas.emitchkunit" placement="top-start" :disabled="!exmitmblas.emitchkunit">
              <div class="hide-content">
                {{ exmitmblas && exmitmblas.emitchkunit }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="知识培训单位" :span="4" v-if="ifFangShe">
            <el-tooltip :content="exmitmblas.trainunit" placement="top-start" :disabled="!exmitmblas.trainunit">
              <div class="hide-content">
                {{ exmitmblas && exmitmblas.trainunit }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <template v-if="workInfo.wrkStaList.length > 0">
            <el-descriptions-item v-for="(item, index) in workInfo.wrkStaList" :key="index" :label="item.workStateName" :span="2">{{ item.workTypeName || '' }}</el-descriptions-item>
          </template>
          <el-descriptions-item label="接触危害因素" :span="6">
            <el-tooltip :content="workInfo.expoRaHazards" placement="top-start" :disabled="!workInfo.expoRaHazards">
              <div class="hide-content">
                {{ workInfo.expoRaHazards }}
              </div>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="照射种类" :span="6" v-if="ifFangShe">{{ workInfo.prfraysrts }}</el-descriptions-item>
        </el-descriptions>
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">职业史</div>
        </div>
        <el-table class="ms-table" key="prfhstList" row-key="rid" :data="exmitmblas && exmitmblas.prfhstList" border stripe>
          <el-table-column prop="workDate" width="180" header-align="center" align="center" label="起讫时间">
            <template slot-scope="scope">
              <!-- {{ formatDate(scope.row.workStartDate) + ' 至 ' + formatDate(scope.row.workEndDate) }} -->
              {{ scope.row.workDateStr }}
            </template>
          </el-table-column>
          <el-table-column prop="workCrptName" width="150" header-align="center" align="left" label="企业名称" show-overflow-tooltip></el-table-column>
          <el-table-column prop="deptName" width="100" header-align="center" align="left" label="部门" show-overflow-tooltip></el-table-column>
          <el-table-column prop="workTypeName" width="100" header-align="center" align="center" label="工种"></el-table-column>
          <el-table-column prop="expoHazards" header-align="center" align="left" label="接触危害因素"></el-table-column>
          <el-table-column prop="fhcs" header-align="center" align="left" label="防护措施" show-overflow-tooltip></el-table-column>
        </el-table>
        <template v-if="ifFangShe">
          <div class="history-bhk-record-box-header">
            <div class="history-bhk-record-box-header-text">放射职业史</div>
          </div>
          <el-table class="ms-table" key="emitprfhstList" row-key="rid" :data="exmitmblas && exmitmblas.emitprfhstList" border stripe>
            <el-table-column prop="workDate" width="180" header-align="center" align="center" label="起讫时间">
              <template slot-scope="scope">
                {{ scope.row.workDateStr }}
                <!-- {{ formatDate(scope.row.workStartDate) + ' 至 ' + formatDate(scope.row.workEndDate) }} -->
              </template>
            </el-table-column>
            <el-table-column prop="workCrptName" width="150" header-align="center" align="left" label="企业名称" show-overflow-tooltip></el-table-column>
            <el-table-column prop="deptName" width="150" header-align="center" align="left" label="部门" show-overflow-tooltip></el-table-column>
            <el-table-column prop="workTypeName" width="100" header-align="center" align="center" label="工种"></el-table-column>
            <el-table-column prop="prfraysrt" width="120" header-align="center" align="left" label="照射种类" show-overflow-tooltip></el-table-column>
            <el-table-column prop="prfwrkday" width="150" header-align="center" align="left" label="工作时数">
              <template slot-scope="scope">
                <!-- {{ getPrfwrkday(scope.row) }} -->
                {{ scope.row.prfwrknumStr }}
              </template>
            </el-table-column>
            <el-table-column prop="prfshnvluday" header-align="center" width="150" align="left" label="累计受照剂量" show-overflow-tooltip>
              <template slot-scope="scope">
                {{ scope.row.prfshnvludayStr }}
                <!-- {{ getPrfshnvluday(scope.row) }} -->
              </template>
            </el-table-column>
            <el-table-column prop="prfexcshn" header-align="center" align="left" width="120" label="过量照射史" show-overflow-tooltip></el-table-column>
            <el-table-column prop="fhcs" header-align="center" align="left" min-width="120" label="防护措施" show-overflow-tooltip></el-table-column>
          </el-table>
        </template>
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">既往病史</div>
        </div>
        <el-table class="ms-table" key="exmhstList" row-key="rid" :data="exmitmblas && exmitmblas.exmhstList" border stripe>
          <el-table-column prop="hst" width="250" header-align="center" align="center" label="疾病名称"></el-table-column>
          <el-table-column prop="hstDate" width="100" header-align="center" align="center" label="诊断日期">
            <template slot-scope="scope">
              {{ scope.row.hstDateStr }}
              <!-- {{ formatDate(scope.row.hstDate) }} -->
            </template>
          </el-table-column>
          <el-table-column prop="hstCrptName" width="100" header-align="center" align="center" label="诊断单位"></el-table-column>
          <el-table-column prop="hstcruprc" header-align="center" align="left" label="治疗经过"></el-table-column>
          <el-table-column prop="hstlpsName" width="150" header-align="center" align="left" label="转归"></el-table-column>
        </el-table>
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">职业病史</div>
        </div>
        <el-table class="ms-table" key="exmhstJobList" row-key="rid" :data="exmitmblas && exmitmblas.exmhstJobList" border stripe>
          <el-table-column width="250" header-align="center" align="center" label="疾病名称">
            <template slot-scope="scope">
              {{ scope.row.hst }}
            </template>
          </el-table-column>
          <el-table-column prop="hstDate" width="100" header-align="center" align="center" label="诊断日期">
            <template slot-scope="scope">
              {{ scope.row.hstDateStr }}
              <!-- {{ formatDate(scope.row.hstDate) }} -->
            </template>
          </el-table-column>
          <el-table-column prop="hstCrptName" width="100" header-align="center" align="center" label="诊断单位">
            <template slot-scope="scope">
              {{ scope.row.hstCrptName }}
            </template>
          </el-table-column>
          <el-table-column prop="hstcruprc" header-align="center" align="left" label="治疗经过">
            <template slot-scope="scope">
              {{ scope.row.hstcruprc }}
            </template>
          </el-table-column>
          <el-table-column prop="hstlpsName" width="150" header-align="center" align="left" label="转归">
            <template slot-scope="scope">
              {{ scope.row.hstlpsName }}
            </template>
          </el-table-column>
        </el-table>
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">{{ ifFangShe ? '自觉症状' : '症状' }}</div>
        </div>
        <template v-if="ifFangShe">
          <div class="symptom-box">
            <div class="symptom-box-title symptom-box-row">
              <div class="symptom-box-col" style="flex:4">自觉症状</div>
              <div class="symptom-box-col" style="flex:3">症状程度</div>
              <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>

              <div class="symptom-box-col" style="flex:4">自觉症状</div>
              <div class="symptom-box-col" style="flex:3">症状程度</div>
              <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>
            </div>
            <div class="symptom-box-content" v-if="exmitmblas.ptnsymrcdList && exmitmblas.ptnsymrcdList.length > 0">
              <div class="symptom-box-row" v-for="(item, index) in exmitmblas.ptnsymrcdList" :key="index" style="width:50%">
                <div class="symptom-box-col" style="flex:4">{{ item.sym ? item.symName : item.othsym }}</div>
                <div class="symptom-box-col" style="flex:3">{{ item.ptnsymdgr }}</div>
                <div class="symptom-box-col" style="flex:3;">
                  {{ item.ptnsymtimStr }}
                  <!-- {{ formatDate(item.ptnsymtim) }} -->
                </div>
              </div>
            </div>
            <div v-if="exmitmblas.ptnsymrcdList && exmitmblas.ptnsymrcdList.length === 0" style="height: 60px !important;font-size:12px;line-height:60px;color:#909399!important;text-align:center;background:rgba(242,247,249)">暂无数据</div>
          </div>
        </template>
        <!-- <el-table class="ms-table" row-key="rid" :data="exmitmblas && exmitmblas.ptnsymrcdList" border stripe v-if="ifFangShe">
          <el-table-column prop="sym" width="300" header-align="center" align="center" label="自觉症状">
            <template slot-scope="scope">
              {{ scope.row.sym ? scope.row.symName : scope.row.othsym }}
            </template>
          </el-table-column>
          <el-table-column prop="ptnsymdgr" header-align="center" align="center" label="症状程度"></el-table-column>
          <el-table-column prop="ptnsymtim" width="150" header-align="center" align="left" label="自觉症状出现时问">
            <template slot-scope="scope">
              {{ formatDate(scope.row.ptnsymtim) }}
            </template>
          </el-table-column>
        </el-table> -->
        <template v-else>
          <el-descriptions size="mini" :column="6" :colon="false" v-if="exmitmblas && exmitmblas.ptnsymrcdList">
            <el-descriptions-item>{{ (exmitmblas && getPtnsymrcd(exmitmblas.ptnsymrcdList)) || '无症状' }}</el-descriptions-item>
          </el-descriptions>
          <el-empty v-else></el-empty>
        </template>
        <!--婚姻史(放射)-->
        <template v-if="ifFangShe && ifMarried(bhk.maritalStatus)">
          <div class="history-bhk-record-box-header">
            <div class="history-bhk-record-box-header-text">婚姻史</div>
          </div>
          <el-table class="ms-table" row-key="rid" :data="exmitmblas && exmitmblas.marriageList" border stripe>
            <el-table-column prop="mardate" width="180" header-align="center" align="center" label="结婚日期">
              <template slot-scope="scope">
                {{ scope.row.mardateStr }}
                <!-- {{ formatDate(scope.row.mardate) }} -->
              </template>
            </el-table-column>
            <el-table-column prop="cplrdtcnd" header-align="center" align="left" label="配偶接触放射线情况" show-overflow-tooltip></el-table-column>
            <el-table-column prop="cplprfhthcnd" header-align="center" align="left" label="配偶职业及健康状况" show-overflow-tooltip></el-table-column>
          </el-table>
        </template>
        <!-- 烟酒史-->
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">烟酒史</div>
        </div>
        <el-descriptions size="mini" :column="6">
          <el-descriptions-item label="吸烟情况">{{ exmitmblas && exmitmblas.exmitmsmkwin && exmitmsmkwinMap[exmitmblas.exmitmsmkwin.smksta] }}</el-descriptions-item>
          <el-descriptions-item label="吸烟量">{{ (exmitmblas && exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkdayble) || '--' }}支/天</el-descriptions-item>
          <el-descriptions-item label="烟龄">
            <template>{{ (exmitmblas && exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkyerqty) || '--' }}年</template>
            <template v-if="exmitmblas && exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkmonth !== undefined">{{ exmitmblas.exmitmsmkwin.smkmonth }}月</template>
          </el-descriptions-item>
          <el-descriptions-item label="饮酒情况">{{ exmitmblas && exmitmblas.exmitmsmkwin && winstaMap[exmitmblas.exmitmsmkwin.winsta] }}</el-descriptions-item>
          <el-descriptions-item label="饮酒量  ">{{ (exmitmblas && exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.windaymlx) || '--' }}ml/天</el-descriptions-item>
          <el-descriptions-item label="酒龄">{{ (exmitmblas && exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.winyerqty) || '--' }}年</el-descriptions-item>
        </el-descriptions>
        <!--月经史-->
        <template v-if="ifWomen(empInfo.sex) || empInfo.sexName == '女'">
          <div class="history-bhk-record-box-header">
            <div class="history-bhk-record-box-header-text">月经史</div>
          </div>
          <el-descriptions size="mini" :column="6">
            <el-descriptions-item label="初潮年龄" :span="1">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mnrage) || '--' }}岁</el-descriptions-item>
            <el-descriptions-item label="经期" :span="1">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mns) || '--' }}天</el-descriptions-item>
            <el-descriptions-item label="周期" :span="1">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.cyc) || '--' }}天</el-descriptions-item>
            <el-descriptions-item label="停经年龄" :span="1">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mnlage) || '--' }}岁</el-descriptions-item>
            <el-descriptions-item label="是否经期" :span="1">{{ exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.ifMns ? '是' : '否' }}</el-descriptions-item>
          </el-descriptions>
          <!--生育史（放射）-->
          <template v-if="(ifFangShe && ifWomen(empInfo.sex)) || (ifFangShe && empInfo.sexName == '女')">
            <div class="history-bhk-record-box-header">
              <div class="history-bhk-record-box-header-text">生育史</div>
            </div>
            <el-descriptions size="mini" :column="8" :colon="false">
              <el-descriptions-item label="怀孕:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.pregnantqty && exmitmblas.exmitmwomen.pregnantqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="活产:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.livebirthsqty && exmitmblas.exmitmwomen.livebirthsqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="早产:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.slnkqty && exmitmblas.exmitmwomen.slnkqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="死产:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.stlqty && exmitmblas.exmitmwomen.stlqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="自然流产:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.abrqty && exmitmblas.exmitmwomen.abrqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="畸形胎:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.trsqty && exmitmblas.exmitmwomen.trsqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="多胎:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.multifetalqty && exmitmblas.exmitmwomen.multifetalqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="异位妊娠:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.ectopicqty && exmitmblas.exmitmwomen.ectopicqty + '次') || '--' }}</el-descriptions-item>
              <el-descriptions-item label="不孕不育原因:" :span="8">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.infertility) || '--' }}</el-descriptions-item>
              <el-descriptions-item label="现有子女:">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.exmitmwomenchlList && exmitmblas.exmitmwomen.exmitmwomenchlList.length) || '--' + '人' }}</el-descriptions-item>
              <el-descriptions-item label="" v-for="(item, index) in chlList()" :key="index">{{ item }}</el-descriptions-item>
            </el-descriptions>
            <el-descriptions size="mini">
              <el-descriptions-item label="子女健康情况">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.chldhlth) || '--' }}</el-descriptions-item>
            </el-descriptions>
          </template>
          <!--生育史（职业）-->
          <template v-if="(ifZhiYe && ifWomen(empInfo.sex)) || (ifZhiYe && empInfo.sexName == '女')">
            <div class="history-bhk-record-box-header">
              <div class="history-bhk-record-box-header-text">生育史（职业）</div>
            </div>
            <el-descriptions size="mini" :column="8">
              <el-descriptions-item label="现有子女">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.chldqty) || '--' + '人' }}</el-descriptions-item>
              <el-descriptions-item label="流产">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.abrqty) || '--' + '次' }}</el-descriptions-item>
              <el-descriptions-item label="早产">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.slnkqty) || '--' + '次' }}</el-descriptions-item>
              <el-descriptions-item label="死产">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.stlqty) || '--' + '次' }}</el-descriptions-item>
              <el-descriptions-item label="异常胎" :span="4">{{ (exmitmblas && exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.afqty) || '--' + '次' }}</el-descriptions-item>
            </el-descriptions>
          </template>
        </template>
        <!--家族史-->
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">家族史</div>
        </div>
        <el-descriptions size="mini" :colon="false" v-if="exmitmblas && exmitmblas.jzs">
          <el-descriptions-item>{{ (exmitmblas && exmitmblas.jzs) || '-' }}</el-descriptions-item>
        </el-descriptions>
        <el-empty v-else></el-empty>
        <!--个人史-->
        <div class="history-bhk-record-box-header">
          <div class="history-bhk-record-box-header-text">个人史</div>
        </div>
        <el-descriptions size="mini" :colon="false" v-if="exmitmblas && exmitmblas.personHistory">
          <el-descriptions-item>{{ (exmitmblas && exmitmblas.personHistory) || '-' }}</el-descriptions-item>
        </el-descriptions>
        <el-empty v-else></el-empty>
        <!--其他-->
        <template>
          <div class="history-bhk-record-box-header">
            <div class="history-bhk-record-box-header-text">其他</div>
          </div>
          <el-descriptions size="mini" :colon="false" v-if="exmitmblas && exmitmblas.oth">
            <el-descriptions-item>{{ (exmitmblas && exmitmblas.oth) || '-' }}</el-descriptions-item>
          </el-descriptions>
          <el-empty v-else></el-empty>
        </template>
      </template>
      <template v-if="openType == 2">
        <public-health-info :exmitmph-info="exmitmphInfo" :parameterPgsxList="parameterPgsxList"></public-health-info>
      </template>
      <template v-if="openType == 0">
        <empty-index style="min-height: 300px !important;" :type="2"></empty-index>
      </template>
      <!-- </ms-scrollbar-y> -->
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import EmptyIndex from '../../../../components/system/empty/Index'
import PublicHealthInfo from '@/views/dept_exam/components/history_bhk_record/PublicHealthInfo.vue'
export default {
  name: 'HistoryBhkRecordIndex',
  components: { EmptyIndex, PublicHealthInfo },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    empId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      openType: 1,
      medical: [],
      getIndex: 0,
      empInfo: {
        personName: '',
        sexName: '',
        birthday: '',
        mobileTel: '',
        sex: ''
      },
      bhk: {
        crptName: '',
        maritalStatusName: '',
        emitchkunit: '',
        degreeEduName: ''
      },
      workInfo: {
        expoHazards: '',
        expoRaHazards: '',
        orgName: '',
        workTypeName: '',
        workNum: '',
        peType: '',
        prfraysrts: '',
        wrkStaList: []
      },
      bhkList: [],
      exmitmblas: {
        startTouchBadDate: '',
        workYear: '',
        workMonth: '',
        touchBadWorkYear: '',
        touchBadWorkMonth: '',
        prfhstList: [],
        emitprfhstList: [],
        exmhstList: [],
        exmhstJobList: [],
        ptnsymrcdList: [],
        marriageList: [],
        exmitmsmkwin: {
          smksta: null,
          smkdayble: null,
          smkyerqty: null,
          winsta: null,
          windaymlx: null,
          winyerqty: null
        },
        exmitmwomen: {
          pregnantqty: '',
          livebirthsqty: '',
          slnkqty: '',
          stlqty: '',
          abrqty: '',
          trsqty: '',
          multifetalqty: '',
          ectopicqty: '',
          infertility: '',
          afqty: '',
          mnrage: '',
          mns: '',
          cyc: '',
          mnlage: '',
          ifMns: '',
          chldhlth: '',
          exmitmwomenchlList: []
        },
        jzs: '',
        oth: ''
      },
      exmitmsmkwinMap: { 1: '从不吸', 2: '现在吸，但不是每天吸', 3: '现在每天吸', 4: '过去吸，现在不吸' },
      winstaMap: { 1: '不饮酒', 2: '偶饮酒', 3: '经常饮' },
      exmitmphInfo: {},
      parameterPgsxList: []
    }
  },
  watch: {
    empId(newVal) {
      if (!newVal) return
      this.getConsultationBhkList(newVal)
    }
  },
  created() {
    if (!this.empId) return
    this.getConsultationBhkList(this.empId)
  },
  mounted() {
    Tools.peTypeList(this, data => {
      this.medical = data
    })
    this.getParameterPgsxList()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    ifFangShe() {
      const index = this.empInfo.workInfoList?.findIndex(item => item.peType == 4)
      return index != -1 ? true : false
    },
    ifZhiYe() {
      const index = this.empInfo.workInfoList?.findIndex(item => item.peType == 3)
      return index != -1 ? true : false
    }
  },
  methods: {
    //获取老年人评估
    getParameterPgsxList() {
      this.$msSystem.get(this.api + '/npe/getParameterPgsxList-1', {}, true, true, res => {
        this.parameterPgsxList = res.parameterPgsxList
      })
    },
    chlList() {
      const arr = []
      if (this.exmitmblas && this.exmitmblas.exmitmwomen && this.exmitmblas.exmitmwomen.exmitmwomenchlList && this.exmitmblas.exmitmwomen.exmitmwomenchlList.length > 0) {
        this.exmitmblas.exmitmwomen.exmitmwomenchlList.forEach(item => {
          let str = item.chiltype === '1' || item.chiltype === 1 ? '男  ' : '女  '
          str += this.formatDate(item.birthday)
          arr.push(str)
        })
      }
      return arr
    },
    getPtnsymrcd(ptnsymrcdList) {
      const arr = []
      ptnsymrcdList.forEach(item => {
        arr.push(item.symName || item.othsym)
      })
      return arr.length > 0 ? arr.join('、') : '无症状'
    },
    ifWomen(sex) {
      return sex === CodeEnum.CODE_SEX_WOMAN.key
    },
    ifMarried(maritalStatus) {
      const a = maritalStatus !== CodeEnum.CODE_TYPE_UNMARRIED.key && maritalStatus !== CodeEnum.CODE_TYPE_UNSPECIFIED.key
      return a
    },
    getAge(val) {
      if (!val) return ''
      const birthday = new Date(this.$msSystem.formatDate(val, 'YYYY-MM-DD'))
      const d = new Date()
      return d.getFullYear() - birthday.getFullYear() - (d.getMonth() < birthday.getMonth() || (d.getMonth() == birthday.getMonth() && d.getDate() < birthday.getDate()) ? 1 : 0)
    },
    getMobile(mobileTel) {
      if (mobileTel) {
        return this.$msSm.sm4JsDecrypt(mobileTel)
      }
    },
    formatDate(date) {
      if (date) {
        return this.$msSystem.formatDate(date, 'YYYY-MM-DD')
      } else {
        return '--'
      }
    },
    getPrfwrkday(row) {
      const str = (row.prfwrkdayunit === 1 ? '每月' : '每周') + (row.prfwrkday || '--') + '日每日' + (row.prfwrknum || '--') + (row.prfwrknumunit === 1 ? '分钟' : '小时')
      return str
    },
    getPrfshnvluday(row) {
      const str = '每月' + (row.prfshnvlumonth || '--') + '日每日' + (row.prfshnvluday || '--') + (row.prfshnvludayunit === 1 ? '小时' : '分钟')
      return str
    },
    getConsultationBhkList(empId) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getConsultationBhkList-1', { empId: empId }, true, true, this.getConsultationBhkListSuccess, this.error)
    },
    getConsultationBhkListSuccess(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.bhkList = data.tdTjBhkExpList || []
        if (this.bhkList.length > 0) {
          this.rowClick(this.bhkList[0])
        } else {
          this.openType = 0
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },

    // 点击事件
    rowClick(row) {
      this.empInfo = row
      const index = row.workInfoList.findIndex(item => item.peType == 5) //判断是否事公卫问诊
      if (index !== -1) {
        this.openType = 2
      } else {
        this.openType = 1
      }
      if (this.openType == 1) {
        this.exmitmblas = {}
        this.bhk = row
        this.getIndex = this.bhk.bhkCode
        let str = ''
        if (this.bhk.workInfoList && this.bhk.workInfoList.length > 0) {
          this.bhk.workInfoList.forEach(item => {
            if (this.bhk.workInfoList.length > 1) {
              if (item.expoHazards || item.expoRaHazards) {
                str += this.getWorkStatus(item.workState) + '： ' + (item.expoHazards ? item.expoHazards : '') + (item.expoRaHazards ? item.expoRaHazards : '') + '； '
              }
            } else {
              str += (item.expoHazards ? item.expoHazards : '') + (item.expoRaHazards ? item.expoRaHazards : '')
            }
          })

          const index = this.bhk.workInfoList.findIndex(item => {
            return item.peType === 5
          })
          if (index >= 0) {
            this.workInfo = this.bhk.workInfoList[index]
          } else {
            const orgNameArr = []
            const workTypeNameArr = []
            const workNumArr = []
            let prfraysrtsStr = ''
            this.bhk.workInfoList.forEach(item => {
              if (item.orgName) {
                orgNameArr.push(item.orgName)
              }
              if (item.workTypeName) {
                workTypeNameArr.push(item.workTypeName)
              }
              if (item.workNum) {
                workNumArr.push(item.workNum)
              }
              if (item.prfraysrts) {
                prfraysrtsStr = prfraysrtsStr + item.prfraysrts
              }
            })
            this.workInfo.orgName = [...new Set(orgNameArr)].join('、')
            this.workInfo.workTypeName = [...new Set(workTypeNameArr)].join('、')
            this.workInfo.workNum = [...new Set(workNumArr)].join('、')
            this.workInfo.prfraysrts = prfraysrtsStr
          }
        }
        this.workInfo.expoRaHazards = str
        if (this.bhk.exmitmblas) {
          this.exmitmblas = this.bhk.exmitmblas
        }
      }
      if (this.openType == 2) {
        this.getIndex = row.bhkCode
        this.getPublicHealthInfo(row)
      }
      this.workInfo.wrkStaList = []
      const arr2 = this.bhk.workInfoList.filter(item => item.peType == 3 || item.peType == 4)
      const id = 'workState'
      const newArr = arr2.reduce((all, next) => (all.some(item => item[id] == next[id]) ? all : [...all, next]), []) // 2、数组属性对象 去重
      newArr.map(item => {
        this.workInfo.wrkStaList.push({
          workStateName: item.workStateName ?? item.wrkSta,
          workTypeName: item.workTypeName ?? ''
        })
      })
    },
    getWorkStatus(type) {
      if (!type) return
      return Tools.workStateList.find(item => item.key == type).value
    },
    //获取公卫问诊的详情
    getPublicHealthInfo(row) {
      this.$msSystem.get(this.api + '/npe/getPublicHealthConsultationDetail-1', { bhkId: row.rid }, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.exmitmphInfo = data.exmitmphDetail
      })
    },
    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex == row.bhkCode) {
        return { backgroundColor: '#ffd479 !important' }
      }
    },
    showContent(row) {
      let data = this.$msSystem.formatDate(row.peDate, 'YYYY-MM-DD')
      const workInfoList = row.workInfoList
      if (workInfoList.length > 0) {
        const peTypeMap = {}
        this.medical.forEach(item => {
          peTypeMap[item.key] = item.value
        })
        const names = []
        workInfoList.forEach(item => {
          if (peTypeMap[item.peType] && names.indexOf(peTypeMap[item.peType]) < 0) {
            names.push(peTypeMap[item.peType])
          }
        })
        data += '(' + names.join(',') + ')'
      }
      return data
    },
    getRowKey(row) {
      return 'key_' + row.rid
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.history-bhk-record-index {
  display: flex;
  width: 100%;
  height: 100%;
  &-aside {
    width: 200px;
    height: 100%;
    border-right: 1px solid #c6cfde;
  }
  &-content {
    box-sizing: border-box;
    flex: 1;
    width: 0;
    height: 100%;
    padding-top: 20px;
    overflow-y: auto;
    background: var(--pageBackGroundColor) !important;
  }
  .history-bhk-record-box-header {
    display: flex;
    align-items: center;
    width: 100%;
    height: 36px;
    border-top: 1px solid #c6cfde;
    &-text {
      position: relative;
      padding-left: 26px;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: bold;
      line-height: 12px;
      color: #191919;
      text-align: left;
    }
    &-text::before {
      position: absolute;
      top: 0;
      left: 15px;
      width: 3px;
      height: 11px;
      content: '';
      background: #f29542;
    }
  }
  /deep/ .ms-table {
    thead tr:first-child th {
      border-top: 1px solid #c6cfde !important;
    }
  }
  /deep/ .heard-class {
    background: linear-gradient(180deg, #fff, #f2f7f9) !important;
    box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset !important;
  }
  .table-head {
    width: 48px;
    height: 12px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 500;
    line-height: 12px;
    color: #3953b3;
    text-align: left;
  }
}
.hide-content {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el-main {
  padding: unset;
  background: #f1fafe;
}
.el-descriptions {
  padding: 0 25px;
}
/deep/.el-descriptions__body {
  background-color: unset !important;
}
/deep/.el-descriptions-item__label:not(.is-bordered-label) {
  margin-right: 5px !important;
}
/deep/.el-descriptions-item__content {
  width: 0;
}
.el-aside {
  width: 250px !important;
  border-right: 3px solid #c6cfde;
}
/deep/.el-table__body tr.current-row > td.el-table__cell {
  background-color: transparent !important;
}
/deep/.el-empty {
  padding: unset !important;
}
/deep/.el-empty__description {
  padding-bottom: 10px;
  margin-top: unset;
}
/deep/.el-empty__description p {
  font-size: 12px;
}
/deep/.el-empty__image {
  display: none !important;
}
/deep/ .ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
}
</style>

<style lang="less">
.symptom-box {
  &-title {
    height: 30px;
    line-height: 30px;
    color: #14285d !important;
    background: #f1f4f9 !important;
    border-top: 1px solid #c6cfde;
    // > div {
    //   border-bottom: none !important;
    // }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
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
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
      // &:nth-child(n + 2) {
      //   border-left: 1px solid #c6cfde;
      // }
    }
  }
}
</style>
