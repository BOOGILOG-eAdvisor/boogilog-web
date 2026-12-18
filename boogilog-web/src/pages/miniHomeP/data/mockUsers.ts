
export interface MockUser {
  id: string;
  name: string;
  department: string;
}

export const mockUsers: MockUser[] = [
  {
    id: "user-001",
    name: "김학생",
    department: "컴퓨터공학부",
  },
  {
    id: "user-002",
    name: "이학생",
    department: "ICT디자인학부",
  },
  {
    id: "user-003",
    name: "박학생",
    department: "전자정보공학과",
  },
  {
    id: "user-004",
    name: "최학생",
    department: "사회과학부",
  },
  {
    id: "user-005",
    name: "정학생",
    department: "IT융합공학부",
  },
];
