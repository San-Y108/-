import { facultyGroups, mentors, programs, schools, sources, studentFeedback } from "@/lib/data/mock-data";
import { getRuntimeStore } from "@/lib/data/runtime-store";

export function getSchools() {
  const store = getRuntimeStore();
  return [...schools, ...store.importedSchools];
}

export function getPrograms() {
  return programs;
}

export function getFacultyGroups() {
  const store = getRuntimeStore();
  return [...facultyGroups, ...store.importedFacultyGroups];
}

export function getMentors() {
  const store = getRuntimeStore();
  return [...mentors, ...store.importedMentors];
}

export function getStudentFeedback() {
  const store = getRuntimeStore();
  return [...studentFeedback, ...store.importedFeedback];
}

export function getSources() {
  const store = getRuntimeStore();
  return [...sources, ...store.importedSources];
}

export function getWeights() {
  return getRuntimeStore().weights;
}
