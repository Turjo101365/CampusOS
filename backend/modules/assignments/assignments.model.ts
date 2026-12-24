import type { AssignmentStatus, Prisma } from "@prisma/client";
import { database } from "../../config/database.js";
import type { AssignmentInput, AssignmentListQuery, AssignmentUpdateInput } from "./assignments.validation.js";

/** Work that was never started has no submission row, so "pending" means: no submission with another status. */
function submissionFilter({ status, userId }: AssignmentListQuery): Prisma.AssignmentSubmissionListRelationFilter | undefined {
  if (!status) return undefined;
  const user = userId ? { user: { externalId: userId } } : {};
  return status === "PENDING" ? { none: { status: { not: "PENDING" }, ...user } } : { some: { status, ...user } };
}

export const assignmentsModel = {
  findMany(query: AssignmentListQuery = {}) {
    const include = {
      course: true,
      submissions: query.userId ? { where: { user: { externalId: query.userId } } } : false
    } satisfies Prisma.AssignmentInclude;
    return database.assignment.findMany({
      where: {
        dueAt: query.from || query.dueBefore
          ? { gte: query.from ? new Date(query.from) : undefined, lte: query.dueBefore ? new Date(query.dueBefore) : undefined }
          : undefined,
        submissions: submissionFilter(query)
      },
      include,
      orderBy: { dueAt: "asc" }
    });
  },
  findById(id: string) { return database.assignment.findUnique({ where: { id }, include: { course: true } }); },
  create(input: AssignmentInput) {
    return database.$transaction(async (transaction) => {
      const course = await transaction.course.upsert({
        where: { code: input.courseCode.toUpperCase() },
        update: { title: input.courseTitle, department: input.department },
        create: { code: input.courseCode.toUpperCase(), title: input.courseTitle, department: input.department }
      });
      return transaction.assignment.create({
        data: {
          courseId: course.id, title: input.title, description: input.description,
          assignedAt: new Date(input.assignedAt), dueAt: new Date(input.dueAt),
          submissionPlatform: input.submissionPlatform, marks: input.marks
        },
        include: { course: true }
      });
    });
  },
  update(id: string, input: AssignmentUpdateInput) {
    return database.$transaction(async (transaction) => {
      const course = input.courseCode
        ? await transaction.course.upsert({
            where: { code: input.courseCode.toUpperCase() },
            update: { title: input.courseTitle, department: input.department },
            create: { code: input.courseCode.toUpperCase(), title: input.courseTitle ?? input.courseCode, department: input.department ?? "CSE" }
          })
        : undefined;
      return transaction.assignment.update({
        where: { id },
        data: {
          courseId: course?.id, title: input.title, description: input.description,
          assignedAt: input.assignedAt ? new Date(input.assignedAt) : undefined,
          dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
          submissionPlatform: input.submissionPlatform, marks: input.marks
        },
        include: { course: true }
      });
    });
  },
  delete(id: string) { return database.assignment.delete({ where: { id } }); },
  findSubmission(assignmentId: string, externalUserId: string) {
    return database.assignmentSubmission.findFirst({
      where: { assignmentId, user: { externalId: externalUserId } }
    });
  },
  isUserEnrolled(assignmentId: string, externalUserId: string) {
    return database.courseEnrollment.findFirst({
      where: {
        user: { externalId: externalUserId },
        course: { assignments: { some: { id: assignmentId } } }
      }
    });
  },
  setStatus(assignmentId: string, externalUserId: string, status: AssignmentStatus) {
    return database.$transaction(async (transaction) => {
      const user = await transaction.user.findUniqueOrThrow({ where: { externalId: externalUserId } });
      return transaction.assignmentSubmission.upsert({
        where: { assignmentId_userId: { assignmentId, userId: user.id } },
        update: { status, submittedAt: status === "SUBMITTED" ? new Date() : undefined },
        create: { assignmentId, userId: user.id, status, submittedAt: status === "SUBMITTED" ? new Date() : undefined }
      });
    });
  }
};
