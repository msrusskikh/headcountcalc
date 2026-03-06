// Lightweight in-memory stub for Prisma during UI development.
// This lets you explore the app without a real database.

type AnyRecord = Record<string, any>;

type OrgGoalClient = {
  findUnique(args: AnyRecord): Promise<null>;
  upsert(args: AnyRecord): Promise<null>;
};

type EmployeeClient = {
  findMany(args: AnyRecord): Promise<any[]>;
  create(args: AnyRecord): Promise<null>;
};

type TeamClient = {
  findMany(args: AnyRecord): Promise<any[]>;
  findUnique(args: AnyRecord): Promise<any | null>;
  upsert(args: AnyRecord): Promise<any>;
};

type ScenarioClient = {
  findMany(args: AnyRecord): Promise<any[]>;
  findFirst(args: AnyRecord): Promise<any | null>;
  findUnique(args: AnyRecord): Promise<any | null>;
  create(args: AnyRecord): Promise<any>;
  update(args: AnyRecord): Promise<any>;
};

type ChangeItemClient = {
  deleteMany(args: AnyRecord): Promise<AnyRecord>;
  createMany(args: AnyRecord): Promise<AnyRecord>;
};

type ProposalClient = {
  findMany(args: AnyRecord): Promise<any[]>;
  findUnique(args: AnyRecord): Promise<any | null>;
  upsert(args: AnyRecord): Promise<any>;
  update(args: AnyRecord): Promise<any>;
};

type UserClient = {
  findUnique(args: AnyRecord): Promise<any | null>;
};

export const prisma: {
  orgGoal: OrgGoalClient;
  employee: EmployeeClient;
  team: TeamClient;
  scenario: ScenarioClient;
  changeItem: ChangeItemClient;
  proposal: ProposalClient;
  user: UserClient;
} = {
  orgGoal: {
    async findUnique() {
      return null;
    },
    async upsert() {
      return null;
    },
  },
  employee: {
    async findMany() {
      return [];
    },
    async create() {
      return null;
    },
  },
  team: {
    async findMany() {
      return [];
    },
    async findUnique() {
      return null;
    },
    async upsert(args) {
      // Return a minimal fake team object so code that expects team.id works.
      const name = args?.create?.name ?? "Stub team";
      return {
        id: "stub-team-id",
        name,
        employees: [],
        teamGoals: [],
        scenarios: [],
        newTeamChangeItems: [],
      };
    },
  },
  scenario: {
    async findMany() {
      return [];
    },
    async findFirst() {
      return null;
    },
    async findUnique() {
      return null;
    },
    async create(args) {
      return {
        id: "stub-scenario-id",
        ...args?.data,
        changeItems: [],
      };
    },
    async update(args) {
      return {
        id: args?.where?.id ?? "stub-scenario-id",
        ...args?.data,
        changeItems: [],
      };
    },
  },
  changeItem: {
    async deleteMany() {
      return {};
    },
    async createMany() {
      return {};
    },
  },
  proposal: {
    async findMany() {
      return [];
    },
    async findUnique() {
      return null;
    },
    async upsert(args) {
      return {
        id: "stub-proposal-id",
        reviewStatus: "PENDING",
        ...args?.create,
      };
    },
    async update(args) {
      return {
        id: args?.where?.id ?? "stub-proposal-id",
        ...args?.data,
      };
    },
  },
  user: {
    async findUnique() {
      return null;
    },
  },
};


