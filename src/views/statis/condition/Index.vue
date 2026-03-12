<template>
  <!-- 体检状态查询 -->
  <div class="static-condition-index">
    <div class="statis-condition-index-tool">
      <action-index :layoutActionList="layoutActionList" @ls="historyBar" @cxtjpz="cxtjpz" @dangan="dangan" :layoutList="[2]" @cx="eventSearch" @dk="dk" @ckxq="eventQueryDetail" @eventExit="eventExit"></action-index>
    </div>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="statis-condition-index-main">
      <div class="statis-condition-index-main-left">
        <ms-headline title="检索条件" slotLayout="right" v-if="ifPanelShow">
          <div class="statis-condition-index-main-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="statis-condition-index-main-left-search" v-show="ifPanelShow">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" label-width="70px" label-position="right" style="padding:8px 0">
            <!-- 组织机构 -->
            <el-form-item label="组织机构" prop="insUnitUid">
              <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
                <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 企业名称 -->
            <el-form-item label="用人单位">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <el-form-item label="用工单位">
              <export-company-index :innerWidth="256" ref="companySelect2" @eventConfirm="eventCompanySelect2" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <el-form-item label="部门" v-if="queryList.includes('部门')">
              <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="体检类型" prop="peTypes" v-if="queryList.includes('体检类型')">
              <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable @change="selectChange">
                <el-option v-for="item in peTypeArr" :key="item.key" :label="item.value" :value="item.key">
                  <span style="float: left">{{ item.value }}</span>
                </el-option>
              </el-select>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label-width="70px" label="体检编号">
              <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
            </el-form-item>
            <!-- 预约日期 -->
            <el-form-item label-width="70px" label="预约日期" v-if="queryList.includes('预约日期')">
              <ms-date-range @eventDateChange="eventappoPeDateStart" ref="appoPeDateStart" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 登记日期 -->
            <el-form-item label-width="70px" label="登记日期" v-if="queryList.includes('登记日期')">
              <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label-width="70px" label="体检日期" v-if="queryList.includes('体检日期')">
              <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 主检日期 -->
            <el-form-item label-width="70px" label="主检日期" v-if="queryList.includes('主检日期')">
              <ms-date-range @eventDateChange="eventJdgdatChange" ref="jdgdatDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 体检科室 -->
            <el-form-item label-width="70px" label="体检科室" prop="deptId" v-if="queryList.includes('体检科室')">
              <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" filterable clearable multiple>
                <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 主检医生 -->
            <el-form-item label-width="70px" label="主检医生" v-if="queryList.includes('主检医生')">
              <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.examDoctorUidList" placeholder="请选择" filterable clearable multiple>
                <el-option v-for="item in userInfoList1" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="crptId" v-if="queryList.includes('人员姓名')">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.personNameLike"></el-input>
            </el-form-item>
            <!-- 证件号码 -->
            <el-form-item label="证件号码" prop="" v-if="queryList.includes('证件号码')">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.idc" @keyup.enter.native="eventSearch"></el-input>
            </el-form-item>
            <!-- 体检套餐 -->
            <el-form-item label="体检套餐" prop="bhkschNames" v-if="queryList.includes('体检套餐')">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.bhkschNames"></el-input>
            </el-form-item>
            <!-- 体检项目 -->
            <el-form-item label="体检项目" v-if="queryList.includes('体检项目')">
              <!-- <el-tooltip class="item" :content="content" placement="top-start" :disabled="content == ''"> -->
              <div :title="content">
                <RefusalIndex ref="refusalIndex" :innerWidth="256" @eventConfirm="eventRefusalConfirm" placeholder="请输入"></RefusalIndex>
              </div>
              <!-- </el-tooltip> -->
              <!-- <ms-complex-tjxm :ref="complexRef" @eventConfirmCustom="eventConfirmCustom" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" :innerWidth="256" :needConfirmCustom="true" :clearable="false"></ms-complex-tjxm> -->
            </el-form-item>
            <el-form-item label="接触危害因素" label-width="80px" v-if="queryList.includes('接触危害因素')">
              <el-input class="ms-input" placeholder="请输入" style="width:246px!important;" clearable v-model="msForm.expoHazards"></el-input>
            </el-form-item>
            <!-- 登记人员 -->
            <el-form-item label-width="70px" label="登记人员" prop="rcdUserUid" v-if="queryList.includes('登记人员')">
              <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.rcdUserUid" placeholder="请选择" filterable clearable>
                <el-option v-for="item in userInfoList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="人员标签" v-if="queryList.includes('人员标签')">
              <tag-index ref="registerTagIndex" :innerWidth="256" @eventConfirm="eventTagConfirm" placeholder="请输入"></tag-index>
            </el-form-item>
            <el-form-item label-width="70px" label="在岗状态" v-if="getZgstate && queryList.includes('在岗状态')">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple placeholder="请选择" clearable style="width:256px!important;">
                <el-option v-for="item in itemList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <!-- 性别 -->
            <div>
              <el-form-item label-width="70px" label="性别" v-if="queryList.includes('性别')">
                <el-checkbox-group v-model="msForm.sexList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" label="10010001">男</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="10010002">女</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <!-- 复检登记 -->
            <el-form-item label-width="70px" label="复检登记" v-if="queryList.includes('复检登记')">
              <el-checkbox-group v-model="msForm.ifRhkList">
                <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <!-- 收费方式 -->
            <div>
              <el-form-item label-width="70px" label="收费方式" v-if="queryList.includes('收费方式')">
                <el-checkbox-group v-model="msForm.settMethodList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="2">预付费</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="1">后付费</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <!-- 结算状态 -->
            <div>
              <el-form-item label-width="70px" label="结算状态" v-if="queryList.includes('结算状态')">
                <el-checkbox-group v-model="msForm.settStatsList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="0">未结算</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">已结算</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="1">部分结算</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <!-- 体检状态 -->
            <div>
              <el-form-item label-width="70px" label="体检状态" v-if="queryList.includes('体检状态')">
                <el-checkbox-group v-model="msForm.bhkTypeList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">未体检</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">科室未完成</el-checkbox>
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="3">待主检</el-checkbox>
                  <br />
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="4">待审核</el-checkbox>
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="5">未打印</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="6">已打印</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="70px" label="打印日期" v-if="msForm.bhkTypeList.includes(6)">
                <ms-date-range @eventDateChange="eventPrintChange" ref="printDateRef" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
              </el-form-item>
            </div>
            <!-- 复检类型 -->
            <div>
              <el-form-item label-width="70px" label="复检类型" v-if="queryList.includes('复检类型')">
                <el-checkbox-group v-model="msForm.rhkTypeList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">期间复查</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">最终复查</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="70px" label="发布状态" v-if="queryList.includes('发布状态')">
                <el-checkbox-group v-model="msForm.ifPublish">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">已发布</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">未发布</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="140px" label="体检结果是否包含阳性" v-if="queryList.includes('体检结果是否包含阳性')">
                <el-checkbox-group v-model="msForm.ifQualified">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="105px" label="流转单是否打印" v-if="queryList.includes('流转单是否打印')">
                <el-checkbox-group v-model="msForm.ifPrintOrder">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="70px" label="是否延期" v-if="queryList.includes('是否延期')">
                <el-checkbox-group v-model="msForm.ifDelayBhk">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <!-- <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="eventSearch">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000000;">
                检索
              </span>
            </el-button> -->
          </el-form>
          <ExpandForm ref="expandFormRef" :queryList="queryList" :userInfoList1="userInfoList1" v-show="isExpand" @resetWorkState="resetWorkState" :peTypeList="msForm.peTypeList" :peTypeArr="peTypeArr"></ExpandForm>
          <div style="display:flex; align-items: center;justify-content: center;margin-bottom:10px">
            <el-button style="margin-top:0 !important;margin-left:0" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
            <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-DoubleDown-L" v-if="!isExpand" @click="isExpand = true"></el-button>
            <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-DoubleUp-L" v-else @click="isExpand = false"></el-button>
          </div>
        </div>
        <!-- 展开查询条件 -->
        <div class="statis-condition-index-main-left-lefthide" v-show="!ifPanelShow">
          <div class="statis-condition-index-main-left-lefthide-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="statis-condition-index-main-left-lefthide-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <div class="statis-condition-index-main-right">
        <div class="statis-condition-index-main-right-table">
          <ms-headline title="检索结果"></ms-headline>
          <div class="table-box">
            <el-table class="ms-table" ref="msTable" height="100%" :key="tableKey" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @row-dblclick="eventRowClick" @current-change="currentRowChange" @row-click="eventRowSingleClick" @cell-mouse-enter="cellmouseenter" @sort-change="onSortChange">
              <template slot="empty">
                <empty-index style="margin-top:50px" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :sortable="header.sortable" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'icd' && header.prop !== 'mobileTel'">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'idc'">
                    <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false"> -->
                    <span :title="$msSm.sm4JsDecrypt(scope.row.idc)">{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                    <!-- </el-tooltip> -->
                    <span class="copyclipboard" @click="copyclipboard($msSm.sm4JsDecrypt(scope.row.idc))" v-if="rid === scope.row.rid">复制</span>
                  </template>
                  <template v-else-if="header.prop === 'mobileTel'">
                    <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false"> -->
                    <span :title="$msSm.sm4JsDecrypt(scope.row.mobileTel)">{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                    <!-- </el-tooltip> -->
                    <span v-if="scope.row.mobileTel && rid === scope.row.rid" class="copyclipboard" @click="copyMobileTel($msSm.sm4JsDecrypt(scope.row.mobileTel))">复制</span>
                  </template>
                  <!-- <template v-else-if="header.prop === 'settMethod'">
                  <span>{{ scope.row.settMethod === 1 ? '后付费' : '预付费' }}</span>
                </template> -->
                  <template v-else-if="header.prop === 'settStats'">
                    <span>{{ scope.row.settStats === 0 ? '未结算' : scope.row.settStats === 1 ? '部分结算' : '已结算' }}</span>
                  </template>
                  <template v-else-if="header.prop === 'bhkType'">
                    <span>{{ bhkTypeFilter(scope.row.bhkType) }}</span>
                  </template>
                  <template v-else-if="header.prop === 'rhkType'">
                    <span>{{ rhkTypeFilter(scope.row.rhkType) }}</span>
                  </template>
                  <template v-else-if="header.prop === 'ifPrintOrder'">
                    <span>{{ scope.row.ifPrintOrder === true ? '是' : scope.row.ifPrintOrder === false ? '否' : '' }}</span>
                  </template>
                  <template v-else-if="header.prop === 'bhkCode'">
                    <span>{{ scope.row.bhkCode }}</span>
                    <span class="copyclipboard" @click="copyclipboard(scope.row.bhkCode)" v-if="rid === scope.row.rid">复制</span>
                  </template>
                  <template v-else>
                    <div v-if="scope.row[header.prop]" style="width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
          <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size="Number(pageSize) || 30" :current-page.sync="msForm.currentPage" :total="total" :key="pageIndex">
            <span>查询到 {{ total }} 条记录&nbsp;&nbsp;&nbsp; 每页条数&nbsp;&nbsp;&nbsp;</span>
            <el-input style="width:40px !important;" class="ms-input" v-model="pageSize" placeholder="" @blur="handleSizeChange" @input="pagesizeInput" maxlength="3"></el-input>
          </el-pagination>
        </div>
        <div class="statis-condition-index-main-right-detail" :class="{ _show: ifPanelRightShow }">
          <ms-headline title="详细信息" v-if="ifPanelRightShow">
            <div class="statis-condition-index-main-left-btnbox" @click="ifPanelRightShow = false">
              <i :class="ifShowRightIcon" />
            </div>
          </ms-headline>
          <div class="content" v-if="ifPanelRightShow">
            <div class="aside">
              <!-- <div style="height:30px;padding-left:10px;font-size:12px;line-height:30px;color:#3953b3;text-align:center;background:#dee6ee !important">体检科室</div> -->
              <ms-tab-two leftContent="体检科室" rightContent="项目组合" @eventActive="eventActive" :active="activeIndex"></ms-tab-two>

              <div style="flex:1;height:0">
                <el-table v-if="activeIndex == 0" ref="departmentRef" class="ms-table" style="width: 100%;" row-key="rid" :data="departmentList" border stripe height="100%" :show-header="false" highlight-current-row @current-change="currentDeptChange">
                  <template slot="empty">
                    <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column header-align="center" align="left" :resizable="false">
                    <template slot-scope="scope">
                      <div class="department-name">
                        <div class="name">
                          <!-- <el-tooltip class="item" :content="scope.row.fkByDeptId.deptName" placement="bottom" :enterable="false"> -->
                          <div :title="scope.row.fkByDeptId.deptName" style="width:100%;overflow:hidden;  text-overflow: ellipsis;white-space: nowrap;">{{ scope.row.fkByDeptId.deptName }}</div>
                          <!-- </el-tooltip> -->
                        </div>
                        <!-- <template v-if="scope.row.ifSupportDockpf">
                          <ms-sign innerBgColor="#2683eb" style="cursor: pointer;" @click.native.stop="searchUpdate(scope.row)">查询</ms-sign>
                        </template> -->
                        <template v-if="scope.row.collType">
                          <template v-if="!scope.row.ifCollection">
                            <ms-sign innerBgColor="#ffaf01">未采集</ms-sign>
                          </template>
                          <template v-else>
                            <ms-sign innerBgColor="#ffaf01" v-if="!scope.row.ifComplete">未完成</ms-sign>
                          </template>
                        </template>
                        <template v-else>
                          <ms-sign innerBgColor="#ffaf01" v-if="!scope.row.ifComplete">未完成</ms-sign>
                        </template>
                        <div>
                          <i v-if="!scope.row.ifFollow && !scope.row.ifQualified" class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
                          <i v-if="scope.row.ifFollow" class="history-inspe-record-index-content-img" :style="bigFollowIconSvg" />
                          <!-- <el-tooltip class="item" content="待检查" placement="bottom" v-if="scope.row.processStatus == '1'"> -->
                          <div title="待检查" v-if="scope.row.processStatus == '1'">
                            <img src="~@/assets/images/graphic_result/img_daijiancha.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip> -->
                          <!-- <el-tooltip class="item" content="已检查" placement="bottom" v-if="scope.row.processStatus == '2'"> -->
                          <div title="已检查" v-if="scope.row.processStatus == '2'">
                            <img src="~@/assets/images/graphic_result/img_yijiancha.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip> -->
                          <!-- <el-tooltip class="item" content="延期" placement="bottom" v-if="scope.row.processStatus == '3'"> -->
                          <div title="延期" v-if="scope.row.processStatus == '3'">
                            <img src="~@/assets/images/graphic_result/img_yanqi.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip>
                          <el-tooltip class="item" content="缺项" placement="bottom" v-if="scope.row.processStatus == '4'"> -->
                          <div title="缺项" v-if="scope.row.processStatus == '4'">
                            <img src="~@/assets/images/graphic_result/img_quexiang.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip>
                          <el-tooltip class="item" content="待审核" placement="bottom" v-if="scope.row.processStatus == '5'"> -->
                          <div title="待审核" v-if="scope.row.processStatus == '5'">
                            <img src="~@/assets/images/graphic_result/img_nocheck.svg" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip> -->
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
                <el-table v-if="activeIndex == 1" ref="departmentRef" class="ms-table" style="width: 100%;" row-key="bhkitmcombiId" :data="bhkcombiList" border stripe height="100%" :show-header="false" highlight-current-row>
                  <template slot="empty">
                    <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column header-align="center" align="left" :resizable="false">
                    <template slot-scope="scope">
                      <div class="department-name">
                        <div class="name">
                          <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                          <!-- <el-tooltip class="item" :content="scope.row.bhkitmcombiName" placement="bottom" :enterable="false"> -->
                          <div :title="scope.row.bhkitmcombiName" style="width:100%;overflow:hidden;  text-overflow: ellipsis;white-space: nowrap;">{{ scope.row.bhkitmcombiName }}</div>
                          <!-- </el-tooltip> -->
                        </div>
                        <ms-sign v-if="scope.row.ifMissItem" innerBgColor="#ffaf01">缺项</ms-sign>
                        <ms-sign v-else-if="scope.row.ifDelay" innerBgColor="#ffaf01">延期</ms-sign>
                        <ms-sign v-else-if="!scope.row.ifComplete" innerBgColor="#ffaf01">未完成</ms-sign>
                        <ms-sign v-else innerBgColor="#41b678">完成</ms-sign>
                        <div>
                          <i v-if="!scope.row.ifFollow && !scope.row.ifQualified" class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
                          <i v-if="scope.row.ifFollow" class="history-inspe-record-index-content-img" :style="bigFollowIconSvg" />
                          <!-- <el-tooltip v-if="scope.row.ifDelay" class="item" content="延期" placement="bottom"> -->
                          <div title="延期" v-if="scope.row.ifDelay">
                            <img src="~@/assets/images/graphic_result/img_yanqi.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle" />
                          </div>
                          <!-- </el-tooltip>
                          <el-tooltip v-else-if="scope.row.ifMissItem" class="item" content="缺项" placement="bottom"> -->
                          <div title="缺项" v-else-if="scope.row.ifMissItem">
                            <img src="~@/assets/images/graphic_result/img_quexiang.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle" />
                          </div>
                          <!-- </el-tooltip>
                          <el-tooltip v-else-if="!scope.row.ifComplete" class="item" content="未完成" placement="bottom"> -->
                          <div title="未完成" v-else-if="!scope.row.ifComplete">
                            <img src="~@/assets/images/graphic_result/img_daijiancha.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle " />
                          </div>
                          <!-- </el-tooltip>
                          <el-tooltip v-else class="item" content="已完成" placement="bottom"> -->
                          <div title="已完成" v-else class="item">
                            <img src="~@/assets/images/graphic_result/img_yijiancha.png" width="15.27px" height="15.09px" style="margin-top:-2px;vertical-align:middle  " />
                          </div>
                          <!-- </el-tooltip> -->
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
          <!-- 详细信息 -->
          <div class="statis-condition-index-main-left-lefthide" v-show="!ifPanelRightShow">
            <div class="statis-condition-index-main-left-lefthide-btnbox" @click="ifPanelRightShow = true">
              <i :class="ifShowRightIcon" />
            </div>
            <div class="statis-condition-index-main-left-lefthide-textbox">
              详细信息
            </div>
          </div>
        </div>
      </div>
    </div>
    <info-detail-index v-if="infoShow" ref="infoDetailRef" :select-row="selectRow"></info-detail-index>
    <ms-preview ref="msPreview"></ms-preview>
    <query-setting ref="querySetting"></query-setting>
    <!-- 问诊、历史问诊弹出框 -->
    <history-index ref="historyResult" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></history-index>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import QuerySetting from '@/views/statis/condition/components/querySetting'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'

import ExpandForm from '@/views/statis/condition/components/ExpandForm.vue'

export default {
  name: 'StaticConditionIndex',
  components: {
    InfoDetailIndex,
    QuerySetting,
    ExpandForm,
    HistoryIndex
  },
  data() {
    return {
      content: '',
      itemList: [],
      menuCode: 'c936497d7fb94a6f',
      pageIndex: 0,
      api: this.$store.state.api,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'ckxq', disabled: true },
        { name: 'dangan', disabled: false },
        { name: 'cxtjpz', disabled: false },
        { name: 'ls', disabled: true }
      ],
      tools: Tools,
      ifPanelShow: true,
      msForm: {
        insUnitUid: '',
        // crptId: '',
        // workCrptId: '',
        perCrptIdList: [],
        workCrptIdList: [],
        peTypeList: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        jdgdatStart: '',
        jdgdatEnd: '',
        deptIdList: [],
        personNameLike: '',
        idc: '',
        bhkschNames: '',
        rcdUserUid: '',
        ifRhkList: [],
        settMethodList: [],
        settStatsList: [],
        bhkTypeList: [],
        rhkTypeList: [],
        currentPage: 1,
        ifQualified: [],
        workStateCodeList: [],
        sexList: [],
        appoPeDateStart: '',
        appoPeDateEnd: '',
        expoHazards: '',
        ifPublish: [],
        examDoctorUidList: [],
        labelList: [],
        bhkitmIdList: [],
        orgName: '',
        printDateStart: '', //打印起始日期
        printDateEnd: '',
        ifPrint: false,
        ifPrintOrder: [],
        ifDelayBhk: []
      },
      isShowTabOne: true,
      isShowTabTwo: true,
      total: 0,
      pageSize: 10,
      unitList: [], //机构列表
      peTypeArr: [], //体检类型列表
      deptList: [], //体检科室列表
      userInfoList: [], //登记人员列表
      userInfoList1: [],
      bhkStatusList: [
        { label: '未体检', value: 1 },
        { label: '科室未完成', value: 2 },
        { label: '未主检', value: 3 },
        { label: '未审核', value: 4 },
        { label: '未打印', value: 5 },
        { label: '已打印', value: 6 }
      ],
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '170', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'sexName', label: '性别', minWidth: '80', width: '80', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'perCrptName', label: '用人单位', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'workCrptName', label: '用工单位', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'rcdDate', label: '登记日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'peDate', label: '体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'maritalStatusName', label: '婚姻状况', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'familyAddr', label: '家庭地址', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'addrZoneName', label: '现住址', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', minWidth: '120', width: '120', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'workTypeName', label: '工种', width: '120', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'workNum', label: '工号', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'workStateName', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'hazardsStr', label: '危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'prfraysrtName', label: '照射种类', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'settMethodNames', label: '收费方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschNames', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'progAgreeAmountSum', label: '应收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'amoutReceivableSum', label: '实收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPriceSum', label: '原价', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'settStats', label: '结算状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'peTypes', label: '体检类型', width: '120', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'bhkType', label: '体检状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'jdgdatStr', label: '主检日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'examDoctor', label: '主检医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'mhkadv', label: '主检结论', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'exveDoctor', label: '主检审核医生', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'exveTimeStr', label: '主检审核日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'rhkType', label: '复检类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printDateStr', label: '打印日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'labelNames', label: '人员标签', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifPrintOrder', label: '流转单是否打印', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ordPrintUser', label: '打印人', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ordPrintTime', label: '打印时间', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      selectRow: {}, //双击选中的行
      rid: '',
      idc: '',
      complexRef: 'complex_' + this.$msSystem.uuid(),
      queryList: [],
      infoShow: false,
      isExpand: false,
      expandFormPeTypeList: [],
      activeIndex: 0,
      bhkcombiList: [],
      ifPanelRightShow: true,
      departmentList: []
    }
  },
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    },
    bigFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_danger.png')}) center center no-repeat`
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    ifShowRightIcon() {
      return this.ifPanelRightShow ? 'iconfont icon_fr-DoubleRight-L' : 'iconfont icon_fr-DoubleLeft-L'
    },
    getZgstate() {
      return _.some([3, 4], item => _.includes(this.msForm.peTypeList, item)) || _.some([3, 4], item => _.includes(this.expandFormPeTypeList, item))
    }
  },
  watch: {
    selectRow: {
      handler(obj) {
        if (!obj.rid) {
          this.layoutActionList[2].disabled = true
          this.layoutActionList[3].disabled = true
          this.layoutActionList[5].disabled = true
        } else {
          this.layoutActionList[2].disabled = false
          this.layoutActionList[3].disabled = false
          this.layoutActionList[5].disabled = false
        }
      },
      deep: true
    },
    'msForm.bhkTypeList': {
      handler(newValue) {
        if (!newValue.includes(6)) {
          this.msForm.printDateStart = ''
          this.msForm.printDateEnd = ''
        }
      },
      deep: true
    }
  },
  created() {
    this.getRecUserList1()
    // 恢复上次默认pagesize
    this.pageSize = localStorage.getItem('statisConditionPageSize') || 30
    this.queryList = this.$msLocalStorage.getLocalStorage('queryStr') ? JSON.parse(this.$msLocalStorage.getLocalStorage('queryStr')) : ['组织机构', '企业名称', '体检编号', '部门', '体检类型', '预约日期', '登记日期', '体检日期', '主检日期', '在岗状态', '体检科室', '主检医生', '人员姓名', '证件号码', '体检套餐', '体检项目', '接触危害因素', '登记人员', '人员标签', '性别', '复检登记', '收费方式', '结算状态', '体检状态', '复检类型', '发布状态', '体检结果是否包含阳性', '在岗状态', '流转单是否打印', '是否延期']
  },

  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeArr = data
    })
    if (!this.queryList.includes('登记日期')) {
      this.msForm.rcdDateStart = ''
      this.msForm.rcdDateEnd = ''
    } else {
      this.msForm.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      this.msForm.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
    }
    this.getCheckUnit()
    this.getDeptList()
    this.getRecUserList()
    this.expandFormPeTypeList = this.$refs.expandFormRef && this.$refs.expandFormRef.msForm.peTypeList
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.msForm.perCrptIdList = rids
        this.$refs['organSelect'].setCrptId(ridsStr)
      } else {
        this.msForm.perCrptIdList = []
        this.$refs['organSelect'].clearList()
      }
    },
    //用工选择
    eventCompanySelect2() {
      const list = this.$refs.companySelect2.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        this.msForm.workCrptIdList = rids
      } else {
        this.msForm.workCrptIdList = []
      }
    },
    eventActive(index) {
      this.activeIndex = index
      this.departmentList = []
      this.bhkcombiList = []
      if (!this.selectRow.rid) return
      if (this.activeIndex) {
        this.getBhkcombiInfoList()
      } else {
        this.getInfo()
      }
    },
    eventRowSingleClick(row) {
      this.selectRow = row
      if (this.activeIndex) {
        this.getBhkcombiInfoList()
      } else {
        this.getInfo()
      }
    },
    getInfo() {
      this.$msSystem.get(this.api + '/npe/bhkRecordInfo-1', { rid: this.selectRow.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.departmentList = res.flwcntList
        this.projectList = res.bhkitmcombiList
      })
    },
    getBhkcombiInfoList() {
      this.$msSystem.postJson(this.api + '/npe/getBhkcombiInfoList-1', { bhkId: this.selectRow.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.bhkcombiList = res.bhkcombiList
      })
    },

    currentDeptChange(row) {
      this.selectDepart = row
    },

    resetWorkState(list) {
      this.expandFormPeTypeList = list
      if (_.some([3, 4], item => _.includes(list, item))) {
        this.itemList = Tools.filterWrkstaListbj(list)
        this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.itemList, ['key', m]) > -1)
      } else {
        this.msForm.workStateCodeList = []
      }
    },
    historyBar() {
      this.$refs.historyResult && this.$refs.historyResult.setShow(1, this.selectRow.empId)
    },
    setQuery() {
      this.queryList = this.$msLocalStorage.getLocalStorage('queryStr') ? JSON.parse(this.$msLocalStorage.getLocalStorage('queryStr')) : ['组织机构', '企业名称', '体检编号', '部门', '体检类型', '在岗状态', '预约日期', '登记日期', '体检日期', '主检日期', '体检科室', '主检医生', '人员姓名', '证件号码', '体检套餐', '体检项目', '接触危害因素', '登记人员', '人员标签', '性别', '复检登记', '收费方式', '结算状态', '体检状态', '复检类型', '发布状态', '体检结果是否包含阳性', '流转单是否打印', '是否延期']
      const insUnitUid = this.msForm.insUnitUid || ''
      const crptId = this.msForm.crptId || ''
      const bhkCodeStart = this.msForm.bhkCodeStart || ''
      const bhkCodeEnd = this.msForm.bhkCodeEnd || ''
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
      this.msForm.insUnitUid = insUnitUid
      this.msForm.crptId = crptId
      this.msForm.bhkCodeStart = bhkCodeStart
      this.msForm.bhkCodeEnd = bhkCodeEnd

      if (this.queryList.includes('登记日期')) {
        this.msForm.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        this.msForm.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        this.$nextTick(() => {
          this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
        })
      }
      this.$refs.expandFormRef && this.$refs.expandFormRef.reset()

      this.isExpand = false
      this.$nextTick(() => {
        this.eventCrptChange()
      })
      this.eventSearch()
    },
    cxtjpz() {
      this.$refs.querySetting.dialogVisible = true
    },
    // 人员标签选择
    eventTagConfirm() {
      const labelList = this.$refs.registerTagIndex && this.$refs.registerTagIndex.getCheckDataList()
      this.msForm.labelList = labelList.map(e => e.labelCode)
    },
    getRecUserList1() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: 'ac497d1b87dc0d88,4bc9a7a28d87fde1,3750ea7f686567ae,c00b0092a068f47f,f75559e66277c831,4b5f3b8c65160feb,4b5f3b8c65160feb,8553eca78b847f1b,b34fc7c262b12d2f' }, true, true, res => {
        this.userInfoList1 = res.userInfoList
      })
    },
    eventRefusalConfirm() {
      this.msForm.bhkitmIdList = this.$refs.refusalIndex.getCheckDataList().map(it => it.rid)
      this.content = _.map(this.$refs.refusalIndex.getCheckDataList(), 'bhkitmName').join('、')
    },
    // 打印日期选择
    eventPrintChange() {
      this.msForm.printDateStart = this.$refs.printDateRef.getDateStart()
      this.msForm.printDateEnd = this.$refs.printDateRef.getDateEnd()
    },
    selectChange() {
      if (_.some([3, 4], item => _.includes(this.msForm.peTypeList, item))) {
        this.changePeType()
      } else {
        this.msForm.workStateCodeList = []
      }
    },
    dangan() {
      this.$msSystem.get(this.api + '/npe/getAnnexByBhkId-1', { bhkIdList: this.selectRow.rid }, true, true, res => {
        if (res.type == '00') {
          if (res.annexList.length == 0) return this.$msSystem.message(`当前人员无档案图片`, 'error')
          const arr = res.annexList.map(item => {
            if (item.annexPath.split(',').length > 1) {
              return item
                .split(',')
                .map(it => `${process.env.VUE_APP_FILE}${it}`)
                .join(',')
            }
            return `${process.env.VUE_APP_FILE}${item?.annexPath}`
          })

          this.$nextTick(() => {
            this.$refs['msPreview'] && this.$refs['msPreview'].setDialogData(arr, 0)
          })
        } else if (res.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: res.mess } })
        } else {
          this.$msSystem.message(`${res.mess}`, 'error')
        }
      })
    },
    changePeType() {
      this.itemList = Tools.filterWrkstaListbj(this.msForm.peTypeList)
      this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.itemList, ['key', m]) > -1)
    },
    pagesizeInput(v) {
      // 获取输入框的值
      let value = v
      // 使用正则表达式匹配正整数
      value = value.replace(/[^\d]/g, '') // 只保留数字
      // 更新输入框的值
      this.pageSize = value
    },
    onSortChange(column) {
      if (column.order) {
        this.msForm.orderColumn = column.prop
        this.msForm.orderFlag = column.order == 'ascending' ? 1 : 2
      } else {
        this.msForm.orderColumn = ''
        this.msForm.orderFlag = ''
      }
      this.eventSearch()
    },
    handleSizeChange() {
      if (this.pageSize == 0 || this.pageSize == '') {
        this.pageSize = 30
      }
      localStorage.setItem('statisConditionPageSize', this.pageSize)
      this.eventSearch()
    },
    dk() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },

    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.idc = data.IDCard
      this.msForm.idc = this.idc
      this.eventSearch()
    },
    cellmouseenter(row) {
      this.rid = row.rid
    },
    /**
     * @description: 复制身份证
     * @param {*} idc
     * @return {*}
     */
    copyclipboard(idc) {
      this.$msSystem.copy(idc)
    },

    copyMobileTel(mobileTel) {
      this.$msSystem.copy(mobileTel)
    },
    eventSearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)

      const obj = { ...this.msForm }
      const objOne = { ...this.$refs.expandFormRef.msForm }

      for (const key in objOne) {
        if (Array.isArray(objOne[key])) {
          if (objOne[key].length > 0) {
            obj[key] = objOne[key]
          }
        } else {
          if (objOne[key]) {
            obj[key] = objOne[key]
          }
        }
      }

      //copy above!!!
      let ifQualified = ''
      if (obj.ifQualified.length == 0 || obj.ifQualified.length == 2) {
        ifQualified = ''
      } else {
        ifQualified = obj.ifQualified[0]
      }
      let ifPublish = ''
      if (obj.ifPublish.length == 0 || obj.ifPublish.length == 2) {
        ifPublish = ''
      } else {
        ifPublish = obj.ifPublish[0]
      }
      let ifPrintOrder = ''
      if (obj.ifPrintOrder.length == 0 || obj.ifPrintOrder.length == 2) {
        ifPrintOrder = ''
      } else {
        ifPrintOrder = obj.ifPrintOrder[0]
      }
      let ifDelayBhk = ''
      if (obj.ifDelayBhk.length == 0 || obj.ifDelayBhk.length == 2) {
        ifDelayBhk = ''
      } else {
        ifDelayBhk = obj.ifDelayBhk[0]
      }
      const params = {
        ...obj,
        ifQualified,
        ifPublish,
        pageSize: this.pageSize,
        ifPrintOrder,
        ifDelayBhk
      }
      this.$msSystem.postJson(this.api + '/npe/bhkRecordList-1', params, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type != '00') return
        this.dataList = res.bhkList
        this.dataList.forEach(item => {
          item.rcdDate = item.rcdDate ? item.rcdDate.split(' ')[0] : ''
          item.peDate = item.peDate ? item.peDate.split(' ')[0] : ''
        })
        this.total = res.count
        this.pageIndex++
        this.departmentList = []
        this.selectDepart = {}
        this.bhkcombiList = []
        if (res.bhkList && res.bhkList.length > 0) {
          this.$nextTick(() => {
            this.$refs.msTable.setCurrentRow(res.bhkList[0])
          })

          this.selectRow = res.bhkList[0]
          if (this.activeIndex) {
            this.getBhkcombiInfoList()
          } else {
            this.getInfo()
          }
        } else {
          this.$nextTick(() => {
            this.$refs.msTable.setCurrentRow({})
          })
        }
      })
    },
    eventRowClick(row) {
      this.selectRow = row
      this.infoShow = true
      this.$nextTick(() => {
        this.$refs.infoDetailRef.dialogVisible = true
      })
    },

    eventQueryDetail() {
      this.infoShow = true
      this.$nextTick(() => {
        this.$refs.infoDetailRef.dialogVisible = true
      })
    },
    bhkTypeFilter(val) {
      return this.bhkStatusList.find(it => it.value === val)?.label
    },
    rhkTypeFilter(val) {
      if (val == 1) {
        return '期间复查'
      } else if (val == 2) {
        return ' 最终复查'
      } else {
        return ''
      }
    },
    //获取登记人员列表
    getRecUserList() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: '03eb158f3e75ef8d,2ba5fe25a7376ff6' }, true, true, res => {
        this.userInfoList = res.userInfoList
      })
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.unitList = result.unitList
        this.msForm.insUnitUid = this.users.fkByUnitId.uid
        this.eventSearch()
      })
    },
    //获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/findDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.deptList = data.deptList
        }
      })
    },

    //企业选中
    eventCrptChange() {
      const crpt = this.$refs.unitindex.getCrpt()
      this.msForm.crptId = crpt ? crpt.rid : ''
      if (this.msForm.crptId) {
        this.$refs['organSelect'].setCrptId(this.msForm.crptId)
      }
    },
    eventCrptChange1() {
      const crpt = this.$refs.unitindex1.getCrpt()
      this.msForm.workCrptId = crpt ? crpt.rid : ''
    },
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
    },
    // 登记日期选择
    eventRegisterChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    // 预约日期选择
    eventappoPeDateStart() {
      this.msForm.appoPeDateStart = this.$refs.appoPeDateStart.getDateStart()
      this.msForm.appoPeDateEnd = this.$refs.appoPeDateStart.getDateEnd()
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.msForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    // 主检日期选择
    eventJdgdatChange() {
      this.msForm.jdgdatStart = this.$refs.jdgdatDateRange.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.jdgdatDateRange.getDateEnd()
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch(false)
    },
    currentRowChange(row) {
      this.selectRow = row
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.static-condition-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .statis-condition-index-main {
    display: flex;
    flex: 1;
    height: 0;
    &-left {
      display: flex;
      flex-direction: column;
      height: 100%;
      &-search {
        width: 344px;
        height: 100%;
        overflow: auto;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
      &-btnbox {
        color: #22548c !important;
      }
      &-lefthide {
        position: relative !important;
        width: 24px;
        height: 100% !important;
        background: #f2f7f9 !important;
        &-btnbox {
          display: flex !important;
          align-items: center;
          justify-content: center;
          width: 100% !important;
          height: 30px !important;
          color: #22548c !important;
          cursor: pointer !important;
        }
        &-textbox {
          display: flex !important;
          align-items: center;
          justify-content: center;
          height: calc(100% - 30px) !important;
          padding-left: 7px !important;
          font-size: 12px !important;
          color: #22548c !important;
        }
      }
    }
    &-right {
      display: flex;
      flex: 1;
      width: 0;
      height: 100%;
      &-table {
        display: flex;
        flex: 1;
        flex-direction: column;
        width: 0;
        height: 100%;
        border-left: 1px solid #d1d6df;
        .tip-info {
          font-size: 12px;
        }
        .table-box {
          flex: 1;
          width: 100%;
          height: 0;
          /deep/ .el-table__body tr:last-child td {
            // border-bottom: 1px solid #d1d6df !important;
          }
          /deep/.el-table__body {
            overflow: hidden !important;
          }
        }
        .page-box {
          display: flex;
          justify-content: center;
          border-top: 1px solid #d1d6df;
        }
      }
      &-detail {
        display: flex;
        flex-direction: column;
        height: 100%;
        border-left: 1px solid #c6cfde;
        .content {
          // display: flex;
          // width: 100%;
          // height: 100%;
          flex: 1;
          height: 0;
          .aside {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100%;
            border-right: 1px solid #c6cfde;
            /deep/ .ms-table {
              .el-table__row {
                .cell {
                  padding: 0 !important;
                }
              }
              .iconfont {
                position: absolute;
                top: -8px;
                left: -2px;
                color: rgba(255, 152, 75, 1);
              }
            }
            // > div {
            //   display: flex;
            //   flex-direction: column;
            //   height: 100%;
            // }
            .department-name {
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding-left: 7px;
              .name {
                flex: 1;
                width: 0;
              }
              /deep/ .ms-sign {
                margin-right: 5px;
                > div {
                  height: 16px !important;
                  line-height: 16px !important;
                }
              }
              .iconfont {
                position: absolute;
                top: -8px;
                left: -2px;
                color: rgba(255, 152, 75, 1);
              }
            }
          }
          .wrap {
            box-sizing: border-box;
            flex: 1;
            width: 0;
            height: 100%;
            padding-top: 20px;
            background: rgba(242, 247, 249, 1);
          }
        }
        &._show {
          width: 250px;
        }
      }
    }
  }
  .ms-button.ms-button-text-icon-28 {
    width: 252px;
    margin-top: 16px;
    margin-left: 46px;
  }
}
.copyclipboard {
  margin-left: 10px;
  color: #2683eb;
  cursor: pointer;
}
.history-inspe-record-index-content-img {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin: 0 5px -2px;
  background-size: 100% 100% !important;
}
</style>
