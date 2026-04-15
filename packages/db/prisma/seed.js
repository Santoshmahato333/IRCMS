const { PrismaClient } = require('@prisma/client');
const { createHash } = require('crypto');
const { existsSync, readFileSync } = require('fs');
const { resolve } = require('path');

const envPath = resolve(__dirname, '../../../.env.local');

if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf8');
  for (const line of envFile.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const prisma = new PrismaClient();

function hashPassword(password) {
  const digest = createHash('sha256').update(`ircms-dev-salt:${password}`).digest('hex');
  return `scrypt:${digest}`;
}

async function createSeedUser({ email, fullName, role, companyId, companyRole }) {
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hashPassword('admin$002'),
      fullName,
      isActive: true
    }
  });

  await prisma.userRoleAssignment.create({
    data: {
      userId: user.id,
      role
    }
  });

  if (companyId && companyRole) {
    await prisma.companyUser.create({
      data: {
        companyId,
        userId: user.id,
        role: companyRole
      }
    });
  }

  return user;
}

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.notificationPreference.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.expertDDTask.deleteMany();
  await prisma.expertAppointment.deleteMany();
  await prisma.relatedPartyTransaction.deleteMany();
  await prisma.relatedParty.deleteMany();
  await prisma.riskFlag.deleteMany();
  await prisma.riskRule.deleteMany();
  await prisma.checklistInstance.deleteMany();
  await prisma.checklistTemplate.deleteMany();
  await prisma.financialData.deleteMany();
  await prisma.companyUser.deleteMany();
  await prisma.userRoleAssignment.deleteMany();
  await prisma.authSession.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  const company = await prisma.company.create({
    data: {
      name: 'Nepal Test Manufacturing Ltd',
      sector: 'manufacturing',
      status: 'preparing'
    }
  });

  const seedUsers = [
    {
      email: 'admin002@gmail.com',
      fullName: 'Santosh Kumar Mahato',
      role: 'admin',
      companyRole: 'admin'
    },
    {
      email: 'manager002@gmail.com',
      fullName: 'Sanjay Prajapati',
      role: 'manager',
      companyRole: 'manager'
    },
    {
      email: 'compliance002@gmail.com',
      fullName: 'Anisha',
      role: 'compliance_officer',
      companyRole: 'compliance_officer'
    }
  ];

  const [admin, manager, compliance] = await Promise.all(
    seedUsers.map((user) =>
      createSeedUser({
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        companyId: company.id,
        companyRole: user.companyRole
      })
    )
  );

  await prisma.financialData.createMany({
    data: [
      {
        companyId: company.id,
        fiscalYear: '2080/81',
        periodType: 'audited',
        salesRevenue: 45000000,
        totalAssets: 82000000,
        netWorth: 31000000,
        isVerified: true,
        verifiedAt: new Date('2026-04-12T00:00:00Z'),
        dataEntryBy: compliance.id,
        verifiedBy: manager.id
      },
      {
        companyId: company.id,
        fiscalYear: '2079/80',
        periodType: 'audited',
        salesRevenue: 38000000,
        totalAssets: 76000000,
        netWorth: 28000000,
        dataEntryBy: compliance.id
      },
      {
        companyId: company.id,
        fiscalYear: '2081/82',
        periodType: 'interim_unaudited',
        salesRevenue: 21000000,
        totalAssets: 59000000,
        netWorth: 24000000,
        dataEntryBy: compliance.id
      }
    ]
  });

  const templates = await prisma.checklistTemplate.createMany({
    data: [
      { companyId: company.id, code: 'FI-01', title: 'Audited statements available', domainNumber: 1 },
      { companyId: company.id, code: 'RR-01', title: 'Receivables below threshold', domainNumber: 2 },
      { companyId: company.id, code: 'RP-01', title: 'Related party register complete', domainNumber: 3 },
      { companyId: company.id, code: 'GL-01', title: 'Board approvals complete', domainNumber: 4 },
      { companyId: company.id, code: 'CL-01', title: 'Contingent liabilities reviewed', domainNumber: 5 },
      { companyId: company.id, code: 'DD-01', title: 'Expert due diligence active', domainNumber: 6 },
      { companyId: company.id, code: 'PGC-01', title: 'Going concern projection available', domainNumber: 7 }
    ]
  });

  const createdTemplates = await prisma.checklistTemplate.findMany({ where: { companyId: company.id } });

  await prisma.checklistInstance.createMany({
    data: createdTemplates.map((template, index) => ({
      companyId: company.id,
      templateId: template.id,
      status: index === 1 ? 'fail' : 'pass',
      notes: index === 1 ? 'Receivables ratio over threshold' : 'Seeded as complete'
    }))
  });

  const rules = await prisma.riskRule.createMany({
    data: [
      { companyId: company.id, code: 'G-01', name: 'Trade receivables threshold', severity: 'critical', isDisqualifier: false },
      { companyId: company.id, code: 'DQ-01', name: 'Audit opinion disqualifier', severity: 'critical', isDisqualifier: true },
      { companyId: company.id, code: 'R-03', name: 'Revenue concentration', severity: 'high', isDisqualifier: false }
    ]
  });

  const createdRules = await prisma.riskRule.findMany({ where: { companyId: company.id } });

  await prisma.riskFlag.createMany({
    data: [
      {
        companyId: company.id,
        ruleId: createdRules[0].id,
        status: 'open',
        severity: 'critical',
        triggeredValue: '88.9%',
        threshold: '75%'
      },
      {
        companyId: company.id,
        ruleId: createdRules[1].id,
        status: 'verified',
        severity: 'critical',
        triggeredValue: 'clean',
        threshold: 'clean'
      },
      {
        companyId: company.id,
        ruleId: createdRules[2].id,
        status: 'in_progress',
        severity: 'high',
        triggeredValue: '34%',
        threshold: '20%'
      }
    ]
  });

  const relatedParty = await prisma.relatedParty.create({
    data: {
      companyId: company.id,
      name: 'ABC Holdings Pvt. Ltd.',
      relationship: 'shareholder',
      ownershipPct: 12.5
    }
  });

  await prisma.relatedPartyTransaction.create({
    data: {
      companyId: company.id,
      relatedPartyId: relatedParty.id,
      fiscalYear: '2080/81',
      transactionType: 'revenue',
      amount: 7500000,
      nature: 'Sales to related party',
      armLengthVerified: true
    }
  });

  const expert = await prisma.expertAppointment.create({
    data: {
      companyId: company.id,
      name: 'ABC & Co. Chartered Accountants',
      status: 'appointed',
      nominationRank: 1,
      appointedAt: new Date('2026-04-12T00:00:00Z'),
      reportDeadline: new Date('2026-05-12T00:00:00Z')
    }
  });

  await prisma.expertDDTask.createMany({
    data: [
      { expertAppointmentId: expert.id, code: 'DD-01', title: 'Verify 3-year audited financials', status: 'complete' },
      { expertAppointmentId: expert.id, code: 'DD-02', title: 'Analyze receivables concentration', status: 'in_progress' },
      { expertAppointmentId: expert.id, code: 'DD-03', title: 'Review related party transactions', status: 'pending' }
    ]
  });

  const complianceTask = await prisma.task.create({
    data: {
      companyId: company.id,
      title: 'Review annual compliance checklist',
      description: 'Confirm the completed checklist items before board sign-off.',
      priority: 'high',
      status: 'in_progress',
      dueDate: new Date('2026-04-20T00:00:00Z'),
      assignedTo: compliance.id
    }
  });

  const financeTask = await prisma.task.create({
    data: {
      companyId: company.id,
      title: 'Validate audited financial inputs',
      description: 'Reconcile audited figures with the financial review pack.',
      priority: 'critical',
      status: 'review',
      dueDate: new Date('2026-04-18T00:00:00Z'),
      assignedTo: manager.id,
      completedAt: null
    }
  });

  await prisma.taskComment.createMany({
    data: [
      {
        taskId: complianceTask.id,
        userId: compliance.id,
        body: 'Draft checklist items have been reconciled with the latest evidence pack.'
      },
      {
        taskId: financeTask.id,
        userId: manager.id,
        body: 'Waiting on the final board pack before approving this item.'
      }
    ]
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: manager.id,
        companyId: company.id,
        type: 'flag_critical',
        channel: 'in_app',
        title: 'Critical flag raised',
        body: 'Trade receivables threshold has been exceeded.'
      },
      {
        userId: compliance.id,
        companyId: company.id,
        type: 'task_overdue',
        channel: 'in_app',
        title: 'Task overdue',
        body: 'Please review the related-party register.'
      }
    ]
  });

  await prisma.notificationPreference.createMany({
    data: [
      { userId: manager.id, type: 'flag_critical', channel: 'email', isEnabled: true, quietStart: '22:00', quietEnd: '07:00' },
      { userId: compliance.id, type: 'task_overdue', channel: 'in_app', isEnabled: true, quietStart: '22:00', quietEnd: '07:00' }
    ]
  });

  await prisma.auditLog.create({
    data: {
      companyId: company.id,
      userId: admin.id,
      userEmail: admin.email,
      action: 'seed.initialize',
      entityType: 'company',
      entityId: company.id,
      changes: { seeded: { before: null, after: true } },
      sessionId: null
    }
  });

  console.log(`Seeded company ${company.name} with ${createdTemplates.length} checklist templates and task records.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });