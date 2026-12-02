/**
 * DEVELOPMENT-ONLY seed data. Never run against a production database.
 *
 * All names, emails, and passwords below are synthetic placeholders invented
 * for local development — none of them are drawn from the supplied Oct.pdf,
 * which contains a real employee's name and a real reviewer email. Per
 * AI_MASTER_PROMPT.md ("Do not generate fake employee records in
 * production... isolate seed/demo data to a development-only seed script and
 * label it clearly"), this script refuses to run unless NODE_ENV !== "production".
 *
 * Test accounts use the @ellatech.co.uk domain at the user's request, but
 * the people and teams below are still entirely synthetic placeholders, not
 * real Ellatech employees or org structure.
 *
 * The 34 KPI criteria ARE taken from docs/05-kpi-framework-and-scoring.md and
 * their max-point values were reverse-engineered from Oct.pdf (see
 * src/features/scoring/scoring-engine.ts) — that part reflects real,
 * documented structure, not invented data. The resulting ScoringConfig is
 * still `isProvisional: true` and must stay labelled unofficial until HR
 * approves it.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";

import { prisma } from "../src/lib/db";

const DEV_PASSWORD = "DevPassword123!";
const DOMAIN = "ellatech.co.uk";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Refusing to run the development seed script against production.",
    );
  }

  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 10);

  const engineering = await prisma.department.upsert({
    where: { code: "ENG" },
    update: {},
    create: { name: "Engineering", code: "ENG" },
  });

  const hrDept = await prisma.department.upsert({
    where: { code: "HR" },
    update: {},
    create: { name: "Human Resources", code: "HR" },
  });

  const frontendTeam = await prisma.team.upsert({
    where: { code: "FE" },
    update: {},
    create: { name: "Frontend Team", code: "FE", departmentId: engineering.id },
  });
  const backendTeam = await prisma.team.upsert({
    where: { code: "BE" },
    update: {},
    create: { name: "Backend Team", code: "BE", departmentId: engineering.id },
  });
  const uiTeam = await prisma.team.upsert({
    where: { code: "UI" },
    update: {},
    create: {
      name: "UI/Design Team",
      code: "UI",
      departmentId: engineering.id,
    },
  });

  // --- Admin: pure system account, no employee record ---
  const admin = await prisma.user.upsert({
    where: { email: `admin@${DOMAIN}` },
    update: {},
    create: {
      email: `admin@${DOMAIN}`,
      displayName: "Admin",
      passwordHash,
      roles: ["SYSTEM_ADMIN"],
      mustChangePassword: false,
    },
  });

  // --- HR: full HR admin (can approve/publish/revise) ---
  const hrEmployee = await prisma.employee.upsert({
    where: { employeeNumber: "ET-1001" },
    update: {},
    create: {
      employeeNumber: "ET-1001",
      firstName: "HR",
      lastName: "Admin",
      workEmail: `hr@${DOMAIN}`,
      jobTitle: "HR Business Partner",
      seniorityLevel: "Senior",
      hireDate: new Date("2022-01-10"),
      departmentId: hrDept.id,
      createdById: admin.id,
    },
  });
  await prisma.user.upsert({
    where: { email: `hr@${DOMAIN}` },
    update: {},
    create: {
      email: `hr@${DOMAIN}`,
      displayName: "HR Admin",
      passwordHash,
      roles: ["HR_ADMIN"],
      employeeId: hrEmployee.id,
      mustChangePassword: false,
    },
  });

  // --- Team Leads, one per team ---
  type LeadSpec = {
    key: string;
    employeeNumber: string;
    firstName: string;
    lastName: string;
    jobTitle: string;
    team: { id: string; name: string };
  };
  const leadSpecs: LeadSpec[] = [
    {
      key: "front-lead",
      employeeNumber: "ET-2001",
      firstName: "Frontend",
      lastName: "Lead",
      jobTitle: "Frontend Engineering Lead",
      team: frontendTeam,
    },
    {
      key: "backend-lead",
      employeeNumber: "ET-2002",
      firstName: "Backend",
      lastName: "Lead",
      jobTitle: "Backend Engineering Lead",
      team: backendTeam,
    },
    {
      key: "ui-lead",
      employeeNumber: "ET-2003",
      firstName: "UI",
      lastName: "Lead",
      jobTitle: "UI/Design Lead",
      team: uiTeam,
    },
  ];

  const leadEmployeeByTeamId = new Map<string, string>();
  for (const spec of leadSpecs) {
    const leadEmployee = await prisma.employee.upsert({
      where: { employeeNumber: spec.employeeNumber },
      update: {},
      create: {
        employeeNumber: spec.employeeNumber,
        firstName: spec.firstName,
        lastName: spec.lastName,
        workEmail: `${spec.key}@${DOMAIN}`,
        jobTitle: spec.jobTitle,
        seniorityLevel: "Senior",
        hireDate: new Date("2021-06-01"),
        departmentId: engineering.id,
        createdById: admin.id,
      },
    });
    await prisma.user.upsert({
      where: { email: `${spec.key}@${DOMAIN}` },
      update: {},
      create: {
        email: `${spec.key}@${DOMAIN}`,
        displayName: `${spec.firstName} ${spec.lastName}`,
        passwordHash,
        roles: ["TEAM_LEAD"],
        employeeId: leadEmployee.id,
        mustChangePassword: false,
      },
    });
    leadEmployeeByTeamId.set(spec.team.id, leadEmployee.id);
  }

  // --- One team member per team, each with an EMPLOYEE login so self-service can be tested too ---
  type MemberSpec = {
    employeeNumber: string;
    firstName: string;
    lastName: string;
    jobTitle: string;
    seniorityLevel: string;
    team: { id: string; name: string };
  };
  const memberSpecs: MemberSpec[] = [
    {
      employeeNumber: "ET-3001",
      firstName: "Riley",
      lastName: "Chen",
      jobTitle: "Frontend Developer",
      seniorityLevel: "Intermediate",
      team: frontendTeam,
    },
    {
      employeeNumber: "ET-3002",
      firstName: "Jordan",
      lastName: "Smith",
      jobTitle: "Backend Developer",
      seniorityLevel: "Intermediate",
      team: backendTeam,
    },
    {
      employeeNumber: "ET-3003",
      firstName: "Casey",
      lastName: "Nguyen",
      jobTitle: "UI/UX Designer",
      seniorityLevel: "Intermediate",
      team: uiTeam,
    },
  ];

  for (const spec of memberSpecs) {
    const memberEmployee = await prisma.employee.upsert({
      where: { employeeNumber: spec.employeeNumber },
      update: {},
      create: {
        employeeNumber: spec.employeeNumber,
        firstName: spec.firstName,
        lastName: spec.lastName,
        workEmail: `${spec.firstName.toLowerCase()}.${spec.lastName.toLowerCase()}@${DOMAIN}`,
        jobTitle: spec.jobTitle,
        seniorityLevel: spec.seniorityLevel,
        hireDate: new Date("2023-03-15"),
        departmentId: engineering.id,
        createdById: admin.id,
      },
    });

    const memberEmail = `${spec.firstName.toLowerCase()}.${spec.lastName.toLowerCase()}@${DOMAIN}`;
    await prisma.user.upsert({
      where: { email: memberEmail },
      update: {},
      create: {
        email: memberEmail,
        displayName: `${spec.firstName} ${spec.lastName}`,
        passwordHash,
        roles: ["EMPLOYEE"],
        employeeId: memberEmployee.id,
        mustChangePassword: false,
      },
    });

    await prisma.employeeAssignment.upsert({
      where: { id: `seed-assignment-${memberEmployee.id}` },
      update: {},
      create: {
        id: `seed-assignment-${memberEmployee.id}`,
        employeeId: memberEmployee.id,
        teamId: spec.team.id,
        teamLeadEmployeeId: leadEmployeeByTeamId.get(spec.team.id),
        effectiveFrom: new Date("2023-03-15"),
        createdById: admin.id,
      },
    });
  }

  // --- KPI criteria catalogue (docs/05), max points reverse-engineered from Oct.pdf ---
  const existingSet = await prisma.criteriaSet.findFirst({
    where: { name: "October 2026 reference catalogue (provisional)" },
  });
  const criteriaSet =
    existingSet ??
    (await prisma.criteriaSet.create({
      data: {
        name: "October 2026 reference catalogue (provisional)",
        status: "PUBLISHED",
        publishedAt: new Date(),
        createdById: admin.id,
      },
    }));

  type SeedCriterion = {
    code: string;
    name: string;
    description: string;
    maxPoints: number;
  };

  const technical: SeedCriterion[] = [
    {
      code: "sprint-commitment",
      name: "Sprint Commitment",
      description: "Completes agreed tasks within sprint.",
      maxPoints: 4,
    },
    {
      code: "task-throughput",
      name: "Task Throughput",
      description: "Amount of meaningful work completed.",
      maxPoints: 4,
    },
    {
      code: "timeliness",
      name: "Timeliness",
      description: "Meets expected deadlines.",
      maxPoints: 4,
    },
    {
      code: "work-progression",
      name: "Work Progression",
      description: "Moves tickets without unnecessary delays.",
      maxPoints: 4,
    },
    {
      code: "blocker-management",
      name: "Blocker Management",
      description: "Raises issues early when stuck.",
      maxPoints: 4,
    },
    {
      code: "pr-quality",
      name: "PR Quality",
      description: "Quality of submitted pull requests.",
      maxPoints: 4,
    },
    {
      code: "bug-rate",
      name: "Bug Rate",
      description: "Number of defects introduced.",
      maxPoints: 4,
    },
    {
      code: "readability",
      name: "Readability",
      description: "Easy-to-understand code.",
      maxPoints: 4,
    },
    {
      code: "test-coverage",
      name: "Test Coverage",
      description: "Adequate testing of changes.",
      maxPoints: 4,
    },
    {
      code: "maintainability",
      name: "Maintainability",
      description: "Follows project architecture.",
      maxPoints: 4,
    },
    {
      code: "architecture",
      name: "Architecture",
      description: "Makes sound technical decisions.",
      maxPoints: 2,
    },
    {
      code: "refactoring",
      name: "Refactoring",
      description: "Improves existing code.",
      maxPoints: 2,
    },
    {
      code: "performance",
      name: "Performance",
      description: "Optimizes app performance.",
      maxPoints: 2,
    },
    {
      code: "best-practices",
      name: "Best Practices",
      description: "Applies engineering standards.",
      maxPoints: 2,
    },
    {
      code: "learning-innovation",
      name: "Learning & Innovation",
      description: "Brings new ideas/tools.",
      maxPoints: 2,
    },
  ];

  const interpersonal: SeedCriterion[] = [
    {
      code: "team-communication",
      name: "Team Communication",
      description: "Shares progress and concerns.",
      maxPoints: 3,
    },
    {
      code: "blocker-escalation",
      name: "Blocker Escalation",
      description: "Communicates risks early.",
      maxPoints: 3,
    },
    {
      code: "pr-reviews",
      name: "PR Reviews",
      description: "Reviews teammates' code constructively.",
      maxPoints: 3,
    },
    {
      code: "documentation",
      name: "Documentation",
      description: "Documents features and decisions.",
      maxPoints: 3,
    },
    {
      code: "stakeholder-interaction",
      name: "Stakeholder Interaction",
      description: "Works well with Product/QA/Design.",
      maxPoints: 3,
    },
    {
      code: "accountability",
      name: "Accountability",
      description: "Owns outcomes, not just tasks.",
      maxPoints: 3,
    },
    {
      code: "initiative",
      name: "Initiative",
      description: "Identifies improvements.",
      maxPoints: 2,
    },
    {
      code: "problem-solving",
      name: "Problem Solving",
      description: "Resolves issues independently.",
      maxPoints: 2,
    },
    {
      code: "decision-making",
      name: "Decision Making",
      description: "Makes informed decisions.",
      maxPoints: 2,
    },
    {
      code: "process-improvement",
      name: "Process Improvement",
      description: "Improves team workflows.",
      maxPoints: 2,
    },
    {
      code: "knowledge-sharing",
      name: "Knowledge Sharing",
      description: "Shares learnings with team.",
      maxPoints: 1,
    },
    {
      code: "mentorship",
      name: "Mentorship",
      description: "Helps less experienced engineers.",
      maxPoints: 1,
    },
    {
      code: "review-support",
      name: "Review Support",
      description: "Provides meaningful PR reviews.",
      maxPoints: 1,
    },
    {
      code: "team-participation",
      name: "Team Participation",
      description: "Participates in team initiatives.",
      maxPoints: 1,
    },
  ];

  const hrCompliance: SeedCriterion[] = [
    {
      code: "attendance-punctuality",
      name: "Attendance & Punctuality",
      description:
        "Maintains regular attendance, arrives and leaves according to scheduled working hours, and follows established procedures for reporting absence, lateness, or schedule changes.",
      maxPoints: 5,
    },
    {
      code: "compliance-with-policies",
      name: "Compliance with Company Policies",
      description:
        "Follows company policies, procedures, Code of Conduct, confidentiality requirements, and workplace standards consistently.",
      maxPoints: 4,
    },
    {
      code: "accountability-responsibility",
      name: "Accountability & Responsibility",
      description:
        "Takes ownership of assigned duties and commitments, follows through on responsibilities, communicates challenges promptly, and accepts responsibility for outcomes.",
      maxPoints: 3,
    },
    {
      code: "hr-admin-procedures",
      name: "Following HR/Administrative Procedures",
      description:
        "Complies with required HR and administrative processes, including leave, attendance, documentation, approvals, and submission of required information within specified timelines.",
      maxPoints: 4,
    },
    {
      code: "employee-engagement",
      name: "Employee Engagement & Participation",
      description:
        "Participates constructively in team and company activities, meetings, engagement initiatives, and organizational improvement efforts.",
      maxPoints: 4,
    },
  ];

  const sections: {
    sectionCode: "TECHNICAL" | "INTERPERSONAL" | "HR_COMPLIANCE";
    ownerRole: "TEAM_LEAD" | "HR";
    items: SeedCriterion[];
  }[] = [
    { sectionCode: "TECHNICAL", ownerRole: "TEAM_LEAD", items: technical },
    {
      sectionCode: "INTERPERSONAL",
      ownerRole: "TEAM_LEAD",
      items: interpersonal,
    },
    { sectionCode: "HR_COMPLIANCE", ownerRole: "HR", items: hrCompliance },
  ];

  let displayOrder = 0;
  for (const section of sections) {
    for (const item of section.items) {
      displayOrder += 1;
      await prisma.kpiCriterion.upsert({
        where: {
          criteriaSetId_code: {
            criteriaSetId: criteriaSet.id,
            code: item.code,
          },
        },
        update: {},
        create: {
          criteriaSetId: criteriaSet.id,
          code: item.code,
          sectionCode: section.sectionCode,
          ownerRole: section.ownerRole,
          name: item.name,
          description: item.description,
          maxPoints: item.maxPoints,
          required: true,
          commentRequired: false,
          evidenceRequired: false,
          active: true,
          displayOrder,
        },
      });
    }
  }

  await prisma.scoringConfig.upsert({
    where: { id: "seed-provisional-scoring-config" },
    update: {},
    create: {
      id: "seed-provisional-scoring-config",
      name: "Provisional — reverse-engineered from Oct.pdf",
      status: "PUBLISHED",
      isProvisional: true,
      roundingPrecision: 1,
      allowPublishWithMissingCriteria: false,
      publishedAt: new Date(),
      createdById: admin.id,
    },
  });

  console.log(
    "Seed complete. Dev login accounts (password for all: %s):",
    DEV_PASSWORD,
  );
  console.log(`  admin@${DOMAIN}         SYSTEM_ADMIN`);
  console.log(
    `  hr@${DOMAIN}            HR_ADMIN (leads HR compliance company-wide)`,
  );
  console.log(
    `  front-lead@${DOMAIN}    TEAM_LEAD (leads Riley Chen on Frontend Team)`,
  );
  console.log(
    `  backend-lead@${DOMAIN}  TEAM_LEAD (leads Jordan Smith on Backend Team)`,
  );
  console.log(
    `  ui-lead@${DOMAIN}       TEAM_LEAD (leads Casey Nguyen on UI/Design Team)`,
  );
  console.log(`  riley.chen@${DOMAIN}    EMPLOYEE (Frontend Developer)`);
  console.log(`  jordan.smith@${DOMAIN}  EMPLOYEE (Backend Developer)`);
  console.log(`  casey.nguyen@${DOMAIN}  EMPLOYEE (UI/UX Designer)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
