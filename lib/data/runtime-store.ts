import { defaultWeights } from "@/lib/data/mock-data";
import type { DimensionWeights, FacultyGroup, Mentor, School, Source, StudentFeedback } from "@/lib/types";

type RuntimeStore = {
  weights: DimensionWeights;
  importedSchools: School[];
  importedFacultyGroups: FacultyGroup[];
  importedMentors: Mentor[];
  importedFeedback: StudentFeedback[];
  importedSources: Source[];
};

const globalForStore = globalThis as typeof globalThis & {
  __runtimeStore?: RuntimeStore;
};

function createStore(): RuntimeStore {
  return {
    weights: defaultWeights,
    importedSchools: [],
    importedFacultyGroups: [],
    importedMentors: [],
    importedFeedback: [],
    importedSources: []
  };
}

export function getRuntimeStore() {
  if (!globalForStore.__runtimeStore) {
    globalForStore.__runtimeStore = createStore();
  }

  return globalForStore.__runtimeStore;
}
