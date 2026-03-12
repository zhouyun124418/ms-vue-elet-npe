<template>
  <div class="registration-management-index">
    <div class="registration-management-index-toolbar">
      <action-index ref="actionIndex" :layoutActionList="layoutActionList" @zpdc="photoExport" @sm="scanning" @cx="eventSearch" @plchax="eventBatchSearch" @dk="dk" @mbpz="dyTempaltePz" @xg="edit" @tpgl="tpgl" @dr="importFile" @xm="batchXm" @sf="batchSf" @tcxf="batchTc" @dy="batchPrint" @sc="deleteBhk" @dc="batchExport" @cj1="batchPhotoCol" @eventExit="eventExit" @resetPrinter="resetPrinter" @rqxg="updateTime" @zjxg="updateCheck" @tsxg="deptSpecialEdit" @gwwz="gwwz" @zpdr="zpdr" @spxg="specialMmodifi" @zjhxg="zjhxg" @bd="bd" @cxtjpz="cxtjpz">
        <div slot="btn-right" style="display:flex;align-items: center;height:52px">
          <el-checkbox class="ms-checkbox" v-model="yulan">预览</el-checkbox>
        </div>
      </action-index>
    </div>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="registration-management-index-content">
      <!-- 检索条件 -->
      <div class="registration-management-index-content-left">
        <div class="expend-bar" @click="isShow = false" v-show="isShow">
          <div class="iconfont-box"><i class="iconfont icon_fr-DoubleRight-L"></i></div>
          <div class="expend-bar-info">
            <span>展</span>
            <span>开</span>
            <span>查</span>
            <span>询</span>
            <span>条</span>
            <span>件</span>
          </div>
        </div>
        <div class="query-area" v-show="!isShow">
          <div class="query-area-title">
            <div>检索条件</div>
            <i class="iconfont icon_fr-DoubleLeft-L" @click="isShow = true"></i>
          </div>
          <div class="query-area-form">
            <ms-scrollbar-y style="height: 100%;">
              <el-form class="ms-form query-form" key="msForm" ref="msForm" :model="msForm" label-position="right">
                <el-form-item label-width="70px" label="检查机构">
                  <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" popper-class="ms-select-popper" clearable>
                    <el-option v-for="item in checkUnitList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="70px" label="登记方式" v-if="queryList.includes('登记方式')">
                  <el-checkbox-group v-model="msForm.peModes">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="1">现场登记</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2">批量登记</el-checkbox>
                    <!-- 自助机登记 -->
                    <el-checkbox v-if="ifYtjOpen" class="ms-checkbox" :label="3">自助机登记</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="70px" label="用人单位">
                  <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
                </el-form-item>
                <el-form-item label-width="70px" label="用工单位">
                  <export-company-index :innerWidth="256" ref="companySelect2" @eventConfirm="eventCompanySelect1" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
                </el-form-item>
                <!-- <el-form-item label-width="70px" label="用人单位">
                  <unit-index ref="companySelect" :ifPrepared="true" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index>
                </el-form-item>
                <el-form-item label-width="70px" label="用工单位">
                  <unit-index ref="companySelect1" :ifPrepared="true" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect1"></unit-index>
                </el-form-item> -->
                <el-form-item label-width="70px" label="部门" v-if="queryList.includes('部门')">
                  <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
                </el-form-item>
                <el-form-item label-width="70px" label="体检类型" v-if="queryList.includes('体检类型')">
                  <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
                </el-form-item>
                <el-form-item label-width="70px" label="体检编号">
                  <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
                  <div class="ms-date-range-line"></div>
                  <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="登记日期" v-if="queryList.includes('登记日期')">
                  <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" type="datetime" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
                </el-form-item>
                <el-form-item label-width="70px" label="体检日期" v-if="queryList.includes('体检日期')">
                  <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" type="datetime" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
                </el-form-item>
                <el-form-item label-width="70px" label="人员姓名" v-if="queryList.includes('人员姓名')">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="证件号码" v-if="queryList.includes('证件号码')">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.idc" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="体检套餐" v-if="queryList.includes('体检套餐')">
                  <!-- <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
                  <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
                </el-form-item>
                <el-form-item label-width="70px" label="人员标签" v-if="queryList.includes('人员标签')">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.labelNameLike" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="登记人员" v-if="queryList.includes('登记人员')">
                  <ms-select-business-multiple :innerWidth="256" @eventChange="eventRegisterPersonChange" :ref="selectBusinessListRef" dataKeyField="uid" dataLabelField="userName"></ms-select-business-multiple>
                </el-form-item>
                <el-form-item label-width="70px" label="婚姻状况" v-if="queryList.includes('婚姻状况')">
                  <ms-select-simple-multiple ref="certTypeList" @eventSimpleCodeListChange="simpleCodeChangeCertType" codeTypeCode="1007" :innerWidth="256" placeholder="请选择"></ms-select-simple-multiple>
                </el-form-item>
                <el-form-item label-width="70px" label="在岗状态" v-if="(queryList.includes('在岗状态') && msForm.peTypes.includes(codeEnum.PE_PROFESSIONAL.key.toString())) || msForm.peTypes.includes(codeEnum.PE_RADIATION.key.toString())">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple placeholder="请选择" clearable style="width:256px!important;">
                    <el-option v-for="item in workStateList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="70px" label="备注" v-if="queryList.includes('备注')">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="结算状态" v-if="queryList.includes('结算状态')">
                  <el-checkbox-group v-model="msForm.settStatss">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" label="0">未结算</el-checkbox>
                    <el-checkbox class="ms-checkbox" label="1">部分结算</el-checkbox>
                    <el-checkbox class="ms-checkbox" label="2">全部结算</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <!-- 体检状态 -->
                <el-form-item label-width="70px" label="体检状态" v-if="queryList.includes('体检状态')">
                  <el-checkbox-group v-model="msForm.bhkTypeList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="1">未体检</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2">科室未完成</el-checkbox>
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="3">待主检</el-checkbox>
                    <br />
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="5">未打印</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="6">已打印</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>

                <!-- <el-form-item label-width="70px" label="主检状态">
                  <el-checkbox-group v-model="msForm.ifDgn">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="true">已主检</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="false">未主检</el-checkbox>
                  </el-checkbox-group>
                </el-form-item> -->
                <el-form-item label-width="92px" label="是否外出体检" v-if="queryList.includes('是否外出体检')">
                  <el-checkbox-group v-model="msForm.ifOut">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="true">是</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="92px" label="是否转岗" v-if="queryList.includes('是否转岗')">
                  <el-checkbox-group v-model="msForm.ifTransfer">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="true">是</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="92px" label="性别" v-if="queryList.includes('性别')">
                  <el-checkbox-group v-model="msForm.sexList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" label="10010001">男</el-checkbox>
                    <el-checkbox class="ms-checkbox" label="10010002">女</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="92px" label="复检登记" v-if="queryList.includes('复检登记') && (msForm.peTypes.includes(codeEnum.PE_PROFESSIONAL.key.toString()) || msForm.peTypes.includes(codeEnum.PE_RADIATION.key.toString()))">
                  <el-checkbox-group v-model="msForm.ifRhkList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="true">是</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="92px" label="复检类型" v-if="queryList.includes('复检类型') && (msForm.peTypes.includes(codeEnum.PE_PROFESSIONAL.key.toString()) || msForm.peTypes.includes(codeEnum.PE_RADIATION.key.toString()))">
                  <el-checkbox-group v-model="msForm.rhkTypeList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="1">期间复查</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2">最终复查</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="92px" label="是否是混合体检" v-if="queryList.includes('是否是混合体检')">
                  <el-checkbox-group v-model="msForm.ifMixBhk">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="true">是</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <div style="display:flex;justify-content:center">
                  <el-button style="width:312px" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
                </div>
              </el-form>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <!-- 检索结果 -->
      <div class="registration-management-index-content-right">
        <ms-headline title="检索结果" slotLayout="left">
          <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="selectcurrentpage" @change="eventChangePage">全选当前页</el-checkbox>
        </ms-headline>
        <div class="tablebox">
          <el-table class="ms-table" ref="tableRef" style="width: 100% !important;" row-key="rid" :data="tableDataList" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @current-change="currentRowChange" highlight-current-row @cell-mouse-enter="cellmouseenter" @sort-change="onSortChange">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'mobileTel'" :sortable="header.sortable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'peMode'">
                  <span>{{ scope.row.peMode === 1 ? '现场登记' : scope.row.peMode === 2 ? '批量登记' : '自助机登记' }}</span>
                </template>
                <template v-else-if="header.prop === 'ifOut'">
                  <span>{{ scope.row.ifOut ? '是' : '否' }}</span>
                </template>
                <template v-else-if="header.prop === 'idc'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.idc)">{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                  <!-- </el-tooltip> -->
                  <span class="copyclipboard" @click="copyclipboard($msSm.sm4JsDecrypt(scope.row.idc))" v-if="rid === scope.row.rid">复制</span>
                </template>
                <template v-else-if="header.prop === 'bhkPassword'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.bhkPassword)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.bhkPassword)">******</span>
                  <!-- </el-tooltip> -->
                  <span class="copyclipboard" @click="copyclipboard($msSm.sm4JsDecrypt(scope.row.bhkPassword))" v-if="rid === scope.row.rid">复制</span>
                </template>
                <template v-else-if="header.prop === 'mobileTel'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.mobileTel)">{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                  <!-- </el-tooltip> -->
                </template>
                <template v-else-if="header.prop === 'peType'">
                  <span>{{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}</span>
                </template>
                <template v-else-if="header.prop === 'settStats'">
                  <span>{{ tools.getLabelByValue(scope.row.settStats, codeEnum.SETTSTATS_LIST) }}</span>
                </template>
                <template v-else-if="header.prop === 'examinePurpose'">
                  <span>{{ scope.row.examinePurpose == 1 ? '定期监护' : scope.row.examinePurpose == 2 ? '诊断' : '' }}</span>
                </template>
                <template v-else-if="header.prop === 'rhkType'">
                  <span>{{ scope.row.rhkType == 1 ? '期间复查' : scope.row.rhkType == 2 ? '最终复查' : '' }}</span>
                </template>
                <template v-else-if="header.prop === 'birthday'">
                  <span>{{ $msSystem.formatDate(scope.row.birthday, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else-if="header.prop === 'rcdDate'">
                  <span>{{ $msSystem.formatDate(scope.row.rcdDate, 'YYYY-MM-DD HH:mm:ss') }}</span>
                </template>
                <template v-else-if="header.prop === 'peDate'">
                  <span>{{ $msSystem.formatDate(scope.row.peDate, 'YYYY-MM-DD HH:mm:ss') }}</span>
                </template>
                <template v-else-if="header.prop === 'bhkCode'">
                  <span>{{ scope.row.bhkCode }}</span>
                  <span class="copyclipboard" @click="copyclipboard(scope.row.bhkCode)" v-if="rid === scope.row.rid">复制</span>
                </template>
                <template v-else>
                  <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                </template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size="Number(pageSize) || 30" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录 &nbsp;&nbsp;&nbsp; 每页条数&nbsp;&nbsp;&nbsp;</span>
          <el-input style="width:40px !important;" class="ms-input" v-model="pageSize" placeholder="" @blur="handleSizeChange" @input="pagesizeInput" maxlength="3"></el-input>
        </el-pagination>
        <!-- </div> -->
      </div>
    </div>
    <input id="fileFolder" name="fileFolder" type="file" ref="fileFolder" style="display: none;" @change="fileChange" accept=".zip, .rar, .tar.gz" />
    <!-- 个人信息修改弹框 -->
    <medical-edit-index ref="medicalEdit"></medical-edit-index>
    <!-- 批量导入弹框 -->
    <registration-management-children-index ref="registrationChildren" @batchImportFile="batchImportFile"></registration-management-children-index>
    <!-- 批量导入进度条 -->
    <registration-progress-index ref="registrationProgress" @refresh="eventSearch(true)"></registration-progress-index>
    <!-- 修改失败弹框 -->
    <layout-batch-failure-index ref="layoutBatchFailure" @refresh="eventSearch(true)"></layout-batch-failure-index>
    <!-- 批量修改项目组合 -->
    <layout-batch-comb-index ref="layoutBatchComb"></layout-batch-comb-index>
    <!-- 批量修改收费项目 -->
    <layout-batch-charge-index ref="layoutBatchCharge"></layout-batch-charge-index>
    <!-- 选择流转单模板 -->
    <transfer-order-index ref="transferOrder" @printTemplateOrder="printTemplateOrder"></transfer-order-index>
    <!-- 选择检查单模板 -->
    <check-order-index ref="checkOrderRef" @printTemplateOrder="printCheckOrder"></check-order-index>
    <!-- 补打条码 -->
    <layout-barcode-index ref="layoutBarcode" @printTube="batchPrintTube"></layout-barcode-index>
    <!-- 修改日期 -->
    <layout-date-index ref="layoutDate"></layout-date-index>
    <layout-check-index ref="layoutCheck"></layout-check-index>
    <!-- 职业放射问诊 -->
    <inquiry-dialog-index ref="inquiryDialogIndex"></inquiry-dialog-index>
    <!-- 公卫问诊 -->
    <public-qnquiry ref="publicqnquiry"></public-qnquiry>
    <!-- 特殊修改弹出框 -->
    <dept-special-edit-index ref="deptSpecialEditIndex"></dept-special-edit-index>
    <!-- 拍照 -->
    <registration-photo-index ref="registrationPhoto"></registration-photo-index>
    <!-- 套餐修复进度条弹框 -->
    <package-progress-index ref="packageProgress" @reviewFail="reviewFail"></package-progress-index>
    <!-- 特殊修改-职业转福利进度条弹框 -->
    <occToWelf-progress-index ref="occToWelfProgress" @reviewFail="reviewOccToWelFail" @refresh="eventSearch(true)"></occToWelf-progress-index>
    <!-- fastreport 流转单打印、预览-->
    <frprint :ref="frprintSheet"></frprint>
    <!-- fastreport 条码打印 -->
    <frprint :ref="frprintTube"></frprint>
    <!-- 检查单-职业 -->
    <frprint :ref="checkfrprintTube"></frprint>
    <!-- fasterreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 流转单、条码模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <pic-management ref="picManagement"></pic-management>
    <hazardous-update ref="hazardousRef"></hazardous-update>
    <!-- 登记日期、体检日期批量修改 LayoutBatchDateIndex-->
    <layout-batch-date-index ref="layoutBatchDateRef" @refresh="eventSearch(true)"></layout-batch-date-index>
    <!-- 报道日期选择 -->
    <layout-batch-bddate-index ref="layoutBatchBddateRef" @refresh="eventSearch(true)"></layout-batch-bddate-index>
    <!-- 高拍仪组件 -->
    <MedicalGpy ref="wsDllGpyRef" :selectRow="selectRow"></MedicalGpy>
    <!-- 证件号修改 -->
    <IdcModify ref="idcModify" @refresh="eventSearch"></IdcModify>
    <!-- 批量查询 -->
    <batch-query-condition ref="batchQueryConditionRef" @eventSearch="eventAllSearch"></batch-query-condition>
    <!-- 查询条件配置弹窗 -->
    <query-setting ref="querySetting"></query-setting>
  </div>
</template>

<script>
import MedicalEditIndex from '../../edit/Index.vue'
import MedicalGpy from '@/views/medical/registration/management/components/gpy/Index.vue'
import RegistrationManagementChildrenIndex from './children/Index.vue'
import RegistrationProgressIndex from './progress/Index.vue'
import LayoutBatchFailureIndex from './components/layout/batch/failure/Index.vue'
import LayoutBatchCombIndex from './components/layout/batch/comb/Index.vue'
import LayoutBatchChargeIndex from './components/layout/batch/charge/Index.vue'
import LayoutBarcodeIndex from './components/layout/barcode/Index.vue'
import TransferOrderIndex from './components/transferOrder/Index.vue'
import CheckOrderIndex from './components/checkOrder/Index'
import LayoutDateIndex from './components/layout/date/Index.vue'
import LayoutCheckIndex from './components/layout/check/Index.vue'
import InquiryDialogIndex from '../../../inquiry/components/dialog/Index.vue'
import PublicQnquiry from './components/publicqnquiry/Index.vue'
import PicManagement from './components/picManagement/Index.vue'
import RegistrationPhotoIndex from './photo/Index.vue'
import PackageProgressIndex from './packageProgress/Index.vue'
import OccToWelfProgressIndex from './occToWelfProgress/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJs from '@/views/medical/js/common.js'
import Tool from './js/tool'
import DeptSpecialEditIndex from '../../dept/Index.vue'
import HazardousUpdate from './components/hazardousUpdate/Index.vue'
import LayoutBatchDateIndex from './components/layout/batch/date/Index'
import LayoutBatchBddateIndex from './components/layout/batch/bddate/Index'
import IdcModify from './components/layout/idcmodify/Index.vue'
import BatchQueryCondition from './components/batchQueryCondition/Index'
import QuerySetting from './components/querySetting/Index.vue'

export default {
  name: 'RegistrationManagementIndex',
  components: { MedicalEditIndex, RegistrationManagementChildrenIndex, RegistrationProgressIndex, LayoutBatchFailureIndex, LayoutBatchCombIndex, TransferOrderIndex, CheckOrderIndex, LayoutBatchChargeIndex, LayoutBarcodeIndex, LayoutDateIndex, LayoutCheckIndex, InquiryDialogIndex, PublicQnquiry, DeptSpecialEditIndex, RegistrationPhotoIndex, PackageProgressIndex, PicManagement, OccToWelfProgressIndex, HazardousUpdate, LayoutBatchDateIndex, LayoutBatchBddateIndex, IdcModify, MedicalGpy, BatchQueryCondition, QuerySetting },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      menuCode: '2ba5fe25a7376ff6',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      selectBusinessListRef: 'selectBusinessListRef' + this.$msSystem.uuid(),
      commonJs: CommonJs,
      tools: Tools,
      msFastreport: 'msFastreport' + this.$msSystem.uuid(),
      frprintSheet: 'frprintSheet' + this.$msSystem.uuid(),
      frprintTube: 'frprintTube' + this.$msSystem.uuid(),
      checkfrprintTube: 'checkfrprintTube' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      templateData: {},
      msForm: {
        currentPage: 1,
        rcdUserUidList: '', // 登记人员
        insUnitUid: '', //检查机构uid
        peModes: [], //登记方式
        perCrptId: '', //用人单位id
        peTypes: [], //体检类型
        bhkCodeStart: '', //起始体检编号
        bhkCodeEnd: '', //结束体检编号
        peDateStart: '', //体检开始日期
        peDateEnd: '', //体检结束日期
        rcdDateStart: this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm'), //登记开始日期
        rcdDateEnd: this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm'), //登记结束日期
        personNameLike: '', //人员姓名
        idc: '', //证件号码
        bhkschIds: [], //体检套餐id
        labelNameLike: '', // 人员标签
        settStatss: [], //结算状态
        ifDgn: [], // 主检状态
        bhkTypeList: [],
        ifOut: [false], // 外出状态
        ifTransfer: [false],
        sexList: [],
        maritalStatusList: [],
        rhkTypeList: [], // 复查类型
        ifRhkList: [], // 复检登记
        orderColumn: '', //排序字段
        orderFlag: '', //排序方式
        workCrptId: '',
        rmk: '',
        bhkCodeStrs: '', //批量查询
        workStateCodeList: [],
        ifMixBhk: [true, false], // 是否是混合体检
        perCrptIdList: [], //用人单位id
        workCrptIdList: [] //用工单位
      },
      indeterminate: false,
      pageSize: 10,
      total: 0,
      allChecked: false,
      tableDataList: [],
      isShow: false,
      registerPersonList: [], // 登记人员
      checkUnitList: [],
      // ginsengInfo: {
      //   peType: null, //体检类型
      //   crptId: '' //企业id
      // },
      // 新增、修改、删除、导出、导入、项目修改（增加项目、删除项目）、收费修改（增加收费项目、删除收费项目）、打印（打印通知单、打印条码）、采集、预览
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'plchax', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'xg', disabled: false, btncode: '0d55c51284439682' },
        { name: 'sc', disabled: true, btncode: 'cd413ea12a24d9b2' },
        { name: 'dc', disabled: false, btncode: '' },
        { name: 'dr' },
        { name: 'bd', disabled: true },
        { name: 'sm', disabled: false },
        {
          ico: require('@/assets/ico/ic_xiugai.svg'),
          reportName: '项目修改',
          name: 'xm',
          disabled: false,
          btncode: '85e24e5601c14b99',
          list: [
            {
              ico: require('@/assets/ico/small/ic_tianjiaxiangmu.svg'),
              menuname: '增加项目'
            },
            {
              ico: require('@/assets/ico/small/ic_shanchu.svg'),
              menuname: '删除项目'
            }
          ]
        },
        {
          ico: require('@/assets/ico/ic_xiugai.svg'),
          reportName: '收费修改',
          name: 'sf',
          disabled: false,
          btncode: '689845e9f433c179',
          list: [
            {
              ico: require('@/assets/ico/small/ic_tianjiaxiangmu.svg'),
              menuname: '增加收费项目'
            },
            {
              ico: require('@/assets/ico/small/ic_shanchu.svg'),
              menuname: '删除收费项目'
            }
          ]
        },
        { name: 'tcxf', btncode: '7ad57d4c49a05a1f', disabled: false },
        { name: 'gwwz', ico: require('@/assets/ico/ic_wenzhen.png'), chineseaname: '问诊修改', btncode: '588342b2e4c1c4e9', disabled: false },
        { name: 'zjxg', disabled: false, btncode: '1b93ab849a7a8d05' },
        {
          name: 'rqxg',
          ico: require('@/assets/ico/ic_xiugai.png'),
          reportName: '日期修改',
          disabled: false,
          btncode: '018c4846ec65ba9a',
          list: [
            {
              ico: require('@/assets/ico/ic_xiugai.png'),
              menuname: '日期修改'
            },
            {
              ico: require('@/assets/ico/ic_xiugai.png'),
              menuname: '登记日期修改'
            },
            {
              ico: require('@/assets/ico/ic_xiugai.png'),
              menuname: '体检日期修改'
            }
          ]
        },
        { name: 'tsxg', disabled: false, btncode: '2a9e8c2a74698277' },
        { name: 'tpgl', disabled: true, btncode: '' },
        {
          ico: require('@/assets/ico/ic_dayin.svg'),
          reportName: '打印',
          name: 'dy',
          disabled: false,
          list: [
            {
              ico: require('@/assets/ico/small/ic_dayin.svg'),
              menuname: '打印流转单'
            },
            {
              ico: require('@/assets/ico/small/ic_dayin.svg'),
              menuname: '打印条码'
            },
            {
              ico: require('@/assets/ico/small/ic_dayin.svg'),
              menuname: '打印检查单-职业'
            }
          ]
        },
        { name: 'cj1' },
        {
          ico: require('@/assets/ico/ic_peizhi.png'),
          reportName: '模板设计',
          name: 'mbpz',
          disabled: true,
          btncode: '85e24e5601c14b99',
          list: [
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '流转单'
            },
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '条码'
            },
            {
              ico: require('@/assets/ico/small/ic_dayin.svg'),
              menuname: '检查单-职业'
            }
          ]
        },
        { name: 'zpdr', disabled: false, btncode: '' },
        { name: 'zpdc', disabled: true, btncode: '' },
        { name: 'zjhxg', disabled: false, btncode: '3b77fad6a264728c' },
        {
          name: 'spxg',
          disabled: false,
          btncode: 'dd07533158d8efe0',
          reportName: '特殊修改',
          ico: require('@/assets/ico/ic_xiugai.png'),
          list: [
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '职业转福利',
              disabled: true
            },
            {
              ico: require('@/assets/ico/small/ic_shanchu.svg'),
              menuname: '危害因素修改'
            },
            {
              ico: require('@/assets/ico/ic_taocanxiufu.svg'),
              menuname: '危害因素恢复'
            }
          ]
        },
        { name: 'cxtjpz', disabled: false }
      ],
      selectedDataList: [],
      ifClose: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: Tool.tableHeaderList(),
      selectRow: null,
      rid: '',
      yulan: false,
      ifWechat: false, // 是否包含微信
      ifYtjOpen: false, // 自助机是否开启
      idc: '',
      selectcurrentpage: false,
      scanFiles: [],
      workStateList: [],
      queryList: [],
      crptIdList: []
    }
  },
  watch: {
    // 'msForm.peTypes'(newVal) {
    //   this.ginsengInfo.peType = newVal.join(',')
    // },
    // 'msForm.perCrptIdList'(newVal) {
    //   const str = newVal && newVal.length > 0 ? newVal.join(',') : ''
    //   this.ginsengInfo.crptId = str
    // },
    'selectedDataList.length'(val) {
      // 操作栏安按钮不禁用
      Tool.disabledBtn(this.layoutActionList, false)
      if (!val) {
        // 操作栏安按钮禁用
        Tool.disabledBtn(this.layoutActionList, true)
      }
      // 日期修改 'rqxg'

      const rqxgRes = this.layoutActionList.find(e => e.name === 'rqxg')
      if (rqxgRes) {
        rqxgRes.disabled = val || this.selectRow ? false : true
      }
      // 特殊修改-职业转福利
      const res = this.layoutActionList.find(e => e.name === 'spxg')
      if (!res) return
      const response = res.list.find(e => (e.menuname = '职业转福利'))
      response.disabled = !val ? true : false
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        const indexOne = this.layoutActionList.findIndex(e => e.name === 'sm')
        if (!v) {
          this.layoutActionList[index].disabled = true
          this.layoutActionList[indexOne].disabled = true
          // 工具栏按钮修改控制
          Tool.controlBtn(this.layoutActionList, true, false)
        } else {
          this.layoutActionList[index].disabled = false
          this.layoutActionList[indexOne].disabled = false
          // 工具栏按钮修改控制
          Tool.controlBtn(this.layoutActionList, false, v.ifInquiryComplete)
        }
      },
      immediate: true
    }
  },
  computed: {
    // routerLoading() {
    //   return this.$store.state.routerLoading
    // },
    // simpleCodeList() {
    //   return this.$store.state.SimpleCode.simpleCodeInfo[`s${this.codeType}`]
    // }
  },
  async created() {
    this.queryList = this.$msLocalStorage.getLocalStorage('registerQueryStr') ? JSON.parse(this.$msLocalStorage.getLocalStorage('registerQueryStr')) : ['组织机构', '企业名称', '体检编号', '登记方式', '部门', '体检类型', '登记日期', '体检日期', '人员姓名', '证件号码', '体检套餐', '人员标签', '登记人员', '婚姻状况', '在岗状态', '备注', '结算状态', '体检状态', '是否外出体检', '是否转岗', '性别', '复检登记', '复检类型', '是否是混合体检']
    // 恢复上次默认pagesize
    this.pageSize = localStorage.getItem('registrationManagementPageSize') || 30
    // 设置_this
    CommonJs.setThat(this)
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
    // 获取是否包含微信（本地存储）
    this.ifWechat = await Tools.getIfWechat(this)
    // 自助一体机是否开启
    this.getYtjOpen()
  },
  mounted() {
    this.$msApiCache.parameterCacheValue(this, 'REGISTER_RMK_NUM', parameterValue => {
      let rmkLength
      if (parameterValue != 1 && parameterValue != 2 && parameterValue != 3 && parameterValue != 4 && parameterValue != 5) {
        rmkLength = 1
      } else {
        rmkLength = Number(parameterValue)
      }
      for (let i = 0; i < rmkLength; i++) {
        if (i > 0) {
          const x = i + 1
          this.tableHeaderList.push({ prop: 'rmk' + x, label: '备注' + x, width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' })
        }
      }
      setTimeout(() => {
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }, 1000)
    })
    // 设置this
    Tool.setThat(this)
    // 控制按钮显示
    this.getbtncode()
    this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })
    // 获取登记人员
    this.getRegisterPerson()
    this.getCheckUnit()
    // 表格列选项初始化

    // 操作栏安按钮禁用
    Tool.disabledBtn(this.layoutActionList, true)
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIds = checkData.map(i => i.rid)
    },
    photoExport() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/downloadUserPic-1',
        {
          ridList: this.selectedDataList.map(e => e.rid)
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return
          this.photoList = res.bhkList || []
          if (this.photoList.length > 0) {
            const urlPathList = this.photoList.map(it => {
              return this.file + it.photo
            })
            const urlNameList = this.photoList.map(it => {
              return it.name
            })
            this.batchDownloadImages(urlPathList, urlNameList)
          }
        }
      )
    },

    async batchDownloadImages(urls, filenames = []) {
      for (let i = 0; i < urls.length; i++) {
        const url = urls[i]
        const filename = filenames[i]
        try {
          const response = await fetch(url)
          const blob = await response.blob()
          const blobUrl = URL.createObjectURL(blob)

          const a = document.createElement('a')
          a.href = blobUrl
          a.download = filename
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)

          // 释放内存
          setTimeout(() => URL.revokeObjectURL(blobUrl), 100)
        } catch (error) {
          console.error(`下载 ${url} 失败:`, error)
        }
      }
    },
    // 扫描（高拍仪扫描文件）
    scanning() {
      // 主窗口高拍仪
      this.$refs['wsDllGpyRef'] && this.$refs['wsDllGpyRef'].openGpy()
    },
    // 获取高拍仪扫描文件
    sacnningFile(result) {
      const base64 =
        'data:image/png;base64,' +
        result
          .trim()
          .replace(/\r\n/g, '')
          .replace(/\n/g, '')
      this.scanFiles.push({
        url: base64
      })
    },
    async setQuery() {
      this.queryList = this.$msLocalStorage.getLocalStorage('registerQueryStr') ? JSON.parse(this.$msLocalStorage.getLocalStorage('registerQueryStr')) : ['组织机构', '企业名称', '体检编号', '登记方式', '部门', '体检类型', '登记日期', '体检日期', '人员姓名', '证件号码', '体检套餐', '人员标签', '登记人员', '婚姻状况', '在岗状态', '备注', '结算状态', '体检状态', '是否外出体检', '是否转岗', '性别', '复检登记', '复检类型', '是否是混合体检']

      if (this.queryList.includes('部门')) {
        this.$nextTick(() => {
          this.eventCompanySelect()
        })
      }
      if (this.queryList.includes('体检类型')) {
        this.$nextTick(() => {
          // 获取体检类型
          Tools.peTypeList(this, data => {
            this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
          })
        })
      }
      this.msForm.rcdDateStart = this.queryList.includes('登记日期') ? this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : '' //登记开始日期
      this.msForm.rcdDateEnd = this.queryList.includes('登记日期') ? this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : '' //登记结束日期
      this.$nextTick(() => {
        this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
      })
      this.msForm.personNameLike = this.queryList.includes('人员姓名') ? this.msForm.personNameLike : ''
      this.msForm.idc = this.queryList.includes('证件号码') ? this.msForm.idc : ''
      this.msForm.bhkschIds = this.queryList.includes('体检套餐') ? this.msForm.bhkschIds : []
      this.msForm.labelNameLike = this.queryList.includes('人员标签') ? this.msForm.labelNameLike : ''
      if (this.queryList.includes('登记人员')) {
        this.$nextTick(() => {
          // 设置登记人员
          this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].setDataList(this.registerPersonList)
          // 登记人员改变事件
          this.eventRegisterPersonChange()
        })
      } else {
        this.msForm.rcdUserUidList = []
      }
      if (this.queryList.includes('婚姻状况')) {
        this.$nextTick(() => {
          this.simpleCodeChangeCertType()
        })
      } else {
        this.msForm.maritalStatusList = []
      }
      if (this.queryList.includes('在岗状态')) {
        this.$nextTick(() => {
          this.eventPetypeChange()
        })
      } else {
        this.msForm.workStateCodeList = []
      }

      this.msForm.rmk = this.queryList.includes('备注') ? this.msForm.rmk : ''
      this.msForm.settStatss = this.queryList.includes('结算状态') ? this.msForm.settStatss : []
      this.msForm.ifOut = this.queryList.includes('是否外出体检') ? this.msForm.ifOut : [false]
      this.msForm.ifTransfer = this.queryList.includes('是否转岗') ? this.msForm.ifTransfer : [false]
      this.msForm.sexList = this.queryList.includes('性别') ? this.msForm.sexList : []
      this.msForm.ifRhkList = this.queryList.includes('复检登记') ? this.msForm.ifRhkList : []
      this.msForm.rhkTypeList = this.queryList.includes('复检类型') ? this.msForm.rhkTypeList : []
      this.msForm.ifMixBhk = this.queryList.includes('是否是混合体检') ? this.msForm.ifMixBhk : [true, false]
      this.eventSearch()
    },
    cxtjpz() {
      this.$refs.querySetting.dialogVisible = true
    },
    zjhxg() {
      this.$refs.idcModify.setShow(this.selectRow)
    },
    eventChangePage() {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, false)
      this.getCheckDataList()
      if (this.selectcurrentpage) {
        this.searchAllTableList()
      }
    },
    tpgl() {
      this.$refs.picManagement.setData(this.selectRow.rid)
    },
    pagesizeInput(v) {
      // 获取输入框的值
      let value = v
      // 使用正则表达式匹配正整数
      value = value.replace(/[^\d]/g, '') // 只保留数字
      // 更新输入框的值
      this.pageSize = value
    },
    handleSizeChange() {
      if (this.pageSize == 0 || this.pageSize == '') {
        this.pageSize = 30
      }
      localStorage.setItem('registrationManagementPageSize', this.pageSize)

      if (this.selectcurrentpage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
        this.getCheckDataList()
      }
      this.selectcurrentpage = false
      this.eventSearch(true)
    },
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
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
    // 婚姻状况
    simpleCodeChangeCertType() {
      const maritalStatusList = this.$refs.certTypeList && this.$refs.certTypeList.getSimpleCodeList()
      this.msForm.maritalStatusList = maritalStatusList.length > 0 ? maritalStatusList.map(it => it.codeNo) : []
    },
    // 获取自助一体机是否开启
    getYtjOpen() {
      this.$msApiCache.parameterCacheValue(this, CodeEnum.SELF_MACHINE_CONFIG.key, parameterValue => {
        this.ifYtjOpen = ~~parameterValue === 1 ? true : false
      })
    },
    //照片导入
    zpdr() {
      this.$refs.fileFolder.click()
    },

    fileChange(e) {
      this.$store.commit('ROUTER_LOADING', true)
      const formData = new FormData()
      formData.append('file', e.target.files[0])
      this.$msSystem.uploadFile(this.api + '/npe/uploadTjBhkPhoto-0', formData, this.uploadSuccess, this.uploadError)
    },

    uploadSuccess(data) {
      if (data.type == '00') {
        this.$msSystem.message(data.mess, 'success')
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$refs.fileFolder.value = ''
    },

    uploadError() {
      this.$refs.fileFolder.value = ''
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('网络连接失败', 'error')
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
    // 流转单/条码打印模板配置
    dyTempaltePz(index) {
      this.templateData = {
        requestmode: 'postJson',
        params: { bhkId: this.selectRow.rid, bhkIdList: Array.of(this.selectRow.rid) }
      }
      // 条码
      if (index === 1) {
        this.templateData.reportType = CodeEnum.REPORT_TYPE_19.key
        this.templateData.api = '/npe/getBarCodePrintPath-1'
        // 判断条码弹框是否打开
        Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_19.key))
          .then(data => {
            if (data.length === 1) {
              this.templateData.params.printId = data[0].rid
              Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
              return
            }
            // 选择条码模板（弹框）
            this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_19.key))
          })
          .catch(err => {
            this.$msSystem.message(`${err.mess}`, 'error')
          })
      } else if (index === 0) {
        // 流转单
        this.templateData.reportType = CodeEnum.REPORT_TYPE_18.key
        this.templateData.api = '/npe/transferOrder-1'
        // 判断流转单弹框是否打开
        Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_18.key))
          .then(data => {
            if (data.length === 1) {
              this.templateData.params.printId = data[0].rid
              Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
              return
            }
            // 选择流转单模板（弹框）
            this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_18.key))
          })
          .catch(err => {
            this.$msSystem.message(`${err.mess}`, 'error')
          })
      } else if (index === 2) {
        // 检查单-职业
        this.templateData.reportType = CodeEnum.REPORT_TYPE_42.key
        this.templateData.api = '/npe/checklistPrintData-1'
        // 判断检查单弹框是否打开
        Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_42.key))
          .then(data => {
            if (data.length === 1) {
              this.templateData.params.printId = data[0].rid
              Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
              return
            }
            // 选择流转单模板（弹框）
            this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_42.key))
          })
          .catch(err => {
            this.$msSystem.message(`${err.mess}`, 'error')
          })
      }
    },
    // 获取流转单|条码打印|检查单-职业模板rid
    confirmOrder(printModel) {
      this.templateData.params.printId = printModel
      Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 流转单/条码打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypes = arr.map(e => e.key)
      const newArr = this.msForm.peTypes.map(e => ~~e)
      this.workStateList = Tools.filterWrkstaListbj(newArr)
      this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.workStateList, ['key', m]) > -1)
    },
    //判断导出是明文或密文
    getbtncode() {
      const res = this.layoutActionList.find(e => e.name === 'dc')
      if (this.$msValidate.checkbtns('019d944002913d24') && this.$msValidate.checkbtns('4a2d3a6e9af0546c')) {
        res.btncode = '019d944002913d24'
      } else if (this.$msValidate.checkbtns('019d944002913d24') && !this.$msValidate.checkbtns('4a2d3a6e9af0546c')) {
        res.btncode = '019d944002913d24'
      } else if (!this.$msValidate.checkbtns('019d944002913d24') && this.$msValidate.checkbtns('4a2d3a6e9af0546c')) {
        res.btncode = '4a2d3a6e9af0546c'
      } else {
        res.btncode = '019d944002913d24'
      }
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_18.key, CodeEnum.REPORT_TYPE_19.key])
    },
    // 主窗口弹窗提示消息
    promptInfo() {
      // 提示信息
      Tool.promptInfo(this)
    },
    //获取选中的项
    getCheckDataList() {
      this.selectedDataList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      // this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)
      // this.getCheckDataList()
      if (checkType == '2') {
        this.searchAllTableList()
      } else if (checkType == '0') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, 0)
        this.getCheckDataList()
      }
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },

    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        ...this.msForm,
        pageSize: this.pageSize,
        rcdUserUidList: this.msForm.rcdUserUidList || [],
        peModes: this.msForm.peModes.length ? this.msForm.peModes.join(',') : '',
        peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : '',
        bhkschIds: this.msForm.bhkschIds.length ? this.msForm.bhkschIds.join(',') : '',
        settStatss: this.msForm.settStatss.length ? this.msForm.settStatss.join(',') : '',
        ifDgn: this.msForm.ifDgn.length === 1 ? this.msForm.ifDgn.join(',') : null,
        ifOut: this.msForm.ifOut.length === 1 ? this.msForm.ifOut.join(',') : null,
        ifTransfer: this.msForm.ifTransfer.length === 1 ? this.msForm.ifTransfer.join(',') : null,
        rhkTypeList: this.msForm.rhkTypeList || [],
        ifRhkList: this.msForm.ifRhkList || [],
        workStateCodeList: this.msForm.workStateCodeList || [],
        ifMixBhk: this.msForm.ifMixBhk.length === 2 ? null : this.msForm.ifMixBhk[0]
      }
      for (const key in param) {
        if (!param[key] || key === 'currentPage') {
          delete param[key]
        }
      }
      if (this.selectcurrentpage) {
        param.currentPage = this.msForm.currentPage
      }
      // 防止ifMixBhk被删除
      param.ifMixBhk = this.msForm.ifMixBhk.length === 2 ? null : this.msForm.ifMixBhk[0]
      this.$msSystem.postJson(this.api + '/npe/getBhkList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, data.bhkList)
        // if (this.selectcurrentpage) {
        this.getCheckDataList()
        // }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    currentRowChange(row) {
      // 修改按钮控制
      this.selectRow = row
    },
    // 修改体检信息
    edit() {
      const obj = this.selectRow
      const rid = obj.rid
      let differenceType = 4
      if (obj.ifAppo) {
        differenceType = 1
        obj.bebhkId = rid
      } else if (obj.ifRhk) {
        differenceType = 2
        obj.rhkId = rid
      } else if (obj.ifDelayBhk) {
        differenceType = 3
        obj.rhkId = rid
      }
      obj.differenceType = differenceType
      obj.flag = true
      // 打开编辑弹框
      this.$refs.medicalEdit.setShow({ uid: 'MedicalEditIndex-1', type: 1, obj })
    },
    // 科室特殊修改
    deptSpecialEdit() {
      this.$refs['deptSpecialEditIndex'] && this.$refs['deptSpecialEditIndex'].showDialog(this.selectRow.rid)
    },
    // 删除体检信息
    deleteBhk() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除体检信息？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          Tool.deleteBhkId(this)
        })
    },
    // 导出体检信息
    batchExport() {
      Tool.batchExport(this)
    },
    // 报道 批量
    bd() {
      const bhkIdList = this.selectedDataList && this.selectedDataList.length ? this.selectedDataList.map(e => e.rid) : [this.selectRow.rid]
      this.$refs.layoutBatchBddateRef.setShow(bhkIdList)
    },
    // 项目组合修改
    batchXm(index) {
      Tool.editDialog(this, 'layoutBatchComb', index)
    },
    // 收费项目修改
    batchSf(index) {
      Tool.editDialog(this, 'layoutBatchCharge', index)
    },
    // 套餐修复
    batchTc() {
      const bhkIdList = Tool.selectBhkId(this)
      // 进度条
      this.$refs.packageProgress.setShow(bhkIdList)
    },
    // 套餐更新失败原因
    reviewFail(failList) {
      this.$refs.layoutBatchFailure.setShow(4, failList)
    },
    //修改日期
    updateTime(index) {
      if (index === 0) return this.$refs.layoutDate.setShow(null, [this.selectRow.rid])
      const bhkIdList = this.selectedDataList && this.selectedDataList.length ? this.selectedDataList.map(e => e.rid) : [this.selectRow.rid]
      this.$refs.layoutBatchDateRef.setShow(index, bhkIdList)
    },
    //主检修改
    updateCheck() {
      this.$refs.layoutCheck.setShow(null, [this.selectRow.rid])
    },
    // 打印
    batchPrint(index) {
      Tool.printer(this, index)
    },
    // 获取流转单打印模板
    printTemplateOrder(printModel) {
      Tool.printSheetBatch(this, printModel)
    },
    // 选择检查单打印模板
    printCheckOrder(printModel) {
      Tool.printerChecklist(this, printModel)
    },
    // 批量补打条码
    batchPrintTube(printList) {
      Tool.batchPrintTube(this, printList)
    },
    // 获取登记人员
    getRegisterPerson() {
      this.$msSystem.get(this.api + '/npe/getRcdUserList-1', {}, true, true, result => {
        this.registerPersonList = result.userInfoList
        this.$nextTick(() => this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].setDataList(this.registerPersonList))
      })
    },
    // 登记人员选择
    eventRegisterPersonChange() {
      const res = this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].getDataList()
      this.msForm.rcdUserUidList = (res && res.map(e => e.uid)) || []
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.checkUnitList = result.unitList
        this.msForm.insUnitUid = this.users && this.users.fkByUnitId && this.users.fkByUnitId.uid
        // 搜索
        this.eventSearch(true)
      })
    },
    // 登记日期选择
    eventRegisterChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.msForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    //用人单位选择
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
      this.crptIdList = this.msForm.perCrptIdList.concat(this.msForm.workCrptIdList)
    },
    //用工单位选择
    eventCompanySelect1() {
      const list = this.$refs.companySelect2.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        this.msForm.workCrptIdList = rids
      } else {
        this.msForm.workCrptIdList = ''
      }
      this.crptIdList = this.msForm.perCrptIdList.concat(this.msForm.workCrptIdList)
    },
    // 检索
    eventSearch(clear = true) {
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.selectcurrentpage = false
        this.msForm.currentPage = 1
        this.msForm.bhkCodeStrs = ''
      }
      const isProfessioalorRadiation = this.msForm.peTypes.includes(this.codeEnum.PE_PROFESSIONAL.key.toString()) || this.msForm.peTypes.includes(this.codeEnum.PE_RADIATION.key.toString())
      const param = {
        ...this.msForm,
        pageSize: this.pageSize,
        rcdUserUidList: this.msForm.rcdUserUidList || [],
        peModes: this.msForm.peModes.length ? this.msForm.peModes.join(',') : '',
        peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : '',
        bhkschIds: this.msForm.bhkschIds.length ? this.msForm.bhkschIds.join(',') : '',
        settStatss: this.msForm.settStatss.length ? this.msForm.settStatss.join(',') : '',
        ifDgn: this.msForm.ifDgn.length === 1 ? this.msForm.ifDgn.join(',') : null,
        ifOut: this.msForm.ifOut.length === 1 ? this.msForm.ifOut.join(',') : null,
        ifTransfer: this.msForm.ifTransfer.length === 1 ? this.msForm.ifTransfer.join(',') : null,
        rhkTypeList: isProfessioalorRadiation ? this.msForm.rhkTypeList || [] : null,
        ifRhkList: isProfessioalorRadiation ? this.msForm.ifRhkList || [] : null,
        workStateCodeList: this.msForm.workStateCodeList || [],
        ifMixBhk: this.msForm.ifMixBhk.length === 2 ? null : this.msForm.ifMixBhk[0]
      }
      for (const key in param) {
        if (!param[key]) {
          delete param[key]
        }
      }
      // 防止ifMixBhk被删除
      param.ifMixBhk = this.msForm.ifMixBhk.length === 2 ? null : this.msForm.ifMixBhk[0]
      this.$msSystem.postJson(this.api + '/npe/getBhkList-1', param, true, true, this.onSuccess, this.error, { clear })
    },
    onSuccess(data, { clear, ifAll, param }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        data.bhkList.forEach(item => {
          this.orgNameArr = []
          this.workTypeNameArr = []
          this.workNumArr = []
          this.expoHazardsArr = []
          this.expoRaHazardsArr = []
          this.hazardsArr = []
          this.workStateName = []
          if (item.workInfoList && item.workInfoList.length > 0) {
            item.workInfoList.forEach(it => {
              if (it.orgName) {
                this.orgNameArr.push(it.orgName)
              }
              if (it.workTypeName) {
                this.workTypeNameArr.push(it.workTypeName + (it.workOther ? `（${it.workOther}）` : ''))
              }
              if (it.workNum) {
                this.workNumArr.push(it.workNum)
              }
              if (it.workStateName) {
                this.workStateName.push(it.workStateName)
              }
              if (it.expoHazards) {
                if (it.expoHazards.indexOf('、') == -1) {
                  this.expoHazardsArr.push(it.expoHazards)
                } else {
                  this.expoHazardsArr = [...this.expoHazardsArr, ...it.expoHazards.split('、')]
                }
              }
              if (it.expoRaHazards) {
                if (it.expoRaHazards.indexOf('、') == -1) {
                  this.expoRaHazardsArr.push(it.expoRaHazards)
                } else {
                  this.expoRaHazardsArr = [...this.expoRaHazardsArr, ...it.expoRaHazards.split('、')]
                }
              }
              if (it.hazards) {
                if (it.hazards.indexOf('、') == -1) {
                  this.hazardsArr.push(it.hazards)
                } else {
                  this.hazardsArr = [...this.hazardsArr, ...it.hazards.split('、')]
                }
              }
              if (it.workNum) {
                this.workNumArr.push(it.workNum)
              }
            })
          }
          item.orgName = this.orgNameArr.length > 0 ? [...new Set(this.orgNameArr)].join('、') : ''
          item.workType = this.workTypeNameArr.length > 0 ? [...new Set(this.workTypeNameArr)].join('、') : ''
          item.workNum = this.workNumArr.length > 0 ? [...new Set(this.workNumArr)].join('、') : ''
          item.hazards = this.hazardsArr.length > 0 ? [...new Set(this.hazardsArr)].join('、') : ''
          item.expoHazards = this.expoHazardsArr.length > 0 ? [...new Set(this.expoHazardsArr)].join('、') : ''
          item.expoRaHazards = this.expoRaHazardsArr.length > 0 ? [...new Set(this.expoRaHazardsArr)].join('、') : ''
          item.workStateName = this.workStateName.length > 0 ? [...new Set(this.workStateName)].join('、') : ''
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, data.bhkList, data.bhkCount, clear)
        this.total = data.bhkCount
        // this.pageSize = data.pageSize
        // 批量查询
        if (ifAll && data.bhkList?.length) {
          this.$store.commit('ROUTER_LOADING', true)
          delete param.currentPage
          this.$msSystem.postJson(this.api + '/npe/getBhkList-1', param, true, true, this.searchAllTableListSuccess, this.error)
        }
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkList.find(e => e.rid === this.selectRow.rid)
        if (!res) {
          this.selectRow = null
        } else {
          this.selectRow = res
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 批量检索
    eventBatchSearch() {
      this.$refs.batchQueryConditionRef.setShow()
    },
    // 批量检索 体检编号
    eventAllSearch(value) {
      // 获取所有符合条件的数据集合（只包含rid字段）
      this.$store.commit('ROUTER_LOADING', true)
      this.selectcurrentpage = false
      this.msForm.bhkCodeStrs = value
      const param = {
        pageSize: this.pageSize,
        bhkCodeStrs: value,
        currentPage: 1
      }
      this.$msSystem.postJson(this.api + '/npe/getBhkList-1', param, true, true, this.onSuccess, this.error, { clear: true, ifAll: true, param })
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    // 当前页改变事件
    currentChange(val) {
      this.selectRow = null
      this.msForm.currentPage = val
      this.eventSearch(false)
      if (this.selectcurrentpage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
        this.getCheckDataList()
      }
      this.selectcurrentpage = false
    },
    // 批量导入
    importFile() {
      // 打开弹框
      this.$refs.registrationChildren.setShow()
    },
    // 批量导入
    batchImportFile(file) {
      this.$refs.registrationProgress.setShow(file)
    },
    // 照片采集
    batchPhotoCol() {
      this.$refs.registrationPhoto.setShow()
    },
    // 职业放射/公卫问诊
    gwwz() {
      // 问诊查看、修改
      Tool.editGwwz(this, this.selectRow)
    },
    // 特殊修改-职业转福利、危害因素修改
    specialMmodifi(index) {
      // 职业转福利
      if (index === 0) return Tool.occupationToWel(this)
      // 危害因素修改
      if (index === 1) return Tool.delHazards(this)
      // 危害因素恢复
      if (index === 2) return Tool.recoverHazards(this)
    },
    // 特殊修改-职业转福利更新失败原因
    reviewOccToWelFail(failList) {
      this.$refs.layoutBatchFailure.setShow(5, failList)
    },
    eventExit() {
      // 此处编写阻止菜单关闭方法
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_REGISTER_CAMERA_OPEN', value: JSON.stringify(0) }])
    this.$off()
  }
}
</script>

<style lang="less" scoped>
.registration-management-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex: 1;
    height: 0;
    &-left {
      .expend-bar {
        display: flex;
        flex-direction: column;
        width: 23px;
        height: 100%;
        cursor: pointer;
        .iconfont-box {
          height: 30px;
          line-height: 30px;
          text-align: center;
        }
        i {
          color: #a2adc2;
          cursor: pointer;
        }
        &-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          font-weight: 500;
          color: #3953b3;
        }
      }
      .query-area {
        display: flex;
        flex-direction: column;
        width: 344px;
        height: 100%;
        &-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 30px;
          padding: 0 12px;
          font-size: 12px;
          background: var(--headlineBackground);
          border-bottom: 1px solid #d8d8d8;
          > div {
            // font-weight: 500;
            // color: #3953b3;
            font-family: var(--headlineSpanFontFamily) !important;
            font-size: var(--headlineSpanFontSize) !important;
            font-weight: var(--headlineSpanFontWeight) !important;
            color: var(--headlineSpanColor) !important;
          }
          i {
            color: #a2adc2;
            cursor: pointer;
          }
        }
        &-form {
          box-sizing: border-box;
          height: calc(100% - 30px);
          padding-top: 10px;
        }
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 4px solid #d1d6df;
      .tablebox {
        flex: 1;
        height: 0;
        .copyclipboard {
          margin-left: 10px;
          color: #2683eb;
          cursor: pointer;
        }
      }
    }
  }
}
</style>
