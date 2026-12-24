
export interface MockUser {
  id: number;
  name: string;
  department: string;
}

export const mockUsers: MockUser[] = [
  {
    id: 1,
    name: "김학생",
    department: "컴퓨터공학부",
  },
  {
    id: 2,
    name: "이학생",
    department: "ICT디자인학부",
  },
  {
    id: 3,
    name: "박학생",
    department: "전자정보공학과",
  },
  {
    id: 4,
    name: "최학생",
    department: "사회과학부",
  },
  {
    id: 5,
    name: "정학생",
    department: "IT융합공학부",
  },
];
