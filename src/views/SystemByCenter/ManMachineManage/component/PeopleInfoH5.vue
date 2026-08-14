<template>
  <div class="h-full w-full">
    <el-scrollbar>
      <div class="flex flex-row justify-center bg-[#f4f6fa] p-6">
        <div class="flex flex-col gap-4 w-full h-full">
          <!-- 基本信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col items-center gap-4">
                <el-image class="w-24" :src="avatarUrl" :preview-src-list="[avatarUrl]"></el-image>
                <el-text>{{ peopleInfo.fullName }}</el-text>
                <div>
                  <el-text>{{ peopleInfo.sex == 'MAN' ? '男' : '女' }}</el-text>
                  <el-divider direction="vertical"></el-divider>
                  <el-text>{{ peopleInfo.age }}岁</el-text>
                </div>
              </div>
              <el-divider direction="horizontal" border-style="dashed"></el-divider>
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">民族：</el-text>
                  <el-text>{{ peopleInfo.nation }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">家庭住址：</el-text>
                  <el-text>{{ peopleInfo.address }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">联系电话：</el-text>
                  <el-text>{{ peopleInfo.cellphone }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">紧急联系人：</el-text>
                  <el-text>{{ peopleInfo.contactPerson }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">紧急联系人电话：</el-text>
                  <el-text>{{ peopleInfo.contactPersonPhone }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">是否党员：</el-text>
                  <el-text>{{ peopleInfo.partyMember ? '是' : '否' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">健康情况：</el-text>
                  <el-text>{{ peopleInfo.healthStatus ? peopleInfo.healthStatus : '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">学历：</el-text>
                  <el-text>{{ degreeFunc(peopleInfo.degree) }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">进场日期：</el-text>
                  <el-text>{{ peopleInfo.inTime ? dayjs(peopleInfo.inTime).format('YYYY-MM-DD') : '-' }}</el-text>
                </div>
              </div>
            </div>
          </el-card>
          <!-- 施工队伍 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>施工队伍（班组）信息</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo?.constructionTeamList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                  <el-table-column label="施工队伍" min-width="150" prop="constructionName"></el-table-column>
                  <el-table-column label="施工班组" min-width="150" prop="teamName"></el-table-column>
                  <el-table-column label="作业工种" min-width="250" prop="occupationName"></el-table-column>
                  <el-table-column label="创建时间" min-width="160" prop="createTime"> </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 持证信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0" v-if="peopleInfo?.certificateList?.length > 0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>持证信息</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo?.certificateList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="证件类型" prop="typeName" min-width="250">
                    <template #default="{ row }">
                      <div
                        class="!text-[#3F97F8]"
                        @click="showPdfOrPng(row?.photos?.find((item) => item.type === 'front')?.sysFileBOList[0].filePath)">
                        {{ row.typeName }}
                      </div>
                    </template>
                  </el-table-column>

                  <!-- <el-table-column width="200" label="批准/发证/初领日期" prop="issueDate">
                    <template #default="{ row }">
                      {{ dayjs(row.issueDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column> -->
                  <el-table-column label="证书编号" prop="code" width="200"></el-table-column>
                  <el-table-column align="center" label="发证机关" prop="issuingAuthority" />
                  <el-table-column align="center" label="证件有效期至" prop="validPeriodDate" min-width="120">
                    <template #default="{ row }">
                      {{ row.issueDate ? dayjs(row.validPeriodDate).format('YYYY-MM-DD') : '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column align="center" label="下次复审日期" prop="nextAuditDate" min-width="120">
                    <template #default="{ row }">
                      {{ row.issueDate ? dayjs(row.nextAuditDate).format('YYYY-MM-DD') : '-' }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 工种交底 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>工种交底</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo.occupationInfoList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="交底日期" min-width="100" prop="provideDate">
                    <template #default="{ row }">
                      {{ dayjs(row.provideDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="作业工种" min-width="100" prop="occupationName"></el-table-column>
                  <el-table-column label="交底人" prop="userName"></el-table-column>
                  <el-table-column label="接受交底人" min-width="100" prop="fullName"></el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 岗前教育 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>岗前教育</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo.educationList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="建卡日期" prop="filingDate" min-width="100">
                    <template #default="{ row }">
                      {{ !row.filingDate ? '-' : dayjs(row.filingDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="成绩" prop="score"></el-table-column>
                  <el-table-column label="考核意见" prop="opinion" min-width="100">
                    <template #default="{ row }">
                      {{ !row.opinion ? '不同意上岗' : '同意上岗' }}
                    </template>
                  </el-table-column>
                  <el-table-column label="总学时" prop="totalPeriod"></el-table-column>
                  <el-table-column label="考核人" prop="fullName"></el-table-column>
                  <el-table-column label="考核日期" prop="checkDate" min-width="100">
                    <template #default="{ row }">
                      {{ !row.checkDate ? '-' : dayjs(row.checkDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="试卷">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]" @click="showPdfOrPng(row.files?.[0]?.filePath)">
                        {{ row.files?.[0]?.fileName || '-' }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="教育内容">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]" @click="toPersonnelEducationH5(row)">查看</div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 劳保防护用品-->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>劳保防护用品</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo.provideRecordList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="劳保用品名称" prop="ppeName" min-width="160"> </el-table-column>
                  <el-table-column label="生产厂家" prop="manufacturer" width="160" />
                  <el-table-column label="有效期至" prop="validityDate" min-width="120">
                    <template #default="{ row }">
                      {{ dayjs(row.validityDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="发放日期" prop="provideDate" min-width="120">
                    <template #default="{ row }">
                      {{ dayjs(row.provideDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <!-- <el-table-column label="领用数量" prop="amount"></el-table-column> -->
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 风险告知书 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>风险告知书</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo.riskDocumentList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="告知日期" prop="recordDate" min-width="150">
                    <template #default="{ row }">
                      {{ dayjs(row.recordDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="文件名称" prop="files" min-width="150">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]">
                        {{ row.fileName }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 安全生产责任书 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>安全生产责任书</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo.safetyDocumentList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>

                  <el-table-column label="文件名称" prop="files" min-width="150">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]">
                        {{ row.fileName }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 合同信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>合同信息</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo?.contractList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="生效日期" prop="effectiveDate" min-width="100">
                    <template #default="{ row }">
                      {{ dayjs(row.effectiveDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="失效日期" prop="expirationDate" min-width="100">
                    <template #default="{ row }">
                      {{ dayjs(row.expirationDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="名称" prop="name" min-width="150">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]" @click="showPdfOrPng()">
                        {{ row.name }}
                      </div>
                    </template>
                  </el-table-column>

                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 体检报告 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>体检报告</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo?.healthExaminationList">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="体检日期" prop="examinationDate" min-width="100">
                    <template #default="{ row }">
                      {{ dayjs(row.examinationDate).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>

                  <el-table-column label="文件名称" prop="orgCode" min-width="150">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]" @click="showPdfOrPng(row.files[0].filePath)">
                        {{ row.orgCode }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="体检机构" prop="examinationOrg" min-width="150">
                    <template #default="{ row }">
                      {{ row.examinationOrg || '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>

          <!-- 工资卡信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>工资卡信息</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in peopleInfo?.bankCardList" :key="index">
                  <p>{{ item.cardNo }} ({{ item.bankName }})</p>
                  <p>{{ item.projectName }}-{{ item.orgCode }}</p>
                  <el-divider direction="horizontal" border-style="dashed"></el-divider>
                </div>
              </div>
            </div>
          </el-card>
          <!-- 身份证照片 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>身份证照片</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in peopleInfo?.frontPictures" :key="index">
                  <p class="!text-[#3F97F8]" @click="showPdfOrPng(item.filePath)">{{ item.fileName }}</p>
                </div>
                <div v-for="(item, index) in peopleInfo?.backPictures" :key="index">
                  <p class="!text-[#3F97F8]" @click="showPdfOrPng(item.filePath)">{{ item.fileName }}</p>
                </div>
              </div>
            </div>
          </el-card>
          <!-- 其他附件 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>其他附件</el-text>
                  </div>
                </div>
                <el-table :data="peopleInfo?.otherFiles">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="文件名称" prop="fileName" min-width="150">
                    <template #default="{ row }">
                      <div class="!text-[#3F97F8]" @click="showPdfOrPng(row.filePath)">
                        {{ row.fileName }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="提交人">
                    <template #default="{ row }">
                      {{ row.createBy?.name }}
                    </template>
                  </el-table-column>
                  <el-table-column label="提交时间" min-width="180" prop="createTime"> </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 工作经历 -->
          <!-- <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-2">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>工作经历</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in peopleInfo?.workExperienceList" :key="index">
                  <p class="!mb-2 text-[#606266]" v-if="index == 0">当前进场</p>
                  <p class="!mb-2 text-[#606266]" v-if="index == 1">历史进场</p>
                  <p>项目名称：{{ item.projectName }}</p>
                  <p>标段号：{{ item.orgCode }}</p>
                  <p>单位名称：{{ item.orgName }}</p>
                  <p>作业工种：{{ item.occupationName }}</p>
                  <p>施工队伍：{{ item.constructionName }}</p>
                  <p>施工班组：{{ item.teamName }}</p>
                  <p>进场时间：{{ dayjs(item.inTime).format('YYYY-MM-DD') }}</p>
                  <el-divider direction="horizontal" border-style="dashed"></el-divider>
                </div>
              </div>
            </div>
          </el-card> -->
          <!-- 进退场记录 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-2">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>进/退场记录</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in peopleInfo?.entryOrExitLogList" :key="index">
                  <p>项目名称：{{ item.in?.projectName ? item.in.projectName : '-' }}</p>
                  <p>标段号：{{ item.in?.orgCode ? item.in.orgCode : '-' }}</p>
                  <p>施工队伍：{{ item.in?.constructionName ? item.in.constructionName : '-' }}</p>
                  <p>施工班组：{{ item.in?.teamName ? item.in.teamName : '-' }}</p>
                  <p>作业工种：{{ item.in?.occupationName ? item.in.occupationName : '-' }}</p>
                  <p>
                    进退场日期：{{ item.in?.recordTime ? dayjs(item.in.recordTime).format('YYYY-MM-DD') : '-' }} 至
                    {{ item.out?.recordTime ? dayjs(item.out.recordTime).format('YYYY-MM-DD') : '-' }}
                  </p>
                  <el-divider direction="horizontal" border-style="dashed"></el-divider>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { getOrgPersonQRDetail } from '@/data/ManMachineManage/PersonnelManagementPage';
import { educationEnum } from './PersonnelEnum';
import { ref, onMounted, computed } from 'vue';
import dayjs from 'dayjs';
import { useRoute, useRouter } from 'vue-router';
import defaultAvatar from '@/assets/images/default-avtor.png';
import { pdfViewByType } from '@/utils/utils';
import { useAppStore } from '@/store/app';
import { useEducationStore } from '@/store/educationStore';
const { updateIsShowViewer, updateUrlList } = useAppStore();
const { setEducationData } = useEducationStore();
import { defile } from '@/utils/jsencrypt';
const route = useRoute();
const router = useRouter();
const personId = ref(route.query.personId);
const peopleInfo = ref({
  constructionTeamList: [], //人员施工队伍班组
  certificateList: [], //持证信息
  occupationInfoList: [], //工种交底
  provideRecordList: [], //物品领用记录
  riskDocumentList: [], //风险告知书
  safetyDocumentList: [], //安全生产责任书
  contractList: [], //合同信息
  healthExaminationList: [], //体检报告
  bankCardList: [], //工资卡
  frontPictures: [], //身份证人像面
  backPictures: [], //身份证国徽面
  otherFiles: [], //其他附件
  // workExperienceList: [], //工作经历（当前）
  photoFiles: [], //人员头像
  educationList: [], // 岗前教育
  entryOrExitLogList: [], // 进退场记录
});
const degreeFunc = (valueType) => {
  if (valueType) {
    return educationEnum.find((item) => item.value === valueType)?.label;
  } else {
    return '-';
  }
};

const avatarUrl = computed(() => {
  const fileObj = peopleInfo.value.photoFiles?.[0];
  return fileObj?.filePath ? defile(fileObj?.filePath) : defaultAvatar;
});

const showPdfOrPng = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};

// 映射各级教育
const toPersonnelEducationH5 = (row) => {
  // 重组数据 返回排序可能会不一致
  const eduLevelList = [getEduModelByType(row, 'LEVEL_ONE'), getEduModelByType(row, 'LEVEL_TWO'), getEduModelByType(row, 'LEVEL_THREE')];
  // 储存教育数据
  setEducationData({
    eduList: eduLevelList,
    personName: peopleInfo.value.fullName,
  });
  // 跳转 岗前教育
  router.push({
    path: '/personnelEducationH',
  });
};
const getEduModelByType = (row, type) => row.eduList.find((i) => i.type === type) || row.eduList[0];

onMounted(async () => {
  if (personId.value) {
    const res = await getOrgPersonQRDetail(personId.value);
    peopleInfo.value = res.data;
  }
});
</script>

<style lang="scss" scoped>
.label-cursor {
  background: var(--el-color-primary);
  border-radius: 3px;
  box-shadow: 0 0 1px var(--el-color-primary);
  width: 4.5px;
  height: 1.5rem;
}
// .grid-table {
//   display: grid;
//   grid-template-columns: 1fr; /* 单列网格，适应内容 */
//   width: max-content; /* 宽度由内容决定 */
//   max-width: 100%; /* 最大不超过容器 */
//   overflow-x: auto; /* 超出内容可滚动 */
// }
</style>
